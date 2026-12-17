import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));
vi.mock('@/lib/db/index', () => ({ db: { execute: vi.fn(async () => { throw new Error('no db'); }) } }));

afterEach(() => vi.unstubAllEnvs());

describe('analysesOffset', () => {
  it('is 0 when unset or invalid', async () => {
    const { analysesOffset } = await import('./stats');
    vi.stubEnv('STATS_ANALYSES_OFFSET', '');
    expect(analysesOffset()).toBe(0);
    vi.stubEnv('STATS_ANALYSES_OFFSET', '-5');
    expect(analysesOffset()).toBe(0);
    vi.stubEnv('STATS_ANALYSES_OFFSET', 'abc');
    expect(analysesOffset()).toBe(0);
  });

  it('adds to the shown total but not to the average', async () => {
    const { seedStats } = await import('./stats');
    vi.stubEnv('STATS_ANALYSES_OFFSET', '');
    const base = seedStats();
    vi.stubEnv('STATS_ANALYSES_OFFSET', '6886');
    const shifted = seedStats();
    expect(shifted.snapshots).toBe(base.snapshots + 6886);
    expect(shifted.avgNonFollowers).toBe(base.avgNonFollowers);
  });
});

describe('getStats', () => {
  it('returns the seed and backs off after a DB failure', async () => {
    vi.resetModules();
    const execute = vi.fn(async () => { throw new Error('no db'); });
    vi.doMock('@/lib/db/index', () => ({ db: { execute } }));
    const { getStats, seedStats } = await import('./stats');
    expect(await getStats()).toEqual(seedStats());
    const calls = execute.mock.calls.length;
    expect(await getStats()).toEqual(seedStats());
    expect(execute.mock.calls.length).toBe(calls); // cooldown: no second DB attempt
  });

  it('serves a cached value until it is bumped', async () => {
    vi.resetModules();
    const execute = vi.fn(async () => [{ snapshots: 10, non_follower_sum: 100 }]);
    vi.doMock('@/lib/db/index', () => ({ db: { execute } }));
    const { getStats, bumpStats } = await import('./stats');
    const a = await getStats();
    const n = execute.mock.calls.length;
    expect(await getStats()).toEqual(a);
    expect(execute.mock.calls.length).toBe(n); // second read came from cache
    await bumpStats(5);
    const before = execute.mock.calls.length;
    await getStats();
    expect(execute.mock.calls.length).toBeGreaterThan(before); // cache dropped by the bump
  });
});
