// How the Results list sorts. By date it opens newest first; rows Instagram
// gave no date for always sit at the end, whichever way the date runs.
export type SortKey = 'date' | 'name';
export interface Sort { key: SortKey; asc: boolean }
export const DEFAULT_SORT: Sort = { key: 'date', asc: false };

// Clicking a sort button: the same one flips direction; a new one starts
// newest first for dates and A to Z for names.
export function nextSort(cur: Sort, key: SortKey): Sort {
  return cur.key === key ? { key, asc: !cur.asc } : { key, asc: key === 'name' };
}

export function sortRows<T extends { username: string; followedAt?: number | null | undefined }>(rows: readonly T[], s: Sort): T[] {
  const dir = s.asc ? 1 : -1;
  if (s.key === 'name') return [...rows].sort((x, y) => dir * x.username.localeCompare(y.username));
  return [...rows].sort((x, y) => (x.followedAt == null ? 1 : 0) - (y.followedAt == null ? 1 : 0) || dir * ((x.followedAt ?? 0) - (y.followedAt ?? 0)));
}
