// @vitest-environment node
import { describe, it, expect } from 'vitest';
import type { ParsedSnapshot } from '@ig-tracker/core';
import { exportKeyOf } from './exportKey';

const DAY = 86_400;
const account = (username: string) => ({ username, href: '', followedAt: null });
const snap = (exportedAt: number, names: string[]): ParsedSnapshot => ({ exportedAt, followers: names.map(account), following: [] });

describe('exportKeyOf', () => {
  it('matches the same export whatever order the names come in', async () => {
    expect(await exportKeyOf(snap(100 * DAY, ['a', 'b']), 's')).toBe(await exportKeyOf(snap(100 * DAY + 60, ['b', 'a']), 's'));
  });

  it('keeps unchanged lists from different days apart', async () => {
    expect(await exportKeyOf(snap(100 * DAY, ['a']), 's')).not.toBe(await exportKeyOf(snap(130 * DAY, ['a']), 's'));
  });

  it('differs per member', async () => {
    expect(await exportKeyOf(snap(0, ['a']), 's')).not.toBe(await exportKeyOf(snap(0, ['a']), 't'));
  });
});
