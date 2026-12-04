import { describe, expect, it, vi } from 'vitest';
import type { Account, ParsedSnapshot } from '@ig-tracker/core';
import type { SnapshotRecord } from '@/lib/db';

vi.mock('@/lib/db', () => ({ db: {} }));
const { planMerge, localCloudIds } = await import('./snapshotDedupe');

const acc = (u: string): Account => ({ username: u, href: `https://www.instagram.com/${u}`, followedAt: null });
const data = (exportedAt: number, followers: string[], platform: ParsedSnapshot['platform'] = 'instagram'): ParsedSnapshot =>
  ({ exportedAt, followers: followers.map(acc), following: [acc('x')], format: 'json', platform });
const rec = (id: number, d: ParsedSnapshot, cloudId?: string): SnapshotRecord =>
  ({ id, label: `r${id}`, exportedAt: d.exportedAt, savedAt: 0, data: d, ownerUserId: 'u', anonSessionId: null, ...(cloudId ? { cloudId } : {}) });

const SEP5 = Date.UTC(2026, 8, 5, 11, 9) / 1000;

describe('planMerge', () => {
  it('folds the same export saved twice, even with a different time of day', () => {
    const a = rec(2, data(SEP5, ['a', 'b']), 'c1');
    const b = rec(16, data(SEP5 + 51 * 60, ['a', 'b']));
    const { keep, drops } = planMerge([b, a]);
    expect(keep.map((r) => r.id)).toEqual([2]);
    expect(drops.map(([k, d]) => [k.id, d.id])).toEqual([[2, 16]]);
  });

  it('keeps the synced copy over an older local one', () => {
    const local = rec(1, data(SEP5, ['a']));
    const cloud = rec(9, data(SEP5, ['a']), 'c9');
    const cloud2 = rec(12, data(SEP5, ['a']), 'c12');
    const { keep, drops } = planMerge([local, cloud, cloud2]);
    expect(keep.map((r) => r.id)).toEqual([9]);
    expect(drops.map(([k, d]) => [k.id, d.id])).toEqual([[9, 1], [9, 12]]);
  });

  it('never merges different exports or platforms', () => {
    const { drops } = planMerge([
      rec(1, data(SEP5, ['a'])),
      rec(2, data(SEP5, ['a', 'b'])), // different counts
      rec(3, data(SEP5, ['a'], 'threads')),
      rec(4, data(SEP5 + 30 * 86400, ['a'])), // a month later
    ]);
    expect(drops).toEqual([]);
  });
});

describe('localCloudIds', () => {
  it('counts aliases as already here', () => {
    const r = { ...rec(1, data(SEP5, ['a']), 'c1'), cloudAliases: ['c2'] };
    expect([...localCloudIds([r])]).toEqual(['c1', 'c2']);
  });
});
