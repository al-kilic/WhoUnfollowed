import { snapshotPlatform, type ParsedSnapshot } from '@ig-tracker/core';

// The same export on two devices must land on one cloud row. A hash of the
// platform, the export's day and the usernames, salted per member. The day is
// part of it so two exports with unchanged lists, weeks apart, stay two rows.
// A renamed ZIP has no date of its own and can make a second row, which is
// visible and can be deleted.
export async function exportKeyOf(data: ParsedSnapshot, salt: string): Promise<string> {
  const names = (list: { username: string }[]) => list.map((a) => a.username).sort().join(',');
  const day = Math.floor(data.exportedAt / 86_400);
  const text = [salt, snapshotPlatform(data), day, names(data.followers), names(data.following)].join('|');
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, '0')).join('');
}
