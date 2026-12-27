// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.

import { openZipReader, type ZipReader } from './lazyZip.js';
import {
  FileReadError,
  InvalidZipError,
  MissingFilesError,
  MixedFormatError,
  SchemaValidationError,
  type ZipShape,
} from './errors.js';
import {
  followersFileSchema,
  followingFileSchema,
  labelValuesFileSchema,
  threadsFollowersFileSchema,
  threadsFollowingFileSchema,
  threadsRecentlyUnfollowedFileSchema,
  recentlyUnfollowedFileSchema,
  type Account,
  type Platform,
  type ParsedSnapshot,
  type RelationshipEntry,
  type LabelValuesEntry,
} from './schemas.js';
import { hasTikTokFiles, parseTikTokJson, parseTikTokZip } from './tiktok.js';

// ─── JSON helpers ─────────────────────────────────────────────────────────────

// Both JSON account-builders below read an `href`/`URL` field straight out of
// the uploaded export file, and the app renders it as a clickable <a href>
// (dashboard/results/triage link-outs). A crafted or corrupted export could
// put a `javascript:`/`data:` URL there instead of a real profile link;
// clicking it would then execute in the page origin, with access to this
// user's own IndexedDB follower history. Constrain every href to a real
// instagram.com profile URL, falling back to one built from the username
// otherwise — mirrors the strict IG_LINK_RE regex already used on the
// HTML-export path below, which only ever matches instagram.com hrefs.
// Threads exports get the same treatment against threads.com (and the older
// threads.net domain).
function sanitizeIgHref(href: string | undefined, username: string): string {
  if (href && /^https:\/\/www\.instagram\.com\//i.test(href)) return href;
  return `https://www.instagram.com/${encodeURIComponent(username)}`;
}

function sanitizeThreadsHref(href: string | undefined, username: string): string {
  if (href && /^https:\/\/www\.threads\.(?:com|net)\//i.test(href)) return href;
  return `https://www.threads.com/${encodeURIComponent(username)}`;
}

function labelValuesToAccount(entry: LabelValuesEntry): Account | null {
  const get = (label: string) => entry.label_values.find(lv => lv.label === label)?.value ?? '';
  const username = get('Username');
  if (!username) return null;
  const url = get('URL');
  return {
    username,
    href: sanitizeIgHref(url, username),
    followedAt: entry.timestamp && entry.timestamp > 0 ? entry.timestamp : null,
  };
}

// Returns null for a placeholder entry with no string_list_data (a removed
// or deactivated account Instagram still lists but no longer has profile
// info for) — nothing usable to build an Account from.
function entryToAccount(entry: RelationshipEntry, platform: Platform = 'instagram'): Account | null {
  const item = entry.string_list_data[0];
  if (!item) return null;
  const username = item.value ?? entry.title ?? '';
  if (!username) return null;
  const href = item.href ?? '';
  return {
    username,
    href: platform === 'threads' ? sanitizeThreadsHref(href, username) : sanitizeIgHref(href, username),
    followedAt: item.timestamp && item.timestamp > 0 ? item.timestamp : null,
  };
}

// A big account has hundreds of thousands of rows. Spreading them into push()
// overflows the call stack (about 65,000 arguments in Safari, 125,000 in
// Chrome, less in a worker), so rows are appended one at a time.
function append(into: Account[], rows: Account[]): void {
  for (const row of rows) into.push(row);
}

// An entry that exists but can't be read (encrypted, or packed with a method
// browsers can't inflate) must fail, not count as an empty list.
async function entryText(zip: ZipReader, fileName: string): Promise<string> {
  const raw = await zip.text(fileName);
  if (raw === null) throw new InvalidZipError();
  return raw;
}

async function parseFollowersJson(zip: ZipReader, fileNames: string[]): Promise<Account[]> {
  const accounts: Account[] = [];
  for (const fname of fileNames) {
    const raw = (await entryText(zip, fname));
    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      throw new SchemaValidationError(fname, 'File is not valid JSON');
    }
    const result = followersFileSchema.safeParse(parsed);
    if (!result.success) {
      throw new SchemaValidationError(fname, result.error.issues[0]?.message ?? 'unknown', 'instagram', result.error.issues[0]?.code);
    }
    append(accounts, result.data.map(e => entryToAccount(e)).filter((a): a is Account => a !== null));
  }
  return accounts;
}

async function parseFollowingJson(zip: ZipReader, fileName: string): Promise<Account[]> {
  const raw = (await entryText(zip, fileName));
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new SchemaValidationError(fileName, 'File is not valid JSON');
  }
  const result = followingFileSchema.safeParse(parsed);
  if (!result.success) {
    throw new SchemaValidationError(fileName, result.error.issues[0]?.message ?? 'unknown', 'instagram', result.error.issues[0]?.code);
  }
  return result.data.relationships_following.map(e => entryToAccount(e)).filter((a): a is Account => a !== null);
}

// ─── Threads helpers ──────────────────────────────────────────────────────────

async function readJson(zip: ZipReader, fileName: string): Promise<unknown> {
  const raw = (await entryText(zip, fileName));
  try {
    return JSON.parse(raw);
  } catch {
    throw new SchemaValidationError(fileName, 'File is not valid JSON', 'threads');
  }
}

async function parseThreadsFollowers(zip: ZipReader, fileNames: string[]): Promise<Account[]> {
  const accounts: Account[] = [];
  for (const fname of fileNames) {
    const result = threadsFollowersFileSchema.safeParse(await readJson(zip, fname));
    if (!result.success) {
      throw new SchemaValidationError(fname, result.error.issues[0]?.message ?? 'unknown', 'threads', result.error.issues[0]?.code);
    }
    append(
      accounts,
      result.data.text_post_app_text_post_app_followers
        .map(e => entryToAccount(e, 'threads'))
        .filter((a): a is Account => a !== null),
    );
  }
  return accounts;
}

async function parseThreadsFollowing(zip: ZipReader, fileName: string): Promise<Account[]> {
  const result = threadsFollowingFileSchema.safeParse(await readJson(zip, fileName));
  if (!result.success) {
    throw new SchemaValidationError(fileName, result.error.issues[0]?.message ?? 'unknown', 'threads', result.error.issues[0]?.code);
  }
  return result.data.text_post_app_text_post_app_following
    .map(e => entryToAccount(e, 'threads'))
    .filter((a): a is Account => a !== null);
}

// ─── HTML helpers ─────────────────────────────────────────────────────────────

// Instagram HTML exports contain anchor tags like:
//   <a href="https://www.instagram.com/username">username</a>
// We extract all such hrefs.
// Handles both direct profile URLs and Meta's _u/ redirect prefix:
//   https://www.instagram.com/username
//   https://www.instagram.com/_u/username
const IG_LINK_RE = /href="(https:\/\/www\.instagram\.com\/(?:_u\/)?([^"/?#]+)(?:[/?#][^"]*)?)"/gi;

// Each entry's follow date sits right after its anchor, as English text:
//   <a href="...">name</a></div><div>Sep 24, 2026 9:51 pm</div>
// Read as UTC (the export's own timezone is not stated per entry; a few hours
// off is fine for follow age). Anything else (another layout or a translated
// month name) stays null, the same as before dates were read at all.
const HTML_DATE_AFTER_LINK_RE = /^[^>]*>[^<]*<\/a>\s*<\/div>\s*<div>\s*([A-Za-z]{3})[a-z]*\.? (\d{1,2}), (\d{4}),? (\d{1,2}):(\d{2})\s*([ap]m)?\s*<\/div>/i;
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

function parseHtmlDateAfterLink(html: string, from: number): number | null {
  const m = HTML_DATE_AFTER_LINK_RE.exec(html.slice(from, from + 300));
  if (!m) return null;
  const month = MONTHS.indexOf(m[1]!.toLowerCase());
  if (month < 0) return null;
  let hour = Number(m[4]);
  const ampm = m[6]?.toLowerCase();
  if (ampm === 'pm' && hour < 12) hour += 12;
  if (ampm === 'am' && hour === 12) hour = 0;
  const ms = Date.UTC(Number(m[3]), month, Number(m[2]), hour, Number(m[5]));
  return Number.isFinite(ms) && ms > 0 ? Math.floor(ms / 1000) : null;
}

// "Generated by <user> on <time datetime="2026-09-25T09:50Z">" in the header.
export function extractHtmlGeneratedAt(html: string): number | null {
  const m = /<time datetime="(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?Z)"/i.exec(html);
  if (!m) return null;
  const ms = Date.parse(m[1]!);
  return Number.isFinite(ms) && ms > 0 && ms <= Date.now() ? Math.floor(ms / 1000) : null;
}

function parseAccountsFromHtml(html: string): Account[] {
  const accounts: Account[] = [];
  let match: RegExpExecArray | null;
  IG_LINK_RE.lastIndex = 0;
  while ((match = IG_LINK_RE.exec(html)) !== null) {
    const href = match[1];
    const username = match[2];
    if (href && username) {
      accounts.push({ username, href, followedAt: parseHtmlDateAfterLink(html, IG_LINK_RE.lastIndex) });
    }
  }
  return accounts;
}

async function parseFollowersHtml(zip: ZipReader, fileNames: string[]): Promise<Account[]> {
  const accounts: Account[] = [];
  for (const fname of fileNames) {
    const html = (await entryText(zip, fname));
    append(accounts, parseAccountsFromHtml(html));
  }
  return accounts;
}

// ─── Format detection ─────────────────────────────────────────────────────────

type Format = 'json' | 'html';

interface DetectedFiles {
  format: Format;
  followerFileNames: string[];
  followingFileName: string;
}

// A Meta export can hold Instagram data, Threads data (in a top-level
// `threads/` folder), or both. Threads uses some of the same filenames as
// Instagram (following.json, recently_unfollowed_profiles.json), so the
// Instagram patterns must never look inside a `threads/` folder, and vice versa.
const THREADS_DIR_RE = /(?:^|\/)threads\//i;

function isThreadsPath(name: string): boolean {
  return THREADS_DIR_RE.test(name);
}

interface DetectedThreadsFiles {
  followerFileNames: string[];
  followingFileName: string | undefined;
}

function detectThreadsFiles(fileNames: string[]): DetectedThreadsFiles {
  const inThreads = fileNames.filter(isThreadsPath);
  return {
    // One file today; accept a paginated followers_N.json too, in case Threads
    // splits large lists the way Instagram does.
    followerFileNames: inThreads.filter(n => /\/followers(?:_\d+)?\.json$/i.test(n)).sort(),
    followingFileName: inThreads.find(n => /\/following\.json$/i.test(n)),
  };
}

function hasInstagramRelationshipFiles(fileNames: string[]): boolean {
  return fileNames.some(n => /(?:^|\/)(?:followers_\d+|following)\.(?:json|html?)$/i.test(n) || BARE_FOLLOWERS.test(n));
}

// A bare followers.json / followers.html (no page number) inside the
// followers_and_following folder: accepted in case Meta drops the _1 suffix.
// Only in that folder, so Threads' your_instagram_activity/threads/followers.json
// inside an Instagram export is never mistaken for it.
const BARE_FOLLOWERS = /(?:^|\/)followers_and_following\/followers\.(?:json|html?)$/i;

function detectFiles(fileNames: string[]): DetectedFiles {
  const followerJson = fileNames.filter((n) => /(?:^|\/)followers_\d+\.json$/i.test(n) || (BARE_FOLLOWERS.test(n) && /\.json$/i.test(n))).sort();
  const followingJson = fileNames.find((n) => /(?:^|\/)following\.json$/i.test(n));

  const followerHtml = fileNames.filter((n) => /(?:^|\/)followers_\d+\.html?$/i.test(n) || (BARE_FOLLOWERS.test(n) && /\.html?$/i.test(n))).sort();
  const followingHtml = fileNames.find((n) => /(?:^|\/)following\.html?$/i.test(n));

  const hasJson = followerJson.length > 0 || !!followingJson;
  const hasHtml = followerHtml.length > 0 || !!followingHtml;

  if (hasJson && hasHtml) throw new MixedFormatError();

  if (hasHtml) {
    const missing: string[] = [];
    if (followerHtml.length === 0) missing.push('followers_1.html');
    if (!followingHtml) missing.push('following.html');
    if (missing.length > 0) throw new MissingFilesError(missing);
    return { format: 'html', followerFileNames: followerHtml, followingFileName: followingHtml! };
  }

  // Default: JSON (or neither — will throw below)
  const missing: string[] = [];
  if (followerJson.length === 0) missing.push('followers_1.json');
  if (!followingJson) missing.push('following.json');
  if (missing.length > 0) throw new MissingFilesError(missing);

  return { format: 'json', followerFileNames: followerJson, followingFileName: followingJson! };
}

// ─── Filename-based export date ────────────────────────────────────────────

// Neither the JSON nor HTML export payload records when Instagram generated
// the ZIP, but the filename usually does: "instagram-username-2026-08-31-
// L6iOOC8w.zip" (current format) or an older "username_20260831.zip" style.
// Falls back to null (caller uses "now") when nothing plausible is found.
export function extractExportDateFromFilename(filename: string): number | null {
  // RegExp.exec loops instead of String.matchAll, which old mobile browsers
  // (iOS 12 Safari) lack.
  const candidates: [string, string, string][] = [];
  for (const re of [/(\d{4})-(\d{2})-(\d{2})/g, /(\d{4})(\d{2})(\d{2})/g]) {
    let m: RegExpExecArray | null;
    while ((m = re.exec(filename)) !== null) candidates.push([m[1]!, m[2]!, m[3]!]);
  }

  const now = Date.now();
  for (const [y, mo, d] of candidates) {
    const year = Number(y);
    const month = Number(mo);
    const day = Number(d);
    if (year < 2010 || year > 2100 || month < 1 || month > 12 || day < 1 || day > 31) continue;
    // Noon UTC keeps the date from shifting a day depending on local timezone.
    const date = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
    if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) continue;
    if (date.getTime() > now) continue; // never trust a future date
    return Math.floor(date.getTime() / 1000);
  }
  return null;
}

// ─── Public API ───────────────────────────────────────────────────────────────

export interface ParseExportResult {
  snapshot: ParsedSnapshot;
  // Other platforms parsed from the same ZIP (today: the Threads part of an
  // export that also has Instagram data). The main snapshot is Instagram.
  extraSnapshots?: ParsedSnapshot[];
  // Platforms whose data was also in the ZIP but could not be parsed (e.g. a
  // Threads part with broken files). The Instagram results still show.
  skippedPlatforms: Platform[];
}

// Kept for callers that only need the snapshot.
export async function parseInstagramZip(zipFile: File | Blob | ArrayBuffer): Promise<ParsedSnapshot> {
  return (await parseExportZip(zipFile)).snapshot;
}

// Parses a Meta "Download your information" ZIP from Instagram or Threads,
// detecting which one it is from the folder layout.
export async function parseExportZip(zipFile: File | Blob | ArrayBuffer): Promise<ParseExportResult> {
  // The filename date is optional metadata: it must never fail an upload.
  let filenameDate: number | null = null;
  try {
    filenameDate = zipFile instanceof File ? extractExportDateFromFilename(zipFile.name) : null;
  } catch {
    filenameDate = null;
  }

  // Normalize File/Blob → ArrayBuffer so jszip works consistently across envs.
  // On mobile Safari, .arrayBuffer() throws NotReadableError near-instantly for
  // a stale File reference or an iCloud file that hasn't finished downloading
  // to the device. That's a distinct failure from a corrupt/invalid ZIP.
  // The ZIP is read lazily (lazyZip.ts): only the follower and following
  // files are inflated, so a 1 GB+ export never has to fit in memory.
  const blob = zipFile instanceof ArrayBuffer ? new Blob([zipFile]) : (zipFile as Blob);
  let head: ArrayBuffer;
  try {
    head = await blob.slice(0, 64).arrayBuffer();
  } catch (err) {
    throw new FileReadError(err);
  }

  // TikTok's JSON download can arrive as the bare user_data_tiktok.json (some
  // phones unzip it automatically). Accept that file on its own.
  if (looksLikeJson(head)) {
    let whole: ArrayBuffer;
    try { whole = await blob.arrayBuffer(); } catch (err) { throw new FileReadError(err); }
    return { snapshot: parseBareTikTokJson(whole, filenameDate), skippedPlatforms: [] };
  }

  let zip: ZipReader;
  try {
    zip = await openZipReader(blob);
  } catch (err) {
    throw new InvalidZipError(err);
  }

  return parseFromReader(zip, filenameDate);
}

// Zipping a folder on a Mac adds a shadow copy of every file (__MACOSX/,
// ._name). They are not export files and are not JSON.
const MAC_JUNK = /(?:^|\/)(?:__MACOSX\/|\._)/;

async function parseFromReader(zip: ZipReader, filenameDate: number | null): Promise<ParseExportResult> {
  const allFileNames = zip.names.filter(n => !MAC_JUNK.test(n));
  try {
    return await parseZipContents(zip, allFileNames, filenameDate);
  } catch (err) {
    if (err instanceof MissingFilesError) err.shape = zipShape(allFileNames);
    throw err;
  }
}

// An export that was already unzipped (phones and Safari on Mac often do it):
// the member picks the files themselves, or drops the folder. `path` is the
// file's path inside the export when known (a dropped folder), else its name.
// The same parser runs on them, as if they came from the ZIP.
export interface LooseFile { path: string; text(): Promise<string> }

export async function parseExportFiles(files: readonly LooseFile[], exportedAt?: number | null): Promise<ParseExportResult> {
  const byName = new Map(files.map((f) => [f.path.replace(/^\/+/, ''), f]));
  const reader: ZipReader = {
    names: [...byName.keys()],
    async bytes(name) { const f = byName.get(name); return f ? new TextEncoder().encode(await f.text()) : null; },
    async text(name) { const f = byName.get(name); return f ? f.text() : null; },
  };
  return parseFromReader(reader, exportedAt ?? null);
}

function zipShape(allFileNames: string[]): ZipShape {
  const files = allFileNames.filter(n => !n.endsWith('/'));
  return {
    fileCount: files.length,
    hasConnectionsFolder: allFileNames.some(n => /(?:^|\/)connections\//i.test(n)),
    hasMediaFolder: allFileNames.some(n => /(?:^|\/)media\//i.test(n)),
    hasThreadsFolder: allFileNames.some(isThreadsPath),
    hasHtmlFiles: files.some(n => /\.html?$/i.test(n)),
    hasTikTokFiles: hasTikTokFiles(files),
    ...instagramListShape(files.filter(n => !isThreadsPath(n))),
  };
}

const baseName = (n: string) => n.slice(n.lastIndexOf('/') + 1);

function instagramListShape(files: string[]): Pick<ZipShape, 'missingList' | 'oddFollowerFile' | 'oddFollowingFile'> {
  const names = files.map(baseName);
  const followers = names.some(n => /^followers_\d+\.(?:json|html?)$/i.test(n)) || files.some(n => BARE_FOLLOWERS.test(n));
  const following = names.some(n => /^following\.(?:json|html?)$/i.test(n));
  const missingList = !followers && !following ? 'both' : !followers ? 'followers' : !following ? 'following' : null;
  return {
    ...(missingList ? { missingList } : {}),
    oddFollowerFile: names.some(n => /follower/i.test(n) && /\.(?:json|html?)$/i.test(n) && !/^followers_\d+\./i.test(n) && !/^followers\.(?:json|html?)$/i.test(n)),
    oddFollowingFile: names.some(n => /following/i.test(n) && /\.(?:json|html?)$/i.test(n) && !/^following\./i.test(n) && !/hashtag/i.test(n)),
  };
}

async function parseZipContents(zip: ZipReader, allFileNames: string[], filenameDate: number | null): Promise<ParseExportResult> {

  const instagramFileNames = allFileNames.filter(n => !isThreadsPath(n));

  // TikTok's export shares no file names with Meta's, so it is only chosen
  // when no Instagram or Threads relationship files are present.
  if (hasTikTokFiles(allFileNames) && !hasInstagramRelationshipFiles(instagramFileNames) && !allFileNames.some(isThreadsPath)) {
    return { snapshot: await parseTikTokZip(zip, allFileNames, filenameDate), skippedPlatforms: [] };
  }
  const threadsFiles = detectThreadsFiles(allFileNames);
  const hasThreads = threadsFiles.followerFileNames.length > 0 || !!threadsFiles.followingFileName;

  // Only Threads: parse it on its own.
  if (hasThreads && !hasInstagramRelationshipFiles(instagramFileNames)) {
    const snapshot = await parseThreads(zip, allFileNames, threadsFiles, filenameDate);
    return { snapshot, skippedPlatforms: [] };
  }

  // A Threads export made without the Followers and Following category still
  // has a threads/ folder (posts, likes, ...). Report the missing Threads
  // files, not Instagram's, so the error points the user at the right app.
  if (!hasInstagramRelationshipFiles(instagramFileNames) && allFileNames.some(isThreadsPath)) {
    throw new MissingFilesError(['threads/followers.json', 'threads/following.json'], 'threads');
  }

  const fileNames = instagramFileNames;
  const { format, followerFileNames, followingFileName } = detectFiles(fileNames);

  let followers: Account[];
  let following: Account[];

  let exportedAt = filenameDate;
  if (format === 'html') {
    followers = await parseFollowersHtml(zip, followerFileNames);
    const followingHtml = (await entryText(zip, followingFileName));
    following = parseAccountsFromHtml(followingHtml);
    exportedAt ??= extractHtmlGeneratedAt(followingHtml);
  } else {
    followers = await parseFollowersJson(zip, followerFileNames);
    following = await parseFollowingJson(zip, followingFileName);
  }

  // Optional extras — gracefully skip if not present in this export
  const pendingRequests = await parseOptionalRelationships(
    zip, fileNames,
    /pending_follow_requests\.json$/i,
    (data) => {
      const r = labelValuesFileSchema.safeParse(data);
      if (!r.success) return null;
      return r.data.map(labelValuesToAccount).filter((a): a is Account => a !== null);
    },
  );

  const recentlyUnfollowed = await parseOptionalRelationships(
    zip, fileNames,
    /recently_unfollowed_profiles\.json$/i,
    (data) => {
      const wrapped = recentlyUnfollowedFileSchema.safeParse(data);
      if (wrapped.success) return wrapped.data.relationships_unfollowed_users.map(e => entryToAccount(e)).filter((a): a is Account => a !== null);
      const r = labelValuesFileSchema.safeParse(data);
      if (!r.success) return null;
      return r.data.map(labelValuesToAccount).filter((a): a is Account => a !== null);
    },
  );

  // Both in one ZIP: Instagram is the main snapshot and Threads comes along,
  // so one export shows both. A broken Threads part never blocks Instagram.
  let extraSnapshots: ParsedSnapshot[] | undefined;
  let skippedPlatforms: Platform[] = [];
  if (hasThreads) {
    try {
      const threads = await parseThreads(zip, allFileNames, threadsFiles, filenameDate);
      extraSnapshots = [{ ...threads, exportedAt: threads.exportedAt || (exportedAt ?? Math.floor(Date.now() / 1000)) }];
    } catch {
      skippedPlatforms = ['threads'];
    }
  }

  return {
    ...(extraSnapshots ? { extraSnapshots } : {}),
    snapshot: {
      exportedAt: exportedAt ?? Math.floor(Date.now() / 1000),
      followers,
      following,
      ...(pendingRequests ? { pendingRequests } : {}),
      ...(recentlyUnfollowed ? { recentlyUnfollowed } : {}),
      format,
      platform: 'instagram',
    },
    skippedPlatforms,
  };
}

async function parseThreads(
  zip: ZipReader,
  allFileNames: string[],
  files: DetectedThreadsFiles,
  filenameDate: number | null,
): Promise<ParsedSnapshot> {
  const missing: string[] = [];
  if (files.followerFileNames.length === 0) missing.push('threads/followers.json');
  if (!files.followingFileName) missing.push('threads/following.json');
  if (missing.length > 0) throw new MissingFilesError(missing, 'threads');

  const followers = await parseThreadsFollowers(zip, files.followerFileNames);
  const following = await parseThreadsFollowing(zip, files.followingFileName!);

  // Threads' "follow requests you've received" is the opposite direction of
  // Instagram's pendingRequests (requests *you* sent), so it's not mapped.
  const recentlyUnfollowed = await parseOptionalRelationships(
    zip, allFileNames.filter(isThreadsPath),
    /\/recently_unfollowed_profiles\.json$/i,
    (data) => {
      const r = threadsRecentlyUnfollowedFileSchema.safeParse(data);
      if (!r.success) return null;
      return r.data.text_post_app_text_post_app_unfollowed_users
        .map(e => entryToAccount(e, 'threads'))
        .filter((a): a is Account => a !== null);
    },
  );

  return {
    exportedAt: filenameDate ?? Math.floor(Date.now() / 1000),
    followers,
    following,
    ...(recentlyUnfollowed ? { recentlyUnfollowed } : {}),
    format: 'json',
    platform: 'threads',
  };
}

async function parseOptionalRelationships(
  zip: ZipReader,
  fileNames: string[],
  pattern: RegExp,
  parse: (data: unknown) => Account[] | null,
): Promise<Account[] | null> {
  const fname = fileNames.find(n => pattern.test(n));
  if (!fname) return null;
  try {
    const raw = (await entryText(zip, fname));
    return parse(JSON.parse(raw));
  } catch {
    return null;
  }
}

// ─── Bare TikTok JSON ─────────────────────────────────────────────────────────

function looksLikeJson(buf: ArrayBuffer): boolean {
  const head = new Uint8Array(buf, 0, Math.min(buf.byteLength, 64));
  for (const b of head) {
    if (b === 0x20 || b === 0x09 || b === 0x0a || b === 0x0d || b === 0xef || b === 0xbb || b === 0xbf) continue; // whitespace, BOM
    return b === 0x7b; // '{'
  }
  return false;
}

function parseBareTikTokJson(buf: ArrayBuffer, filenameDate: number | null): ParsedSnapshot {
  let data: unknown;
  try {
    data = JSON.parse(new TextDecoder('utf-8').decode(buf));
  } catch {
    throw new SchemaValidationError('user_data_tiktok.json', 'File is not valid JSON', 'tiktok');
  }
  const { followers, following } = parseTikTokJson(data);
  return {
    exportedAt: filenameDate ?? Math.floor(Date.now() / 1000),
    followers,
    following,
    format: 'json',
    platform: 'tiktok',
  };
}
