import { describe, expect, it } from 'vitest';
import { DEFAULT_SORT, nextSort, sortRows } from './sortRows';

const rows = [
  { username: 'bravo', followedAt: 200 },
  { username: 'alpha', followedAt: null },
  { username: 'delta', followedAt: 300 },
  { username: 'charlie', followedAt: 100 },
];
const names = (r: { username: string }[]) => r.map((x) => x.username);

describe('sortRows', () => {
  it('opens newest first', () => {
    expect(DEFAULT_SORT).toEqual({ key: 'date', asc: false });
    expect(names(sortRows(rows, DEFAULT_SORT))).toEqual(['delta', 'bravo', 'charlie', 'alpha']);
  });
  it('keeps rows without a date at the end in both directions', () => {
    expect(names(sortRows(rows, { key: 'date', asc: true }))).toEqual(['charlie', 'bravo', 'delta', 'alpha']);
  });
  it('sorts names A to Z and back', () => {
    expect(names(sortRows(rows, { key: 'name', asc: true }))).toEqual(['alpha', 'bravo', 'charlie', 'delta']);
    expect(names(sortRows(rows, { key: 'name', asc: false }))).toEqual(['delta', 'charlie', 'bravo', 'alpha']);
  });
  it('does not change the list it was given', () => {
    const copy = [...rows];
    sortRows(rows, DEFAULT_SORT);
    expect(rows).toEqual(copy);
  });
});

describe('nextSort', () => {
  it('flips the active button and starts a new one in its natural direction', () => {
    expect(nextSort(DEFAULT_SORT, 'date')).toEqual({ key: 'date', asc: true });
    expect(nextSort(DEFAULT_SORT, 'name')).toEqual({ key: 'name', asc: true });
    expect(nextSort({ key: 'name', asc: true }, 'date')).toEqual(DEFAULT_SORT);
  });
});
