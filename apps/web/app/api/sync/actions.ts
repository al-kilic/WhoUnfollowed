'use server';

import { verify } from '@node-rs/argon2';
import { db } from '@/lib/db/index';
import { cloudMarks, cloudSnapshots, syncSettings, users } from '@/lib/db/schema';
import { validateRequest } from '@/lib/auth/session';
import { checkRateLimit } from '@/lib/auth/rate-limit';
import { isProUser } from '@/lib/flags';
import { ensureSyncSalt } from '@/lib/sync/salt';
import { toSeconds } from '@/lib/sync/exportedAt';
import { and, count, eq, isNull, sql } from 'drizzle-orm';

export interface CloudSnapshotMeta {
  id: string;
  label: string;
  exportedAt: number; // Unix seconds
  updatedAt: number; // ms
  exportKey: string | null;
  deleted: boolean;
}

export interface SyncState {
  salt: string;
  keyVersion: number;
  auto: boolean;
}

// Encrypted snapshots are follower lists, a few MB at most even for large
// accounts. Hard caps keep one account from filling the database.
const MAX_CIPHERTEXT_B64_CHARS = 10 * 1024 * 1024;
const MAX_MARKS_B64_CHARS = 2 * 1024 * 1024;
const MAX_LABEL_CHARS = 200;
const MAX_EXPORTS = 200;

const text = (v: unknown, max: number): v is string => typeof v === 'string' && v.length > 0 && v.length <= max;

async function proUser() {
  const { user } = await validateRequest();
  if (!user || !(await isProUser())) return null;
  return user;
}

async function settingsOf(userId: string): Promise<SyncState> {
  await ensureSyncSalt(userId);
  const row = await db.query.syncSettings.findFirst({ where: eq(syncSettings.userId, userId) });
  return { salt: row!.passphraseSalt, keyVersion: row!.keyVersion, auto: row!.autoSync };
}

export async function getSyncState(): Promise<SyncState | null> {
  const user = await proUser();
  return user ? settingsOf(user.id) : null;
}

export async function setAutoSync(on: boolean): Promise<{ ok: boolean }> {
  const user = await proUser();
  if (!user) return { ok: false };
  await ensureSyncSalt(user.id);
  await db.update(syncSettings).set({ autoSync: on === true }).where(eq(syncSettings.userId, user.id));
  return { ok: true };
}

// Unlocking sync on a device that is signed in but has no key. The password is
// checked first: a key made from a wrong one would upload unreadable exports.
export async function unlockSync(password: string): Promise<{ ok: true; state: SyncState } | { ok: false }> {
  const user = await proUser();
  if (!user || !text(password, 200)) return { ok: false };
  if (!checkRateLimit(`sync-unlock:${user.id}`).allowed) return { ok: false };
  const row = await db.query.users.findFirst({ where: eq(users.id, user.id), columns: { passwordHash: true } });
  if (!row || !(await verify(row.passwordHash, password).catch(() => false))) return { ok: false };
  return { ok: true, state: await settingsOf(user.id) };
}

export async function uploadSnapshot(payload: {
  label: string;
  exportedAt: number;
  exportKey: string;
  keyVersion: number;
  ciphertextB64: string;
  ivB64: string;
}): Promise<{ ok: true; id: string; updatedAt: number } | { ok: false; error: string }> {
  const { user } = await validateRequest();
  if (!user) return { ok: false, error: 'Not authenticated.' };
  if (!(await isProUser())) return { ok: false, error: 'Pro plan required.' };
  if (!checkRateLimit(`snapshot-upload:${user.id}`, 60).allowed) {
    return { ok: false, error: 'Too many uploads. Try again in a few minutes.' };
  }
  if (
    !text(payload.ciphertextB64, MAX_CIPHERTEXT_B64_CHARS) ||
    !text(payload.label, MAX_LABEL_CHARS) ||
    !text(payload.ivB64, 64) ||
    !text(payload.exportKey, 64) ||
    !Number.isFinite(payload.exportedAt)
  ) {
    return { ok: false, error: 'Snapshot is too large or malformed.' };
  }

  const state = await settingsOf(user.id);
  if (payload.keyVersion !== state.keyVersion) return { ok: false, error: 'key_outdated' };

  const [total] = await db
    .select({ n: count() })
    .from(cloudSnapshots)
    .where(and(eq(cloudSnapshots.userId, user.id), isNull(cloudSnapshots.deletedAt)));
  if ((total?.n ?? 0) >= MAX_EXPORTS) return { ok: false, error: 'Too many synced exports. Delete an old one first.' };

  const values = {
    label: payload.label,
    exportedAt: new Date(toSeconds(payload.exportedAt) * 1000),
    encryptedBlob: Buffer.from(payload.ciphertextB64, 'base64'),
    iv: Buffer.from(payload.ivB64, 'base64'),
    salt: Buffer.from(state.salt, 'base64'),
    updatedAt: new Date(),
    deletedAt: null,
  };
  const [row] = await db
    .insert(cloudSnapshots)
    .values({ userId: user.id, exportKey: payload.exportKey, ...values })
    .onConflictDoUpdate({ target: [cloudSnapshots.userId, cloudSnapshots.exportKey], set: values })
    .returning({ id: cloudSnapshots.id });

  if (!row) return { ok: false, error: 'Failed to save snapshot.' };
  return { ok: true, id: row.id, updatedAt: values.updatedAt.getTime() };
}

// A rename or a new date made on one device. Also gives rows from before
// export keys their key.
export async function updateSnapshotMeta(
  id: string,
  meta: { label?: string; exportedAt?: number; exportKey?: string },
): Promise<{ ok: boolean }> {
  const user = await proUser();
  if (!user) return { ok: false };
  const where = and(eq(cloudSnapshots.id, id), eq(cloudSnapshots.userId, user.id));
  if (text(meta.exportKey, 64)) {
    // Another row may already hold this key (uploaded twice in the past).
    await db.update(cloudSnapshots).set({ exportKey: meta.exportKey }).where(and(where, isNull(cloudSnapshots.exportKey))).catch(() => {});
  }
  const set: { label?: string; exportedAt?: Date; updatedAt?: Date } = {};
  if (text(meta.label, MAX_LABEL_CHARS)) set.label = meta.label;
  if (Number.isFinite(meta.exportedAt)) set.exportedAt = new Date(toSeconds(meta.exportedAt!) * 1000);
  if (Object.keys(set).length) await db.update(cloudSnapshots).set({ ...set, updatedAt: new Date() }).where(where);
  return { ok: true };
}

// Deleted rows are included (flagged), so other devices can drop their copy.
export async function listCloudSnapshots(): Promise<CloudSnapshotMeta[]> {
  const { user } = await validateRequest();
  if (!user) return [];

  const rows = await db.query.cloudSnapshots.findMany({
    where: eq(cloudSnapshots.userId, user.id),
    columns: { id: true, label: true, exportedAt: true, updatedAt: true, exportKey: true, deletedAt: true },
    orderBy: (t, { desc }) => [desc(t.exportedAt)],
  });

  return rows.map((r) => ({
    id: r.id,
    label: r.label,
    exportedAt: toSeconds(r.exportedAt.getTime()),
    updatedAt: r.updatedAt.getTime(),
    exportKey: r.exportKey,
    deleted: !!r.deletedAt,
  }));
}

export async function downloadSnapshot(id: string): Promise<{
  ciphertextB64: string;
  ivB64: string;
} | null> {
  const { user } = await validateRequest();
  if (!user) return null;

  const row = await db.query.cloudSnapshots.findFirst({
    where: (t, { and, eq: e }) => and(e(t.id, id), e(t.userId, user.id)),
  });
  if (!row || row.deletedAt) return null;

  return {
    ciphertextB64: Buffer.from(row.encryptedBlob).toString('base64'),
    ivB64: Buffer.from(row.iv).toString('base64'),
  };
}

// Erases the data right away and leaves a marker for the other devices.
export async function deleteCloudSnapshot(id: string): Promise<{ ok: boolean }> {
  const { user } = await validateRequest();
  if (!user) return { ok: false };

  await db
    .update(cloudSnapshots)
    .set({ encryptedBlob: sql`''::bytea`, iv: sql`''::bytea`, label: '', deletedAt: new Date(), updatedAt: new Date() })
    .where(and(eq(cloudSnapshots.id, id), eq(cloudSnapshots.userId, user.id)));

  return { ok: true };
}

// Password change: one export at a time, re-encrypted under the new key and
// held aside until changePassword swaps them all in.
export async function stageReencrypted(id: string, ciphertextB64: string, ivB64: string): Promise<{ ok: boolean }> {
  const { user } = await validateRequest();
  if (!user || !text(ciphertextB64, MAX_CIPHERTEXT_B64_CHARS) || !text(ivB64, 64)) return { ok: false };
  if (!checkRateLimit(`reencrypt:${user.id}`, MAX_EXPORTS * 2).allowed) return { ok: false };
  await db
    .update(cloudSnapshots)
    .set({ pendingBlob: Buffer.from(ciphertextB64, 'base64'), pendingIv: Buffer.from(ivB64, 'base64') })
    .where(and(eq(cloudSnapshots.id, id), eq(cloudSnapshots.userId, user.id), isNull(cloudSnapshots.deletedAt)));
  return { ok: true };
}

export async function getCloudMarks(): Promise<{ ciphertextB64: string; ivB64: string; revision: number } | null> {
  const user = await proUser();
  if (!user) return null;
  const row = await db.query.cloudMarks.findFirst({ where: eq(cloudMarks.userId, user.id) });
  if (!row) return null;
  return {
    ciphertextB64: Buffer.from(row.encryptedBlob).toString('base64'),
    ivB64: Buffer.from(row.iv).toString('base64'),
    revision: row.revision,
  };
}

// Writes only if nobody wrote since `expected` was read (0 = no row yet).
export async function putCloudMarks(payload: {
  ciphertextB64: string;
  ivB64: string;
  keyVersion: number;
  expected: number;
}): Promise<{ ok: boolean; conflict?: boolean }> {
  const user = await proUser();
  if (!user || !text(payload.ciphertextB64, MAX_MARKS_B64_CHARS) || !text(payload.ivB64, 64)) return { ok: false };
  if (!checkRateLimit(`marks-upload:${user.id}`, 120).allowed) return { ok: false };
  if ((await settingsOf(user.id)).keyVersion !== payload.keyVersion) return { ok: false };

  const blob = { encryptedBlob: Buffer.from(payload.ciphertextB64, 'base64'), iv: Buffer.from(payload.ivB64, 'base64'), updatedAt: new Date() };
  const rows = payload.expected === 0
    ? await db.insert(cloudMarks).values({ userId: user.id, ...blob }).onConflictDoNothing().returning({ id: cloudMarks.userId })
    : await db
        .update(cloudMarks)
        .set({ ...blob, revision: payload.expected + 1 })
        .where(and(eq(cloudMarks.userId, user.id), eq(cloudMarks.revision, payload.expected)))
        .returning({ id: cloudMarks.userId });
  return rows.length ? { ok: true } : { ok: false, conflict: true };
}
