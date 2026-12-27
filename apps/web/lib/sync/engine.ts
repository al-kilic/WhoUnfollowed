'use client';

import { create } from 'zustand';
import { db, type SnapshotRecord } from '@/lib/db';
import { decrypt, encrypt, base64ToBuffer, bufferToBase64 } from '@/lib/crypto';
import { loadSyncKey } from '@/lib/syncKey';
import { isOwnedByCurrentViewer } from '@/lib/localOwnership';
import { isSameExport } from '@/lib/sameExport';
import { useSnapshotStore } from '@/lib/store';
import { localCloudIds } from '@/lib/snapshotDedupe';
import { redateSnapshot, restoreSnapshot } from '@/hooks/useSnapshots';
import { isSampleOn } from '@/lib/sample/sampleMode';
import {
  downloadSnapshot, getSyncState, listCloudSnapshots, updateSnapshotMeta, uploadSnapshot,
  type CloudSnapshotMeta, type SyncState,
} from '@/app/api/sync/actions';
import { exportKeyOf } from './exportKey';
import { syncMarks } from './marksSync';
import { MAX_CIPHERTEXT_B64_CHARS } from './limits';

export interface SyncStatus {
  phase: 'idle' | 'syncing' | 'locked' | 'failed';
  auto: boolean;
  // Exports saved on other devices that are not on this one yet.
  waiting: number;
  // An export on this device is over the upload limit and stays here only.
  tooBig: boolean;
}

export const useSyncStatus = create<SyncStatus>(() => ({ phase: 'idle', auto: false, waiting: 0, tooBig: false }));

// How far this device's clock is from the server's. Small differences are the
// time the request took and are ignored.
const clockSkew = (state: SyncState) => {
  const off = state.now - Date.now();
  return Math.abs(off) > 60_000 ? off : 0;
};

async function owned(userId: string): Promise<SnapshotRecord[]> {
  return (await db.snapshots.toArray()).filter((r) => isOwnedByCurrentViewer(r, userId));
}

export async function uploadRecord(record: SnapshotRecord, key: CryptoKey, state: SyncState): Promise<string | null> {
  const { ciphertext, iv } = await encrypt(record.data, key);
  const ciphertextB64 = bufferToBase64(ciphertext);
  if (ciphertextB64.length > MAX_CIPHERTEXT_B64_CHARS) {
    useSyncStatus.setState({ tooBig: true });
    return null;
  }
  const result = await uploadSnapshot({
    label: record.label,
    exportedAt: record.exportedAt,
    exportKey: await exportKeyOf(record.data, state.salt),
    keyVersion: state.keyVersion,
    ciphertextB64,
    ivB64: bufferToBase64(iv),
  });
  if (!result.ok) return null;
  if (record.id != null) await db.snapshots.update(record.id, { cloudId: result.id, syncedAt: result.updatedAt, editedAt: 0 });
  return result.id;
}

// A deleted export must also leave the screen that is showing it.
async function remove(record: SnapshotRecord): Promise<void> {
  await db.snapshots.delete(record.id!);
  const shown = useSnapshotStore.getState().currentSnapshot;
  if (shown && isSameExport(shown, record.data)) useSnapshotStore.getState().clearSnapshot();
}

// Deleted on another device: drop the copy here too. A copy uploaded here
// after the delete is kept, and goes up again.
async function applyDeletes(userId: string, rows: CloudSnapshotMeta[], salt: string, skew: number): Promise<void> {
  const gone = rows.filter((r) => r.deleted);
  if (!gone.length) return;
  const byId = new Set(gone.map((r) => r.id));
  for (const record of await owned(userId)) {
    if (record.id == null) continue;
    const aliases = (record.cloudAliases ?? []).filter((a) => !byId.has(a));
    if (record.cloudId) {
      if (!byId.has(record.cloudId)) continue;
      // Another cloud copy of the same export is still alive: follow that one.
      if (aliases.length) await db.snapshots.update(record.id, { cloudId: aliases[0]!, cloudAliases: aliases.slice(1) });
      else await remove(record);
      continue;
    }
    const hash = await exportKeyOf(record.data, salt);
    if (gone.some((r) => r.exportKey === hash && r.updatedAt > record.savedAt * 1000 + skew)) await remove(record);
  }
}

// A password reset erases the cloud copies outright, without a marker. Forget
// the link so those exports stop saying "Synced" and go up again.
async function forgetMissing(userId: string, rows: CloudSnapshotMeta[]): Promise<void> {
  const known = new Set(rows.map((r) => r.id));
  const stale = (await owned(userId)).filter((r) => r.id != null && r.cloudId && !known.has(r.cloudId));
  // An empty list can also mean the session just ended; then leave things be.
  if (!stale.length || !(await getSyncState())) return;
  for (const r of stale) {
    await db.snapshots.where(':id').equals(r.id!).modify((record) => {
      delete record.cloudId;
      delete record.cloudAliases;
      delete record.syncedAt;
    });
  }
}

// Renames and new dates, newest side wins.
async function syncDetails(userId: string, rows: CloudSnapshotMeta[], state: SyncState, skew: number): Promise<void> {
  const live = new Map(rows.filter((r) => !r.deleted).map((r) => [r.id, r]));
  for (const record of await owned(userId)) {
    const row = record.cloudId ? live.get(record.cloudId) : undefined;
    if (!row || record.id == null) continue;
    // An edit here wins if the cloud copy has not changed since this device
    // last matched it. Only when both changed are the two clocks compared.
    const unchangedThere = record.syncedAt != null && row.updatedAt <= record.syncedAt;
    const editedLater = !!record.editedAt && (unchangedThere || record.editedAt + skew > row.updatedAt);
    if (editedLater) {
      if (!state.auto) continue;
      const saved = await updateSnapshotMeta(row.id, { label: record.label, exportedAt: record.exportedAt });
      // Not saved (offline, signed out): the edit stays marked and goes later.
      if (!saved.ok) continue;
      await db.snapshots.update(record.id, { editedAt: 0, syncedAt: saved.updatedAt ?? row.updatedAt });
    } else if (record.syncedAt != null && row.updatedAt > record.syncedAt) {
      if (row.exportedAt !== record.exportedAt) await redateSnapshot(record.id, record.exportedAt, row.exportedAt, userId);
      await db.snapshots.update(record.id, { label: row.label, editedAt: 0, syncedAt: row.updatedAt });
    } else if (record.syncedAt == null) {
      await db.snapshots.update(record.id, { syncedAt: row.updatedAt });
    }
    if (!row.exportKey) await updateSnapshotMeta(row.id, { exportKey: await exportKeyOf(record.data, state.salt) });
  }
}

async function pull(userId: string, missing: CloudSnapshotMeta[], key: CryptoKey): Promise<boolean> {
  let ok = true;
  for (const row of missing) {
    try {
      const payload = await downloadSnapshot(row.id);
      if (!payload) throw new Error('missing');
      const data = (await decrypt(base64ToBuffer(payload.ciphertextB64).buffer as ArrayBuffer, base64ToBuffer(payload.ivB64), key)) as SnapshotRecord['data'];
      // The row holds the date as last edited.
      const id = await restoreSnapshot({ ...data, exportedAt: row.exportedAt }, row.label, row.exportedAt, row.id, userId);
      await db.snapshots.update(id, { syncedAt: row.updatedAt });
    } catch {
      ok = false;
    }
  }
  return ok;
}

async function run(userId: string): Promise<void> {
  if (isSampleOn()) return;
  // Cleared first: a failure further down must not read as "too large".
  useSyncStatus.setState({ tooBig: false });
  const state = await getSyncState();
  if (!state) return;
  // Measured now: after uploads and downloads, elapsed time would look like a
  // wrong clock.
  const skew = clockSkew(state);
  const rows = await listCloudSnapshots();
  await applyDeletes(userId, rows, state.salt, skew);
  await forgetMissing(userId, rows);
  await syncDetails(userId, rows, state, skew);

  let own = await owned(userId);
  const have = localCloudIds(own);
  // With automatic sync off, exports still load onto a device that has none
  // (a new phone, a cleared browser).
  const wanted = state.auto || own.every((r) => r.cloudId) ? rows.filter((r) => !r.deleted && !have.has(r.id)) : [];
  const unsent = state.auto ? own.filter((r) => !r.cloudId) : [];
  const entry = await loadSyncKey(state);

  if (!entry) {
    useSyncStatus.setState({ auto: state.auto, waiting: wanted.length, phase: wanted.length || unsent.length ? 'locked' : 'idle' });
    return;
  }

  useSyncStatus.setState({ auto: state.auto, waiting: wanted.length, phase: wanted.length || unsent.length ? 'syncing' : 'idle' });
  // Pull first: it links copies already here, so they are not sent twice.
  let ok = await pull(userId, wanted, entry.key);
  if (state.auto) {
    for (const record of (await owned(userId)).filter((r) => !r.cloudId)) {
      if (!(await uploadRecord(record, entry.key, state))) ok = false;
    }
    own = await owned(userId);
    if (!(await syncMarks(userId, own, entry.key, state.keyVersion, skew))) ok = false;
  }
  useSyncStatus.setState({ phase: ok ? 'idle' : 'failed', waiting: ok ? 0 : useSyncStatus.getState().waiting });
}

let running: Promise<void> | null = null;
let again = false;

// One round at a time, in this tab and across tabs. A call that arrives during
// a round queues exactly one more.
export function syncNow(userId: string): Promise<void> {
  if (running) { again = true; return running; }
  const locked = () => (typeof navigator !== 'undefined' && navigator.locks
    ? navigator.locks.request('wu-sync', () => run(userId))
    : run(userId));
  running = (async () => {
    do {
      again = false;
      try { await locked(); } catch { useSyncStatus.setState({ phase: 'failed' }); }
    } while (again);
  })().finally(() => { running = null; });
  return running;
}
