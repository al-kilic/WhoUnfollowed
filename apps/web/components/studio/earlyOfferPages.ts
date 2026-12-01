// Where the early Lifetime price note shows: Today and Settings only
// (founder, 2026-12-02). Paths come from next-intl's usePathname, so the
// locale prefix is already stripped.
const EARLY_OFFER_PATHS = new Set(['/app', '/app/today', '/app/you']);

export function showsEarlyOffer(path: string): boolean {
  return EARLY_OFFER_PATHS.has(path.replace(/\/$/, '') || '/');
}
