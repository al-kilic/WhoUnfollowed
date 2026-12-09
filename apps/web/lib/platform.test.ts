import { describe, expect, it } from 'vitest';
import { olderTriageKeyRange, platformOfTriageKey, triageKeyOf } from './platform';

const inRange = (k: number, [lo, hi, incLo, incHi]: [number, number, boolean, boolean]) =>
  (incLo ? k >= lo : k > lo) && (incHi ? k <= hi : k < hi);

describe('olderTriageKeyRange', () => {
  const t0 = 1_700_000_000, t1 = 1_760_000_000;
  for (const platform of ['instagram', 'threads', 'tiktok'] as const) {
    it(`${platform}: holds older exports of the same platform only`, () => {
      const cur = triageKeyOf({ exportedAt: t1, platform });
      const range = olderTriageKeyRange(cur);
      expect(inRange(triageKeyOf({ exportedAt: t0, platform }), range)).toBe(true);
      expect(inRange(cur, range)).toBe(false);
      expect(inRange(triageKeyOf({ exportedAt: t1 + 86_400, platform }), range)).toBe(false);
      for (const other of ['instagram', 'threads', 'tiktok'] as const) {
        if (other === platform) continue;
        expect(inRange(triageKeyOf({ exportedAt: t0, platform: other }), range)).toBe(false);
      }
      expect(platformOfTriageKey(cur)).toBe(platform);
    });
  }
});
