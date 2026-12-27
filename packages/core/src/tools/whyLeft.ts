// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.

import { compareSnapshots } from '../diff.js';
import type { Account, ParsedSnapshot } from '../schemas.js';

// Clues about the people who left between two exports. An export holds no
// unfollow date and no reason, so each clue is only what the two lists and the
// follow dates can show. Listed in the order they are checked.
export const LEFT_CLUES = ['youUnfollowed', 'followForFollow', 'shortStay', 'mutual', 'oneSided'] as const;
export type LeftClue = (typeof LEFT_CLUES)[number];

export interface LeftAccount {
  account: Account;
  clue: LeftClue;
}

export interface WhyLeft {
  left: LeftAccount[];
  counts: Record<LeftClue, number>;
  // Missing from this export but back in a later one: they never left.
  cameBack: number;
}

const DAY = 86_400;
// Followed each other within a week, and they were gone within three months.
const SWAP_GAP = 7 * DAY;
const SWAP_LIFE = 90 * DAY;
// Followed less than a month before the earlier export, gone by the next one.
const SHORT_STAY = 30 * DAY;

export function whyTheyLeft(previous: ParsedSnapshot, current: ParsedSnapshot, later: readonly ParsedSnapshot[] = []): WhyLeft {
  const cmp = compareSnapshots(previous, current, { later });
  const followedBefore = new Map(previous.following.map((a) => [a.username, a.followedAt]));
  const followsNow = new Set(current.following.map((a) => a.username));
  const youDropped = new Set([...cmp.unfollowed, ...(current.recentlyUnfollowed ?? [])].map((a) => a.username));

  const clueOf = (a: Account): LeftClue => {
    if (youDropped.has(a.username) && !followsNow.has(a.username)) return 'youUnfollowed';
    const yours = followedBefore.get(a.username);
    const theirs = a.followedAt;
    // A follow dated after the export (a date edited by hand) is no clue. One
    // day of slack: the export's own time is only known to the day.
    const age = (at: number) => (theirs == null ? Infinity : at - theirs < -DAY ? Infinity : at - theirs);
    if (theirs != null && yours != null && Math.abs(theirs - yours) <= SWAP_GAP && age(current.exportedAt) <= SWAP_LIFE) return 'followForFollow';
    if (age(previous.exportedAt) <= SHORT_STAY) return 'shortStay';
    return followsNow.has(a.username) ? 'mutual' : 'oneSided';
  };

  const left = cmp.lostFollowers.map((account) => ({ account, clue: clueOf(account) }));
  const counts = Object.fromEntries(LEFT_CLUES.map((c) => [c, left.filter((x) => x.clue === c).length])) as Record<LeftClue, number>;
  return { left, counts, cameBack: cmp.missingNow.length };
}
