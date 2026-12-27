'use client';

import { useCallback, useSyncExternalStore } from 'react';
import { liveQuery } from 'dexie';
import { format } from 'date-fns';
import type { ParsedSnapshot } from '@ig-tracker/core';
import { db, type SnapshotRecord } from '@/lib/db';
import { getOrCreateAnonSessionId, isOwnedByCurrentViewer } from '@/lib/localOwnership';
import { PLATFORM_NAME, snapshotPlatform, triageKeyOf } from '@/lib/platform';
import { createSharedQuery } from '@/lib/sharedQuery';
import { linkToLocalCopy, mergeDuplicateSnapshots } from '@/lib/snapshotDedupe';
export type { SnapshotRecord };

// Saved exports without a paid plan: one while signed out, two with a free
// account, so a free member can compare two exports (the count of who left,
// the totals chart) before paying.
export const FREE_SNAPSHOT_LIMIT = 1;
export const FREE_ACCOUNT_SNAPSHOT_LIMIT = 2;
export function freeSnapshotLimit(signedIn: boolean): number {
  return signedIn ? FREE_ACCOUNT_SNAPSHOT_LIMIT : FREE_SNAPSHOT_LIMIT;
}

// One-time backfill for snapshots saved before ownership scoping existed
// (both ownerUserId and anonSessionId are `undefined`, not `null`). Assigns
// them to whoever is currently using the browser, logged in or anonymous, so
// existing users don't lose sight of their own pre-existing history the
// moment this ships. Safe to call on every load: it's a no-op once every
// record has been tagged.
async function migrateLegacyOwnership(currentUserId: string | null): Promise<void> {
  const legacy = await db.snapshots
    .filter(r => r.ownerUserId === undefined && r.anonSessionId === undefined)
    .toArray();
  if (legacy.length === 0) return;
  const anonId = getOrCreateAnonSessionId();
  await Promise.all(
    legacy.map(r =>
      r.id != null
        ? db.snapshots.update(r.id, currentUserId
            ? { ownerUserId: currentUserId, anonSessionId: null }
            : { ownerUserId: null, anonSessionId: anonId })
        : Promise.resolve(),
    ),
  );
}

// Called once right when a login/signup completes in the current browser
// session. Anonymous snapshots created earlier in this same session (before
// the account existed) become permanently owned by the new account, so the
// "upload, then sign up" flow doesn't lose the work. Anonymous data from any
// other session never matches (different anonSessionId), so it's never
// claimed by someone else logging in later.
export async function claimAnonymousSnapshots(userId: string): Promise<number> {
  const anonId = getOrCreateAnonSessionId();
  const unclaimed = await db.snapshots
    .filter(r => r.ownerUserId == null && r.anonSessionId === anonId)
    .toArray();
  await Promise.all(
    unclaimed.map(r =>
      r.id != null ? db.snapshots.update(r.id, { ownerUserId: userId, anonSessionId: null }) : Promise.resolve(),
    ),
  );
  return unclaimed.length;
}

// Signed-out exports belong to one tab session (lib/localOwnership.ts). Once
// that session is over nobody can ever see or claim them again, so after a day
// they are removed from this browser instead of piling up. Exports from the
// current session, and any export owned by an account, are never touched.
export const ORPHAN_TTL_SECONDS = 24 * 60 * 60;
let pruned = false;
export async function pruneOrphanedAnonymousSnapshots(now: number = Date.now() / 1000): Promise<number> {
  if (pruned) return 0;
  pruned = true;
  const current = getOrCreateAnonSessionId();
  const stale = await db.snapshots
    .filter(r => r.ownerUserId == null && r.anonSessionId != null && r.anonSessionId !== current && r.savedAt < now - ORPHAN_TTL_SECONDS)
    .primaryKeys();
  if (stale.length) await db.snapshots.bulkDelete(stale);
  return stale.length;
}

// Every saved export of the current viewer, newest first, read once and shared
// by every component that asks (lib/sharedQuery.ts). Studio used to start one
// live query per component, and each one deserialised every export in full
// (whole follower lists), several times per page and again on every write.
const ownedSnapshots = createSharedQuery<SnapshotRecord[]>((key, emit) => {
  const currentUserId = key || null;
  // The one-time legacy backfill MUST run outside the liveQuery querier below.
  // Dexie 4 throws ReadOnlyError ("Readwrite transaction in liveQuery context")
  // if any write happens inside a live query, which white-screened the homepage
  // for every returning user who had pre-ownership snapshots. Run it imperatively
  // instead; its writes still trigger the liveQuery below to re-run and surface
  // the now-tagged records.
  void migrateLegacyOwnership(currentUserId).then(() => mergeDuplicateSnapshots(currentUserId)).catch(() => {});
  void pruneOrphanedAnonymousSnapshots().catch(() => {});
  const sub = liveQuery(async () => {
    // Read-only: never write here (see migrateLegacyOwnership note above).
    const all = await db.snapshots.orderBy('exportedAt').reverse().toArray();
    return all.filter(r => isOwnedByCurrentViewer(r, currentUserId));
  }).subscribe({
    next: emit,
    // Defensive fallback keeps a Dexie failure from crashing the whole page.
    error: () => emit([]),
  });
  return () => sub.unsubscribe();
});

const EMPTY: SnapshotRecord[] = [];
const keyOf = (userId: string | null) => userId ?? '';

function useOwnedSnapshots(currentUserId: string | null): SnapshotRecord[] | undefined {
  const key = keyOf(currentUserId);
  const subscribe = useCallback((l: () => void) => ownedSnapshots.subscribe(key, l), [key]);
  const get = useCallback(() => ownedSnapshots.get(key), [key]);
  return useSyncExternalStore(subscribe, get, () => undefined);
}

export function useSnapshotList(currentUserId: string | null): SnapshotRecord[] {
  return useOwnedSnapshots(currentUserId) ?? EMPTY;
}

// True once the local snapshot store has been read at least once, which lets
// callers tell "still loading" apart from "loaded and genuinely empty".
export function useSnapshotsLoaded(currentUserId: string | null): boolean {
  return useOwnedSnapshots(currentUserId) !== undefined;
}

// The same shared list for code outside React render (effects, handlers).
export function readOwnedSnapshots(currentUserId: string | null): Promise<SnapshotRecord[]> {
  return ownedSnapshots.read(keyOf(currentUserId));
}

export async function saveSnapshot(data: ParsedSnapshot, currentUserId: string | null, label?: string): Promise<number> {
  const date = format(new Date(data.exportedAt * 1000), 'MMM d, yyyy HH:mm');
  const autoLabel = snapshotPlatform(data) === 'threads' ? `${PLATFORM_NAME.threads} upload ${date}` : `Upload ${date}`;
  return db.snapshots.add({
    label: label ?? autoLabel,
    exportedAt: data.exportedAt,
    savedAt: Math.floor(Date.now() / 1000),
    data,
    ownerUserId: currentUserId,
    anonSessionId: currentUserId ? null : getOrCreateAnonSessionId(),
  });
}

export async function deleteSnapshot(id: number, currentUserId: string | null): Promise<void> {
  const record = await db.snapshots.get(id);
  if (!record || !isOwnedByCurrentViewer(record, currentUserId)) return;
  return db.snapshots.delete(id);
}

// Ownership-checked: returns undefined (not someone else's data) if the
// record isn't owned by whoever is currently using the browser, even if the
// numeric id is guessed or reused from an old URL (e.g. /diff?old=1&current=2).
export async function getSnapshot(id: number, currentUserId: string | null): Promise<SnapshotRecord | undefined> {
  const record = await db.snapshots.get(id);
  if (!record || !isOwnedByCurrentViewer(record, currentUserId)) return undefined;
  return record;
}

export async function updateSnapshotLabel(id: number, label: string, currentUserId: string | null): Promise<void> {
  const record = await db.snapshots.get(id);
  if (!record || !isOwnedByCurrentViewer(record, currentUserId)) return;
  await db.snapshots.update(id, { label, editedAt: Date.now() });
}

export async function redateSnapshot(id: number, oldExportedAt: number, newExportedAt: number, currentUserId: string | null): Promise<void> {
  const record = await db.snapshots.get(id);
  if (!record || !isOwnedByCurrentViewer(record, currentUserId)) return;
  if (!Number.isFinite(newExportedAt)) return;
  // Records redated before 2026-12-25 kept the first date in data.
  const oldKey = triageKeyOf({ ...record.data, exportedAt: oldExportedAt });
  const newKey = triageKeyOf({ ...record.data, exportedAt: newExportedAt });
  await db.transaction('rw', db.snapshots, db.triageStates, async () => {
    // data.exportedAt too: marks are keyed by it, so both have to move together.
    await db.snapshots.update(id, { exportedAt: newExportedAt, data: { ...record.data, exportedAt: newExportedAt }, editedAt: Date.now() });
    const records = await db.triageStates.where('snapshotKey').equals(oldKey).toArray();
    if (oldKey === newKey) return;
    for (const r of records) {
      if (r.id == null) continue;
      // Already marked under the new date: keep that one, not two rows.
      const taken = await db.triageStates.where('[snapshotKey+username]').equals([newKey, r.username]).count();
      if (taken) await db.triageStates.delete(r.id);
      else await db.triageStates.update(r.id, { snapshotKey: newKey });
    }
  });
}

export async function setSnapshotCloudId(id: number, cloudId: string): Promise<void> {
  await db.snapshots.update(id, { cloudId });
}

// Pulls a snapshot that exists in cloud storage but not in this browser's local
// IndexedDB (e.g. same account opened in a different browser, or local storage
// was cleared) back into the local store. Sets cloudId immediately so it isn't
// offered for restore again and won't get re-uploaded as a duplicate. Cloud
// restore always happens while logged in (cloud sync is Pro/account-gated),
// so the restored record is owned outright, not anonymous.
export async function restoreSnapshot(
  data: ParsedSnapshot,
  label: string,
  exportedAt: number,
  cloudId: string,
  currentUserId: string,
): Promise<number> {
  // Already here under another record (a local upload of the same export):
  // link the cloud copy to it instead of adding a second one.
  const local = await linkToLocalCopy(data, cloudId, currentUserId);
  if (local != null) return local;
  return db.snapshots.add({
    label,
    exportedAt,
    savedAt: Math.floor(Date.now() / 1000),
    data,
    cloudId,
    ownerUserId: currentUserId,
    anonSessionId: null,
  });
}
