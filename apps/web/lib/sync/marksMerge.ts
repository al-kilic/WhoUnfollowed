import type { TriageState } from '@/lib/db';

// Marks and stars as they travel between devices. Each entry is
// [value, changed-at ms]; a null value means it was removed.
export type Entry<T> = [T | null, number];
export interface MarksPayload {
  v: 1;
  marks: Record<string, Entry<TriageState>>; // `${triageKey}:${username}`
  stars: Record<string, Entry<true>>; // `${platform}:${username}`
}

export const emptyPayload = (): MarksPayload => ({ v: 1, marks: {}, stars: {} });

// Turns what is on this device now into entries, using what was here after the
// last sync (the shadow) to spot removals. `covers` says whether this device
// could hold the key at all: a mark for an export it doesn't have is carried
// along untouched, not read as removed.
export function localEntries<T>(
  now: Map<string, { value: T; at: number }>,
  shadow: Record<string, Entry<T>>,
  covers: (key: string) => boolean,
  time: number,
): Record<string, Entry<T>> {
  const out: Record<string, Entry<T>> = {};
  for (const [key, entry] of Object.entries(shadow)) {
    if (!now.has(key)) out[key] = covers(key) && entry[0] !== null ? [null, time] : entry;
  }
  for (const [key, { value, at }] of now) {
    const prev = shadow[key];
    // Unchanged since the last sync keeps its old time.
    out[key] = prev && prev[0] === value ? prev : [value, prev && at <= prev[1] ? time : at];
  }
  return out;
}

const MONTHS_3 = 90 * 86_400_000;

// Newest change wins, key by key. Old removals are dropped.
export function mergeEntries<T>(
  a: Record<string, Entry<T>>,
  b: Record<string, Entry<T>>,
  time: number,
): Record<string, Entry<T>> {
  const out: Record<string, Entry<T>> = {};
  for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const x = a[key];
    const y = b[key];
    const win = !x ? y! : !y ? x : y[1] > x[1] ? y : x;
    if (win[0] === null && time - win[1] > MONTHS_3) continue;
    out[key] = win;
  }
  return out;
}

export function samePayload(a: MarksPayload, b: MarksPayload): boolean {
  const flat = (r: Record<string, Entry<unknown>>) => JSON.stringify(Object.keys(r).sort().map((k) => [k, r[k]]));
  return flat(a.marks) === flat(b.marks) && flat(a.stars) === flat(b.stars);
}
