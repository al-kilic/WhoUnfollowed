'use server';

import { verify } from '@node-rs/argon2';
import { db } from '@/lib/db/index';
import { cloudMarks, cloudSnapshots, syncSettings, users } from '@/lib/db/schema';
import { validateRequest } from '@/lib/auth/session';
import { checkRateLimit } from '@/lib/auth/rate-limit';
import { isProUser } from '@/lib/flags';
import { ensureSyncSalt } from '@/lib/sync/salt';
import { toSeconds } from '@/lib/sync/exportedAt';
import { MAX_CIPHERTEXT_B64_CHARS, MAX_MARKS_B64_CHARS } from '@/lib/sync/limits';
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
  // Server time (ms), so a device with a wrong clock can allow for it.
  now: number;
}

// Encrypted snapshots are follower lists, a few MB at most even for large
// accounts. Hard caps keep one account from filling the database.
const MAX_LABEL_CHARS = 200;
const MAX_EXPORTS = 200;

const text = (v: unknown, max: number): v is string => typeof v === 'string' && v.length > 0 && v.length <= max;
const isId = (v: unknown): v is string => typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
// Seconds or milliseconds, up to the year 3000: anything else is not a date.
const isDate = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0 && toSeconds(v) < 32_503_680_000;

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

// Writes of encrypted data and a password change take this lock, so nothing
// encrypted under the old key can slip in while the key is being changed.
async function keyVersionLocked(tx: Tx, userId: string): Promise<number | undefined> {
  const [row] = await tx.select({ v: syncSettings.keyVersion }).from(syncSettings).where(eq(syncSettings.userId, userId)).for('update');
  return row?.v;
}

async function proUser() {
  const { user } = await validateRequest();
  if (!user || !(await isProUser())) return null;
  return user;
}

async function settingsOf(userId: string): Promise<SyncState> {
  await ensureSyncSalt(userId);
  const row = await db.query.syncSettings.findFirst({ where: eq(syncSettings.userId, userId) });
  return { salt: row!.passphraseSalt, keyVersion: row!.keyVersion, auto: row!.autoSync, now: Date.now() };
}

export async function getSyncState(): Promise<SyncState | null> {
  const user = await proUser();
  return user ? settingsOf(user.id) : null;
}

export async function setAutoSync(on: boolean): Promise<{ ok: boolean }> {
  const user = await proUser();
  if (!user) return { ok: false };
  if (!checkRateLimit(`sync-switch:${user.id}`, 30).allowed) return { ok: false };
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
    !isDate(payload.exportedAt)
  ) {
    return { ok: false, error: 'Snapshot is too large or malformed.' };
  }

  const state = await settingsOf(user.id);

  const values = {
    label: payload.label,
    exportedAt: new Date(toSeconds(payload.exportedAt) * 1000),
    encryptedBlob: Buffer.from(payload.ciphertextB64, 'base64'),
    iv: Buffer.from(payload.ivB64, 'base64'),
    salt: Buffer.from(state.salt, 'base64'),
    updatedAt: new Date(),
    deletedAt: null,
    pendingBlob: null,
    pendingIv: null,
  };

  return db.transaction(async (tx) => {
    if ((await keyVersionLocked(tx, user.id)) !== payload.keyVersion) return { ok: false as const, error: 'key_outdated' };

    const live = and(eq(cloudSnapshots.userId, user.id), isNull(cloudSnapshots.deletedAt));
    const [total] = await tx.select({ n: count() }).from(cloudSnapshots).where(live);
    if ((total?.n ?? 0) >= MAX_EXPORTS) {
      // Updating an export that is already there adds nothing.
      const [same] = await tx.select({ id: cloudSnapshots.id }).from(cloudSnapshots).where(and(live, eq(cloudSnapshots.exportKey, payload.exportKey)));
      if (!same) return { ok: false as const, error: 'Too many synced exports. Delete an old one first.' };
    }

    const [row] = await tx
      .insert(cloudSnapshots)
      .values({ userId: user.id, exportKey: payload.exportKey, ...values })
      .onConflictDoUpdate({ target: [cloudSnapshots.userId, cloudSnapshots.exportKey], set: values })
      .returning({ id: cloudSnapshots.id });

    if (!row) return { ok: false as const, error: 'Failed to save snapshot.' };
    return { ok: true as const, id: row.id, updatedAt: values.updatedAt.getTime() };
  });
}

// A rename or a new date made on one device. Also gives rows from before
// export keys their key.
export async function updateSnapshotMeta(
  id: string,
  meta: { label?: string; exportedAt?: number; exportKey?: string },
): Promise<{ ok: boolean; updatedAt?: number }> {
  const user = await proUser();
  if (!user || !isId(id)) return { ok: false };
  // One sync can touch every export twice (a key, then a rename).
  if (!checkRateLimit(`snapshot-meta:${user.id}`, MAX_EXPORTS * 4).allowed) return { ok: false };
  const where = and(eq(cloudSnapshots.id, id), eq(cloudSnapshots.userId, user.id));
  if (text(meta.exportKey, 64)) {
    // Another row may already hold this key (uploaded twice in the past).
    await db.update(cloudSnapshots).set({ exportKey: meta.exportKey }).where(and(where, isNull(cloudSnapshots.exportKey))).catch(() => {});
  }
  const set: { label?: string; exportedAt?: Date; updatedAt?: Date } = {};
  if (text(meta.label, MAX_LABEL_CHARS)) set.label = meta.label;
  if (isDate(meta.exportedAt)) set.exportedAt = new Date(toSeconds(meta.exportedAt) * 1000);
  if (!Object.keys(set).length) return { ok: true };
  const updatedAt = new Date();
  await db.update(cloudSnapshots).set({ ...set, updatedAt }).where(where);
  return { ok: true, updatedAt: updatedAt.getTime() };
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
  if (!user || !isId(id)) return null;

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
  if (!user || !isId(id)) return { ok: false };

  await db
    .update(cloudSnapshots)
    .set({ encryptedBlob: sql`''::bytea`, iv: sql`''::bytea`, pendingBlob: null, pendingIv: null, label: '', deletedAt: new Date(), updatedAt: new Date() })
    .where(and(eq(cloudSnapshots.id, id), eq(cloudSnapshots.userId, user.id)));

  return { ok: true };
}

// What a password change has to re-encrypt. Deliberately not limited to paying
// members: exports synced while paying are still theirs after the plan ends.
// Also throws away anything staged by an earlier attempt that did not finish,
// which was encrypted for a password that was never set.
export async function getReencryptState(): Promise<{ salt: string; marks: { ciphertextB64: string; ivB64: string } | null } | null> {
  const { user } = await validateRequest();
  if (!user) return null;
  await db.update(cloudSnapshots).set({ pendingBlob: null, pendingIv: null }).where(eq(cloudSnapshots.userId, user.id));
  const settings = await db.query.syncSettings.findFirst({ where: eq(syncSettings.userId, user.id) });
  if (!settings) return null;
  const marks = await db.query.cloudMarks.findFirst({ where: eq(cloudMarks.userId, user.id) });
  return {
    salt: settings.passphraseSalt,
    marks: marks ? { ciphertextB64: Buffer.from(marks.encryptedBlob).toString('base64'), ivB64: Buffer.from(marks.iv).toString('base64') } : null,
  };
}

// Password change: one export at a time, re-encrypted under the new key and
// held aside until changePassword swaps them all in.
// One object, not three arguments: a large string passed as a bare argument
// trips the server action decoder's array limit.
export async function stageReencrypted({ id, ciphertextB64, ivB64 }: { id: string; ciphertextB64: string; ivB64: string }): Promise<{ ok: boolean }> {
  const { user } = await validateRequest();
  if (!user || !isId(id) || !text(ciphertextB64, MAX_CIPHERTEXT_B64_CHARS) || !text(ivB64, 64)) return { ok: false };
  if (!checkRateLimit(`reencrypt:${user.id}`, MAX_EXPORTS * 2).allowed) return { ok: false };
  const staged = await db
    .update(cloudSnapshots)
    .set({ pendingBlob: Buffer.from(ciphertextB64, 'base64'), pendingIv: Buffer.from(ivB64, 'base64') })
    .where(and(eq(cloudSnapshots.id, id), eq(cloudSnapshots.userId, user.id), isNull(cloudSnapshots.deletedAt)))
    .returning({ id: cloudSnapshots.id });
  return { ok: staged.length > 0 };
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
  if (!Number.isInteger(payload.expected) || payload.expected < 0 || payload.expected >= 2_147_483_647) return { ok: false };
  await settingsOf(user.id);

  const blob = { encryptedBlob: Buffer.from(payload.ciphertextB64, 'base64'), iv: Buffer.from(payload.ivB64, 'base64'), updatedAt: new Date() };
  return db.transaction(async (tx) => {
    if ((await keyVersionLocked(tx, user.id)) !== payload.keyVersion) return { ok: false };
    const rows = payload.expected === 0
      ? await tx.insert(cloudMarks).values({ userId: user.id, ...blob }).onConflictDoNothing().returning({ id: cloudMarks.userId })
      : await tx
          .update(cloudMarks)
          .set({ ...blob, revision: payload.expected + 1 })
          .where(and(eq(cloudMarks.userId, user.id), eq(cloudMarks.revision, payload.expected)))
          .returning({ id: cloudMarks.userId });
    return rows.length ? { ok: true } : { ok: false, conflict: true };
  });
}
