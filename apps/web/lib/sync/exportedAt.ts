// Export dates travel as Unix seconds. Rows written before 2026-12-25 hold the
// seconds as milliseconds, so anything below this is already in seconds.
export function toSeconds(ms: number): number {
  return ms < 1e11 ? ms : Math.floor(ms / 1000);
}
