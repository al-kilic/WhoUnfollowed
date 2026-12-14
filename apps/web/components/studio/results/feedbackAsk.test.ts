import { describe, expect, it } from 'vitest';
import { NEW_ASK, answered, closed, nextAsk, shown } from './feedbackAsk';

describe('results feedback asks', () => {
  it('first asks after 30 seconds or 3 profiles', () => {
    expect(nextAsk(NEW_ASK, 0)).toEqual({ ms: 30_000, clicks: 3 });
  });

  it('asks once more 5 minutes or 50 profiles after a close', () => {
    const a = closed(shown(NEW_ASK, 0), 1_000);
    expect(nextAsk(a, 1_000)).toEqual({ ms: 300_000, clicks: 50 });
    expect(nextAsk({ ...a, clicks: 49 }, 1_000)?.clicks).toBe(1);
  });

  it('does not pop on load when the 5 minutes passed on an earlier visit', () => {
    expect(nextAsk(closed(NEW_ASK, 0), 86_400_000)?.ms).toBe(30_000);
  });

  it('never asks a third time', () => {
    const a = closed(shown(closed(shown(NEW_ASK, 0), 1), 2), 3);
    expect(nextAsk(a, 10_000_000)).toBeNull();
  });

  it('never asks again once answered', () => {
    expect(nextAsk(answered(NEW_ASK), 0)).toBeNull();
  });
});
