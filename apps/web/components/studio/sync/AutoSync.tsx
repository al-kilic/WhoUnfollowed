'use client';

import { useEffect } from 'react';
import { liveQuery } from 'dexie';
import { db } from '@/lib/db';
import { syncNow, useSyncStatus } from '@/lib/sync/engine';
import { useSampleOn } from '@/lib/sample/sampleMode';
import { useStudio } from '../StudioContext';
import { SyncBanner } from './SyncBanner';

const SETTLE_MS = 2500;

// What on this device would need sending. A change here starts a sync.
async function fingerprint(): Promise<string> {
  const [snapshots, marks, stars] = await Promise.all([db.snapshots.toArray(), db.triageStates.toArray(), db.stars.count()]);
  return [
    ...snapshots.map((s) => `${s.id}/${s.editedAt ?? 0}`),
    marks.length,
    marks.reduce((n, m) => Math.max(n, m.updatedAt), 0),
    stars,
  ].join(',');
}

// Keeps a paying member's devices in step while Studio is open: on arrival,
// when the tab comes back, and shortly after something changes here.
export function AutoSync() {
  const { tier, userId } = useStudio();
  const sample = useSampleOn();
  const enabled = !sample && !!userId && (tier === 'pro' || tier === 'proAi');
  const auto = useSyncStatus((s) => s.auto);

  useEffect(() => {
    if (!enabled || !userId) return;
    void syncNow(userId);
    const onVisible = () => { if (document.visibilityState === 'visible') void syncNow(userId); };
    document.addEventListener('visibilitychange', onVisible);
    // Back from offline: finish what failed.
    window.addEventListener('online', onVisible);
    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('online', onVisible);
    };
  }, [enabled, userId]);

  useEffect(() => {
    if (!enabled || !userId || !auto) return;
    let last: string | null = null;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const sub = liveQuery(fingerprint).subscribe({
      next: (value) => {
        if (last !== null && value !== last) {
          clearTimeout(timer);
          timer = setTimeout(() => void syncNow(userId), SETTLE_MS);
        }
        last = value;
      },
      error: () => {},
    });
    return () => { sub.unsubscribe(); clearTimeout(timer); };
  }, [enabled, userId, auto]);

  return enabled ? <SyncBanner /> : null;
}
