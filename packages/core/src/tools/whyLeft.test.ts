import { describe, it, expect } from 'vitest';
import { whyTheyLeft } from './whyLeft.js';
import type { Account, ParsedSnapshot } from '../schemas.js';

const DAY = 86_400;
const T = 1_800_000_000;
const acct = (username: string, followedAt: number | null = T - 400 * DAY): Account => ({ username, href: `https://www.instagram.com/${username}`, followedAt });
const snap = (exportedAt: number, followers: Account[], following: Account[], extra: Partial<ParsedSnapshot> = {}): ParsedSnapshot => ({ exportedAt, followers, following, ...extra });

describe('whyTheyLeft', () => {
  const previous = snap(
    T - 30 * DAY,
    [acct('dropped'), acct('swap', T - 40 * DAY), acct('passer', T - 35 * DAY), acct('friend'), acct('fan'), acct('stays')],
    [acct('dropped'), acct('swap', T - 42 * DAY), acct('friend')],
  );
  const current = snap(T, [acct('stays')], [acct('swap', T - 42 * DAY), acct('friend')]);

  it('gives each person who left one clue', () => {
    const { left } = whyTheyLeft(previous, current);
    expect(Object.fromEntries(left.map((x) => [x.account.username, x.clue]))).toEqual({
      dropped: 'youUnfollowed',
      swap: 'followForFollow',
      passer: 'shortStay',
      friend: 'mutual',
      fan: 'oneSided',
    });
  });

  it('counts by clue', () => {
    expect(whyTheyLeft(previous, current).counts).toEqual({ youUnfollowed: 1, followForFollow: 1, shortStay: 1, mutual: 1, oneSided: 1 });
  });

  it('leaves out people who came back in a later export with the same follow date', () => {
    const later = snap(T + 30 * DAY, [acct('friend')], []);
    const result = whyTheyLeft(previous, current, [later]);
    expect(result.cameBack).toBe(1);
    expect(result.left.map((x) => x.account.username)).not.toContain('friend');
  });

  it('falls back to the two lists when an export has no dates', () => {
    const undated = snap(T - 30 * DAY, [acct('a', null), acct('b', null)], [acct('a', null)]);
    const { left } = whyTheyLeft(undated, snap(T, [], [acct('a', null)]));
    expect(left.map((x) => x.clue)).toEqual(['mutual', 'oneSided']);
  });
});
