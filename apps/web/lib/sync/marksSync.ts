'use client';

import { db } from '@/lib/db';
import { decrypt, encrypt, base64ToBuffer, bufferToBase64 } from '@/lib/crypto';
import { getCloudMarks, putCloudMarks } from '@/app/api/sync/actions';
import { triageKeyOf, type Platform } from '@/lib/platform';
import type { SnapshotRecord, TriageState } from '@/lib/db';
import { emptyPayload, localEntries, mergeEntries, samePayload, type MarksPayload } from './marksMerge';

// What marks and stars looked like after the last sync, to tell a removal from
// something this device never had.
const shadowKey = (userId: string) => `wu:sync-shadow:${userId}`;

// Where storage is blocked or full, the shadow lasts as long as the page.
const unsaved = new Map<string, MarksPayload>();

function writeShadow(userId: string, payload: MarksPayload): void {
  try {
    localStorage.setItem(shadowKey(userId), JSON.stringify(payload));
    unsaved.delete(userId);
  } catch {
    unsaved.set(userId, payload);
  }
}

function readShadow(userId: string): MarksPayload {
  const held = unsaved.get(userId);
  if (held) return held;
  try {
    return (JSON.parse(localStorage.getItem(shadowKey(userId)) ?? 'null') as MarksPayload | null) ?? emptyPayload();
  } catch {
    return emptyPayload();
  }
}

const triageKeyIn = (entry: string) => Number(entry.slice(0, entry.indexOf(':')));

// Times travel in server time; `skew` is added going out and taken off coming in.
async function readLocal(userId: string, keys: number[], skew: number) {
  const marks = new Map<string, { value: TriageState; at: number }>();
  for (const r of await db.triageStates.where('snapshotKey').anyOf(keys).toArray()) {
    marks.set(`${r.snapshotKey}:${r.username}`, { value: r.state, at: r.updatedAt + skew });
  }
  const stars = new Map<string, { value: true; at: number }>();
  for (const s of await db.stars.filter((x) => x.owner === userId).toArray()) {
    stars.set(`${s.platform}:${s.username}`, { value: true, at: s.createdAt + skew });
  }
  return { marks, stars };
}

async function apply(userId: string, merged: MarksPayload, keys: Set<number>, skew: number): Promise<void> {
  await db.transaction('rw', db.triageStates, db.stars, async () => {
    for (const [entry, [state, at]] of Object.entries(merged.marks)) {
      const snapshotKey = triageKeyIn(entry);
      if (!keys.has(snapshotKey)) continue;
      const username = entry.slice(entry.indexOf(':') + 1);
      const here = await db.triageStates.where('[snapshotKey+username]').equals([snapshotKey, username]).first();
      if (state === null) {
        if (here?.id != null) await db.triageStates.delete(here.id);
      } else if (!here) {
        await db.triageStates.add({ snapshotKey, username, state, updatedAt: at - skew });
      } else if (here.state !== state && here.id != null) {
        await db.triageStates.update(here.id, { state, updatedAt: at - skew });
      }
    }
    for (const [entry, [on, at]] of Object.entries(merged.stars)) {
      const platform = entry.slice(0, entry.indexOf(':')) as Platform;
      const username = entry.slice(entry.indexOf(':') + 1);
      const here = await db.stars.where('[owner+platform+username]').equals([userId, platform, username]).first();
      if (on === null) {
        if (here?.id != null) await db.stars.delete(here.id);
      } else if (!here) {
        await db.stars.add({ owner: userId, platform, username, createdAt: at - skew });
      }
    }
  });
}

// One round: read the member's blob, merge newest-wins with this device, write
// both sides. Retries when another device wrote in between. False when this
// device's marks did not reach the server.
export async function syncMarks(userId: string, own: SnapshotRecord[], key: CryptoKey, keyVersion: number, skew = 0): Promise<boolean> {
  const keys = new Set(own.map((s) => triageKeyOf(s.data)));
  const covers = (entry: string) => keys.has(triageKeyIn(entry));

  for (let attempt = 0; attempt < 3; attempt++) {
    const row = await getCloudMarks();
    const remote = row
      ? ((await decrypt(base64ToBuffer(row.ciphertextB64).buffer as ArrayBuffer, base64ToBuffer(row.ivB64), key)) as MarksPayload)
      : emptyPayload();
    // No blob on the server (first run, or a password change): nothing here
    // counts as removed.
    const shadow = row ? readShadow(userId) : emptyPayload();
    const now = await readLocal(userId, [...keys], skew);
    const time = Date.now() + skew;
    const merged: MarksPayload = {
      v: 1,
      marks: mergeEntries(localEntries(now.marks, shadow.marks, covers, time), remote.marks, time),
      stars: mergeEntries(localEntries(now.stars, shadow.stars, () => true, time), remote.stars, time),
    };
    await apply(userId, merged, keys, skew);
    if (!row || !samePayload(merged, remote)) {
      const { ciphertext, iv } = await encrypt(merged, key);
      const put = await putCloudMarks({ ciphertextB64: bufferToBase64(ciphertext), ivB64: bufferToBase64(iv), keyVersion, expected: row?.revision ?? 0 });
      if (put.conflict) continue;
      if (!put.ok) return false;
    }
    // Only what this device actually holds: an export loaded later must not
    // look like its marks were removed.
    const held = Object.fromEntries(Object.entries(merged.marks).filter(([entry]) => covers(entry)));
    writeShadow(userId, { ...merged, marks: held });
    return true;
  }
  return false;
}
