// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.

import type { Account, ParsedSnapshot } from './schemas.js';

export interface SingleSnapshotAnalysis {
  nonFollowers: Account[];
  fans: Account[];
  mutuals: Account[];
  totalFollowers: number;
  totalFollowing: number;
  ratio: number;
}

export interface SnapshotComparison {
  newFollowers: Account[];
  lostFollowers: Account[];
  // Instagram's export sometimes leaves out people who still follow you
  // (founder's own exports, Jun-Nov 2026: 46 of 47 "left then came back"
  // accounts returned with their original follow date). These two lists hold
  // the cases a follow date can prove, kept out of new and lost:
  //   missingBefore: in the current export with a follow date from before the
  //     old export, so they followed all along; the old file left them out.
  //   missingNow: gone from the current export but back in a LATER export
  //     (opts.later) with the same follow date; the current file left them out.
  missingBefore: Account[];
  missingNow: Account[];
  newFollowing: Account[];
  unfollowed: Account[];
  periodDays: number;
}

function byUsername(a: Account, b: Account): number {
  return a.username.localeCompare(b.username);
}

export function analyzeSnapshot(snapshot: ParsedSnapshot): SingleSnapshotAnalysis {
  const followerSet = new Set(snapshot.followers.map((a) => a.username));
  const followingSet = new Set(snapshot.following.map((a) => a.username));
  const followerMap = new Map(snapshot.followers.map((a) => [a.username, a]));
  const followingMap = new Map(snapshot.following.map((a) => [a.username, a]));

  const nonFollowers: Account[] = [];
  const mutuals: Account[] = [];

  for (const username of followingSet) {
    if (!followerSet.has(username)) {
      nonFollowers.push(followingMap.get(username)!);
    } else {
      mutuals.push(followingMap.get(username)!);
    }
  }

  const fans: Account[] = [];
  for (const username of followerSet) {
    if (!followingSet.has(username)) {
      fans.push(followerMap.get(username)!);
    }
  }

  const totalFollowers = snapshot.followers.length;
  const totalFollowing = snapshot.following.length;
  const ratio = totalFollowing === 0 ? 0 : totalFollowers / totalFollowing;

  return {
    nonFollowers: nonFollowers.sort(byUsername),
    fans: fans.sort(byUsername),
    mutuals: mutuals.sort(byUsername),
    totalFollowers,
    totalFollowing,
    ratio,
  };
}

// Slack for clock and rounding differences between exports (HTML exports
// carry minute-precision dates in local time).
const SAME_FOLLOW_SLACK_S = 86400;

export interface CompareOptions {
  // Exports made after `current` (same platform), any order. Used only to
  // prove that someone missing from `current` never left.
  later?: readonly ParsedSnapshot[];
}

export function compareSnapshots(
  old: ParsedSnapshot,
  current: ParsedSnapshot,
  opts: CompareOptions = {},
): SnapshotComparison {
  const oldFollowerSet = new Set(old.followers.map((a) => a.username));
  const currentFollowerSet = new Set(current.followers.map((a) => a.username));
  const oldFollowingSet = new Set(old.following.map((a) => a.username));
  const currentFollowingSet = new Set(current.following.map((a) => a.username));

  const currentFollowerMap = new Map(current.followers.map((a) => [a.username, a]));
  const oldFollowerMap = new Map(old.followers.map((a) => [a.username, a]));
  const currentFollowingMap = new Map(current.following.map((a) => [a.username, a]));
  const oldFollowingMap = new Map(old.following.map((a) => [a.username, a]));

  const newFollowers: Account[] = [];
  const missingBefore: Account[] = [];
  // The old export can't be older than its newest follow, and its stored date
  // can be too late (a renamed file falls back to the upload time), so the
  // earlier of the two is the safe cut-off: an error only keeps someone as new.
  let oldNewest = -Infinity;
  for (const a of old.followers) if (a.followedAt != null && a.followedAt > oldNewest) oldNewest = a.followedAt;
  const followedBeforeOld = Math.min(old.exportedAt, oldNewest) - SAME_FOLLOW_SLACK_S;
  for (const username of currentFollowerSet) {
    if (!oldFollowerSet.has(username)) {
      const a = currentFollowerMap.get(username)!;
      if (a.followedAt != null && a.followedAt < followedBeforeOld) missingBefore.push(a);
      else newFollowers.push(a);
    }
  }

  const laterFollowers = (opts.later ?? [])
    .filter((s) => s.exportedAt > current.exportedAt)
    .map((s) => new Map(s.followers.map((a) => [a.username, a.followedAt])));
  const backWithSameDate = (a: Account): boolean =>
    a.followedAt != null && laterFollowers.some((m) => {
      const t = m.get(a.username);
      return t != null && Math.abs(t - a.followedAt!) <= SAME_FOLLOW_SLACK_S;
    });

  const lostFollowers: Account[] = [];
  const missingNow: Account[] = [];
  for (const username of oldFollowerSet) {
    if (!currentFollowerSet.has(username)) {
      const a = oldFollowerMap.get(username)!;
      (backWithSameDate(a) ? missingNow : lostFollowers).push(a);
    }
  }

  const newFollowing: Account[] = [];
  for (const username of currentFollowingSet) {
    if (!oldFollowingSet.has(username)) {
      newFollowing.push(currentFollowingMap.get(username)!);
    }
  }

  const unfollowed: Account[] = [];
  for (const username of oldFollowingSet) {
    if (!currentFollowingSet.has(username)) {
      unfollowed.push(oldFollowingMap.get(username)!);
    }
  }

  const periodDays = (current.exportedAt - old.exportedAt) / 86400;

  return {
    newFollowers: newFollowers.sort(byUsername),
    lostFollowers: lostFollowers.sort(byUsername),
    missingBefore: missingBefore.sort(byUsername),
    missingNow: missingNow.sort(byUsername),
    newFollowing: newFollowing.sort(byUsername),
    unfollowed: unfollowed.sort(byUsername),
    periodDays,
  };
}

export function findGhostFollowers(
  snapshot: ParsedSnapshot,
  options?: { minTenureDays?: number },
): Account[] {
  const minTenureDays = options?.minTenureDays ?? 180;
  const minTenureSeconds = minTenureDays * 86400;
  const followingSet = new Set(snapshot.following.map((a) => a.username));
  const now = Math.floor(Date.now() / 1000);

  return snapshot.followers
    .filter((account) => {
      if (followingSet.has(account.username)) return false;
      if (account.followedAt === null) return false;
      return now - account.followedAt >= minTenureSeconds;
    })
    .sort(byUsername);
}