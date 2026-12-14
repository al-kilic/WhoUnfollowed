// When the Results feedback box may open by itself: twice in a browser's life,
// then never again (founder, 2026-12-11). First after 30 seconds or the third
// profile opened; the second 5 minutes or 50 profiles after it was closed.
export type Ask = {
  n: number; // times the box has been put in front of them
  at: number; // when it was last shown or closed
  clicks: number; // profiles opened since then
};

const FIRST = { ms: 30_000, clicks: 3 };
const SECOND = { ms: 5 * 60_000, clicks: 50 };
const MAX_ASKS = 2;

export const NEW_ASK: Ask = { n: 0, at: 0, clicks: 0 };

/** How long to wait and how many profile clicks open it; null = never again. */
export function nextAsk(a: Ask, now: number): { ms: number; clicks: number } | null {
  if (a.n >= MAX_ASKS) return null;
  if (a.n === 0) return { ms: FIRST.ms, clicks: Math.max(1, FIRST.clicks - a.clicks) };
  // A later visit can be past the 5 minutes already: don't pop on page load.
  const ms = Math.max(FIRST.ms, a.at + SECOND.ms - now);
  return { ms, clicks: Math.max(1, SECOND.clicks - a.clicks) };
}

export const shown = (a: Ask, now: number): Ask => ({ n: a.n + 1, at: now, clicks: 0 });
export const closed = (a: Ask, now: number): Ask => ({ n: Math.max(1, a.n), at: now, clicks: 0 });
export const answered = (a: Ask): Ask => ({ ...a, n: MAX_ASKS });
