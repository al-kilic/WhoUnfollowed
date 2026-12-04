import type { ParsedSnapshot } from '@ig-tracker/core';
import { db, type SnapshotRecord } from '@/lib/db';
import { isOwnedByCurrentViewer } from '@/lib/localOwnership';
import { triageKeyOf } from '@/lib/platform';
import { isSameExport } from '@/lib/sameExport';

// The same export saved twice in one browser (a cloud restore next to a local
// upload, or two cloud copies) showed up as two exports: History compared it
// with itself and the lists read the wrong one. These keep one record per
// export. Only local copies are merged; the cloud blobs stay untouched.

// Every cloud id this browser already holds, aliases included.
export function localCloudIds(records: SnapshotRecord[]): Set<string> {
  const ids = new Set<string>();
  for (const r of records) {
    if (r.cloudId) ids.add(r.cloudId);
    for (const a of r.cloudAliases ?? []) ids.add(a);
  }
  return ids;
}

// Remember a cloud id on the local record of the same export.
async function attachCloudId(rec: SnapshotRecord, cloudId: string): Promise<void> {
  if (rec.id == null || rec.cloudId === cloudId || rec.cloudAliases?.includes(cloudId)) return;
  if (!rec.cloudId) await db.snapshots.update(rec.id, { cloudId });
  else await db.snapshots.update(rec.id, { cloudAliases: [...(rec.cloudAliases ?? []), cloudId] });
}

// For cloud restore: the id of a local record holding this same export (now
// linked to the cloud copy), or null when it is genuinely missing here.
export async function linkToLocalCopy(data: ParsedSnapshot, cloudId: string, currentUserId: string): Promise<number | null> {
  const own = (await db.snapshots.toArray()).filter((r) => isOwnedByCurrentViewer(r, currentUserId));
  const same = own.find((r) => isSameExport(r.data, data));
  if (!same || same.id == null) return null;
  await attachCloudId(same, cloudId);
  return same.id;
}

// Which records to keep and which to fold into which, oldest first. Pure, so
// it is tested without IndexedDB.
export function planMerge(records: SnapshotRecord[]): { keep: SnapshotRecord[]; drops: [keep: SnapshotRecord, drop: SnapshotRecord][] } {
  const keep: SnapshotRecord[] = [];
  const drops: [SnapshotRecord, SnapshotRecord][] = [];
  for (const r of [...records].sort((a, b) => (a.id ?? 0) - (b.id ?? 0))) {
    const i = keep.findIndex((k) => isSameExport(k.data, r.data));
    if (i < 0) { keep.push(r); continue; }
    const k = keep[i]!;
    // Prefer the synced copy as the one to keep. Earlier drops that point at
    // the record being replaced move to the new keeper.
    if (!k.cloudId && r.cloudId) {
      keep[i] = r;
      for (const d of drops) if (d[0] === k) d[0] = r;
      drops.push([r, k]);
    } else drops.push([k, r]);
  }
  return { keep, drops };
}

// One pass per page load: fold duplicate records into one. The kept record is
// the synced one (else the oldest); marks move over unless it has its own.
const merged = new Set<string>();
export async function mergeDuplicateSnapshots(currentUserId: string | null): Promise<number> {
  const key = currentUserId ?? '';
  if (merged.has(key)) return 0;
  merged.add(key);
  const own = (await db.snapshots.orderBy('id').toArray()).filter((r) => isOwnedByCurrentViewer(r, currentUserId));
  const { keep, drops } = planMerge(own);
  if (drops.length === 0) return 0;
  await db.transaction('rw', db.snapshots, db.triageStates, async () => {
    for (const [k, d] of drops) {
      if (k.id == null || d.id == null) continue;
      for (const id of [d.cloudId, ...(d.cloudAliases ?? [])]) {
        const kept = await db.snapshots.get(k.id); // re-read: each attach changes it
        if (id && kept) await attachCloudId(kept, id);
      }
      const from = triageKeyOf(d.data), to = triageKeyOf(k.data);
      if (from !== to) {
        const have = new Set((await db.triageStates.where('snapshotKey').equals(to).toArray()).map((t) => t.username));
        for (const t of await db.triageStates.where('snapshotKey').equals(from).toArray()) {
          if (t.id == null) continue;
          // Another record of the same export still uses the old key: leave it.
          if (keep.some((x) => triageKeyOf(x.data) === from)) continue;
          if (have.has(t.username)) await db.triageStates.delete(t.id);
          else await db.triageStates.update(t.id, { snapshotKey: to });
        }
      }
      await db.snapshots.delete(d.id);
    }
  });
  return drops.length;
}
