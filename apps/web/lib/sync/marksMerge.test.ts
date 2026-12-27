import { describe, it, expect } from 'vitest';
import { localEntries, mergeEntries, samePayload, emptyPayload, type Entry } from './marksMerge';

const all = () => true;
const now = (o: Record<string, [string, number]>) => new Map(Object.entries(o).map(([k, [value, at]]) => [k, { value, at }]));

describe('localEntries', () => {
  it('records a removal for a mark that was there at the last sync', () => {
    expect(localEntries<string>(now({}), { a: ['done', 1] }, all, 50)).toEqual({ a: [null, 50] });
  });

  it('carries a mark for an export this device does not hold', () => {
    expect(localEntries<string>(now({}), { a: ['done', 1] }, () => false, 50)).toEqual({ a: ['done', 1] });
  });

  it('keeps the old time while nothing changed', () => {
    expect(localEntries(now({ a: ['done', 9] }), { a: ['done', 1] }, all, 50)).toEqual({ a: ['done', 1] });
  });

  it('dates a change with an older local time as of now', () => {
    expect(localEntries(now({ a: ['done', 1] }), { a: [null, 20] as Entry<string> }, all, 50)).toEqual({ a: ['done', 50] });
  });
});

describe('mergeEntries', () => {
  it('lets the newest change win in either order, removals included', () => {
    const a: Record<string, Entry<string>> = { x: ['done', 1], y: [null, 9] };
    const b: Record<string, Entry<string>> = { x: ['check_later', 5], y: ['done', 3] };
    const want = { x: ['check_later', 5], y: [null, 9] };
    expect(mergeEntries(a, b, 10)).toEqual(want);
    expect(mergeEntries(b, a, 10)).toEqual(want);
  });

  it('forgets removals after three months', () => {
    expect(mergeEntries<string>({ x: [null, 0] }, {}, 91 * 86_400_000)).toEqual({});
  });
});

describe('samePayload', () => {
  it('ignores key order', () => {
    const a = { ...emptyPayload(), stars: { a: [true, 1] as Entry<true>, b: [true, 2] as Entry<true> } };
    const b = { ...emptyPayload(), stars: { b: [true, 2] as Entry<true>, a: [true, 1] as Entry<true> } };
    expect(samePayload(a, b)).toBe(true);
  });
});
