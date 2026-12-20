import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import JSZip from 'jszip';
import { FileReadError, InvalidZipError, MissingFilesError, MixedFormatError, SchemaValidationError } from './errors.js';
import { parseInstagramZip, extractExportDateFromFilename } from './parser.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const FIXTURES = join(__dirname, '../test/fixtures');

function fixture(name: string): ArrayBuffer {
  const buf = readFileSync(join(FIXTURES, name));
  return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer;
}

describe('parseInstagramZip', () => {
  it('parses a valid single-file export correctly', async () => {
    const snapshot = await parseInstagramZip(fixture('valid-export.zip'));

    expect(snapshot.followers).toHaveLength(3);
    expect(snapshot.following).toHaveLength(2);

    const alice = snapshot.followers.find((f) => f.username === 'alice');
    expect(alice).toBeDefined();
    expect(alice!.href).toBe('https://www.instagram.com/alice');
    expect(alice!.followedAt).toBe(1700000000);

    expect(snapshot.exportedAt).toBeGreaterThan(0);
  });

  it('merges paginated followers files (followers_1.json + followers_2.json)', async () => {
    const snapshot = await parseInstagramZip(fixture('paginated-followers.zip'));

    expect(snapshot.followers).toHaveLength(5);
    const usernames = snapshot.followers.map((f) => f.username);
    expect(usernames).toContain('user1');
    expect(usernames).toContain('user4');
    expect(usernames).toContain('user5');
  });

  it('parses an empty export (new account with zero followers)', async () => {
    const snapshot = await parseInstagramZip(fixture('empty-export.zip'));

    expect(snapshot.followers).toHaveLength(0);
    expect(snapshot.following).toHaveLength(0);
  });

  it('throws MissingFilesError when followers_*.json is absent', async () => {
    await expect(parseInstagramZip(fixture('missing-followers.zip'))).rejects.toThrow(
      MissingFilesError,
    );
    await expect(parseInstagramZip(fixture('missing-followers.zip'))).rejects.toMatchObject({
      code: 'MISSING_FILES',
    });
  });

  it('throws MissingFilesError when following.json is absent', async () => {
    await expect(parseInstagramZip(fixture('missing-following.zip'))).rejects.toThrow(
      MissingFilesError,
    );
  });

  it('throws InvalidZipError on a malformed ZIP buffer', async () => {
    const notAZip = new TextEncoder().encode('this is not a zip file').buffer;
    await expect(parseInstagramZip(notAZip)).rejects.toThrow(InvalidZipError);
    await expect(parseInstagramZip(notAZip)).rejects.toMatchObject({
      code: 'INVALID_ZIP',
    });
  });

  it('throws FileReadError when the File/Blob cannot be read (e.g. stale iOS Safari reference)', async () => {
    const unreadable = {
      arrayBuffer: () => Promise.reject(new DOMException('The file could not be read', 'NotReadableError')),
    } as unknown as Blob;
    await expect(parseInstagramZip(unreadable)).rejects.toThrow(FileReadError);
    await expect(parseInstagramZip(unreadable)).rejects.toMatchObject({
      code: 'FILE_READ',
    });
  });

  it('throws SchemaValidationError when followers JSON has wrong structure', async () => {
    await expect(parseInstagramZip(fixture('invalid-schema.zip'))).rejects.toThrow(
      SchemaValidationError,
    );
    await expect(parseInstagramZip(fixture('invalid-schema.zip'))).rejects.toMatchObject({
      code: 'SCHEMA_VALIDATION',
    });
  });

  it('tags a schema error with closed-set diagnostics and never the file name', async () => {
    const err = await parseInstagramZip(fixture('invalid-schema.zip')).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(SchemaValidationError);
    const e = err as SchemaValidationError;
    expect(e.platform).toBe('instagram');
    expect(['followers', 'following', 'other']).toContain(e.file);
    expect(['invalid_type', 'invalid_value', 'invalid_format', 'too_small', 'too_big', 'unrecognized_keys', 'custom', 'other', 'none']).toContain(e.issue);
  });

  it('maps file names to a role and unknown issue codes to other', () => {
    expect(new SchemaValidationError('connections/followers_and_following/followers_1.json', 'x', 'instagram', 'invalid_type')).toMatchObject({ file: 'followers', issue: 'invalid_type' });
    expect(new SchemaValidationError('connections/followers_and_following/following.json', 'x', 'instagram', 'weird_code')).toMatchObject({ file: 'following', issue: 'other' });
    expect(new SchemaValidationError('user_data_tiktok.json', 'File is not valid JSON', 'tiktok')).toMatchObject({ file: 'tiktok', reason: 'not_json', issue: 'none', platform: 'tiktok' });
  });

  it('sets followedAt to null when timestamp is 0', async () => {
    // The makeFixtures script uses timestamp 1700000000 (non-zero) for all entries,
    // so here we test the sentinel-zero path via a hand-crafted buffer using JSZip.
    const JSZip = (await import('jszip')).default;
    const z = new JSZip();
    z.file(
      'connections/followers_and_following/followers_1.json',
      JSON.stringify([
        {
          title: 'ghost',
          media_list_data: [],
          string_list_data: [{ href: 'https://instagram.com/ghost', value: 'ghost', timestamp: 0 }],
        },
      ]),
    );
    z.file(
      'connections/followers_and_following/following.json',
      JSON.stringify({ relationships_following: [] }),
    );
    const buf = await z.generateAsync({ type: 'arraybuffer' });
    const snapshot = await parseInstagramZip(buf);

    expect(snapshot.followers[0]?.followedAt).toBeNull();
  });

  it('skips a removed/deactivated-account placeholder entry (empty string_list_data) instead of failing the whole file', async () => {
    const JSZip = (await import('jszip')).default;
    const z = new JSZip();
    z.file(
      'connections/followers_and_following/followers_1.json',
      JSON.stringify([
        { title: 'Instagram User', media_list_data: [], string_list_data: [] },
        {
          title: 'alice',
          media_list_data: [],
          string_list_data: [{ href: 'https://instagram.com/alice', value: 'alice', timestamp: 1700000000 }],
        },
      ]),
    );
    z.file(
      'connections/followers_and_following/following.json',
      JSON.stringify({ relationships_following: [] }),
    );
    const buf = await z.generateAsync({ type: 'arraybuffer' });
    const snapshot = await parseInstagramZip(buf);

    // The placeholder is dropped, not fatal — the rest of the file still parses.
    expect(snapshot.followers).toHaveLength(1);
    expect(snapshot.followers[0]?.username).toBe('alice');
  });

  it('treats a null timestamp the same as no timestamp, instead of failing the whole file', async () => {
    const JSZip = (await import('jszip')).default;
    const z = new JSZip();
    z.file(
      'connections/followers_and_following/followers_1.json',
      JSON.stringify([
        {
          title: 'oldfollower',
          media_list_data: [],
          string_list_data: [{ href: 'https://instagram.com/oldfollower', value: 'oldfollower', timestamp: null }],
        },
      ]),
    );
    z.file(
      'connections/followers_and_following/following.json',
      JSON.stringify({ relationships_following: [] }),
    );
    const buf = await z.generateAsync({ type: 'arraybuffer' });
    const snapshot = await parseInstagramZip(buf);

    expect(snapshot.followers).toHaveLength(1);
    expect(snapshot.followers[0]?.followedAt).toBeNull();
  });

  it('sanitizes a non-instagram.com href in follower/following JSON to a safe profile URL (security: prevents javascript: URL injection from a crafted export)', async () => {
    const JSZip = (await import('jszip')).default;
    const z = new JSZip();
    z.file(
      'connections/followers_and_following/followers_1.json',
      JSON.stringify([
        {
          title: 'attacker',
          media_list_data: [],
          string_list_data: [{ href: "javascript:alert(document.cookie)", value: 'attacker', timestamp: 1700000000 }],
        },
      ]),
    );
    z.file(
      'connections/followers_and_following/following.json',
      JSON.stringify({ relationships_following: [] }),
    );
    const buf = await z.generateAsync({ type: 'arraybuffer' });
    const snapshot = await parseInstagramZip(buf);

    expect(snapshot.followers[0]?.href).toBe('https://www.instagram.com/attacker');
  });

  it('sanitizes a non-instagram.com URL in pending_follow_requests.json to a safe profile URL', async () => {
    const JSZip = (await import('jszip')).default;
    const z = new JSZip();
    z.file(
      'connections/followers_and_following/followers_1.json',
      JSON.stringify([]),
    );
    z.file(
      'connections/followers_and_following/following.json',
      JSON.stringify({ relationships_following: [] }),
    );
    z.file(
      'connections/followers_and_following/pending_follow_requests.json',
      JSON.stringify([
        {
          label_values: [
            { label: 'Username', value: 'pending_user' },
            { label: 'URL', value: 'data:text/html,<script>alert(1)</script>' },
          ],
        },
      ]),
    );
    const buf = await z.generateAsync({ type: 'arraybuffer' });
    const snapshot = await parseInstagramZip(buf);

    expect(snapshot.pendingRequests?.[0]?.href).toBe('https://www.instagram.com/pending_user');
  });

  it('exportedAt is a recent unix timestamp', async () => {
    const before = Math.floor(Date.now() / 1000) - 1;
    const snapshot = await parseInstagramZip(fixture('valid-export.zip'));
    const after = Math.floor(Date.now() / 1000) + 1;

    expect(snapshot.exportedAt).toBeGreaterThanOrEqual(before);
    expect(snapshot.exportedAt).toBeLessThanOrEqual(after);
  });

  it('accepts a Blob input in addition to ArrayBuffer', async () => {
    const buf = readFileSync(join(FIXTURES, 'valid-export.zip'));
    const blob = new Blob([buf], { type: 'application/zip' });
    const snapshot = await parseInstagramZip(blob);
    expect(snapshot.followers).toHaveLength(3);
  });

  it('uses the date embedded in a File name instead of "now"', async () => {
    const buf = readFileSync(join(FIXTURES, 'valid-export.zip'));
    const file = new File([buf], 'instagram-sebastiencs-2026-08-31-L6iOOC8w.zip', { type: 'application/zip' });
    const snapshot = await parseInstagramZip(file);
    expect(snapshot.exportedAt).toBe(Math.floor(Date.UTC(2026, 7, 31, 12, 0, 0) / 1000));
  });

  it('falls back to "now" when the File name has no plausible date', async () => {
    const buf = readFileSync(join(FIXTURES, 'valid-export.zip'));
    const file = new File([buf], 'export.zip', { type: 'application/zip' });
    const before = Math.floor(Date.now() / 1000) - 1;
    const snapshot = await parseInstagramZip(file);
    const after = Math.floor(Date.now() / 1000) + 1;
    expect(snapshot.exportedAt).toBeGreaterThanOrEqual(before);
    expect(snapshot.exportedAt).toBeLessThanOrEqual(after);
  });
});

describe('extractExportDateFromFilename', () => {
  it('reads a dashed YYYY-MM-DD date from a current-style Instagram filename', () => {
    const ts = extractExportDateFromFilename('instagram-sebastiencs-2026-08-31-L6iOOC8w.zip');
    expect(ts).toBe(Math.floor(Date.UTC(2026, 7, 31, 12, 0, 0) / 1000));
  });

  it('reads a compact YYYYMMDD date from an older-style filename', () => {
    const ts = extractExportDateFromFilename('username_20260215.zip');
    expect(ts).toBe(Math.floor(Date.UTC(2026, 1, 15, 12, 0, 0) / 1000));
  });

  it('returns null when no plausible date is present', () => {
    expect(extractExportDateFromFilename('export.zip')).toBeNull();
    expect(extractExportDateFromFilename('archive-12345.zip')).toBeNull();
  });

  it('rejects an invalid calendar date', () => {
    expect(extractExportDateFromFilename('instagram-user-2026-13-40-abc.zip')).toBeNull();
  });

  it('rejects a date in the future', () => {
    expect(extractExportDateFromFilename('instagram-user-2099-01-01-abc.zip')).toBeNull();
  });
});

describe('parseInstagramZip — HTML format', () => {
  it('parses an HTML export correctly', async () => {
    const snapshot = await parseInstagramZip(fixture('html-export.zip'));

    expect(snapshot.followers).toHaveLength(3);
    expect(snapshot.following).toHaveLength(2);

    const alice = snapshot.followers.find((f) => f.username === 'alice');
    expect(alice).toBeDefined();
    expect(alice!.href).toBe('https://www.instagram.com/alice');
  });

  it('sets followedAt to null for all accounts in HTML exports', async () => {
    const snapshot = await parseInstagramZip(fixture('html-export.zip'));

    for (const account of [...snapshot.followers, ...snapshot.following]) {
      expect(account.followedAt).toBeNull();
    }
  });

  // Layout of a real 2026 HTML export (trimmed): each anchor is followed by
  // its follow date, and the header records when the export was generated.
  async function realLayoutHtmlZip(): Promise<ArrayBuffer> {
    const header = '<header><h1>Followers</h1><aside>Generated by me on <time datetime="2026-09-25T09:50Z">Friday, September 25, 2026 at 2:50 AM UTC</time></aside></header>';
    const entry = (href: string, text: string, date: string, h2 = '') =>
      `<div class="pam _3-95 _2ph- _a6-g uiBoxWhite noborder">${h2}<div class="_a6-p"><div><div><a target="_blank" href="${href}">${text}</a></div><div>${date}</div></div></div></div>`;
    const zip = new JSZip();
    zip.file('connections/followers_and_following/followers_1.html', `<html><body>${header}<main>${
      entry('https://www.instagram.com/alice', 'alice', 'Sep 24, 2026 9:51 pm') +
      entry('https://www.instagram.com/bob', 'bob', 'Jan 1, 2024 12:05 am') +
      entry('https://www.instagram.com/carol', 'carol', '24 sept 2026 21:51')
    }</main></body></html>`);
    zip.file('connections/followers_and_following/following.html', `<html><body>${header}<main>${
      entry('https://www.instagram.com/_u/alice', 'https://www.instagram.com/_u/alice', 'Mar 3, 2025 12:30 pm', '<h2>alice</h2>')
    }</main></body></html>`);
    return zip.generateAsync({ type: 'arraybuffer' });
  }

  it('reads follow dates from a real-layout HTML export', async () => {
    const snapshot = await parseInstagramZip(await realLayoutHtmlZip());
    const at = (list: typeof snapshot.followers, u: string) => list.find(a => a.username === u)!.followedAt;
    expect(at(snapshot.followers, 'alice')).toBe(Date.UTC(2026, 8, 24, 21, 51) / 1000);
    expect(at(snapshot.followers, 'bob')).toBe(Date.UTC(2024, 0, 1, 0, 5) / 1000);
    expect(at(snapshot.following, 'alice')).toBe(Date.UTC(2025, 2, 3, 12, 30) / 1000);
  });

  it('leaves followedAt null when an HTML date is in an unknown format', async () => {
    const snapshot = await parseInstagramZip(await realLayoutHtmlZip());
    expect(snapshot.followers.find(a => a.username === 'carol')!.followedAt).toBeNull();
  });

  it('uses the HTML header date as the export date when the filename has none', async () => {
    const snapshot = await parseInstagramZip(await realLayoutHtmlZip());
    expect(snapshot.exportedAt).toBe(Date.UTC(2026, 8, 25, 9, 50) / 1000);
  });

  it('throws MixedFormatError when followers.html and following.json are mixed', async () => {
    await expect(parseInstagramZip(fixture('mixed-format.zip'))).rejects.toThrow(MixedFormatError);
    await expect(parseInstagramZip(fixture('mixed-format.zip'))).rejects.toMatchObject({
      code: 'MIXED_FORMAT',
    });
  });
});

describe('missing-file diagnostics', () => {
  it('says which list is missing and flags a follower file it did not recognise', async () => {
    const z = new JSZip();
    // A renamed followers file (not followers_N.json or followers.json) next to a normal following.json.
    z.file('connections/followers_and_following/followers_list.json', JSON.stringify([]));
    z.file('connections/followers_and_following/following.json', JSON.stringify({ relationships_following: [] }));
    z.file('connections/followers_and_following/following_hashtags.json', JSON.stringify({}));
    const buf = await z.generateAsync({ type: 'arraybuffer' });
    const err = await parseInstagramZip(buf).catch(e => e);
    expect(err).toBeInstanceOf(MissingFilesError);
    expect(err.shape).toMatchObject({ missingList: 'followers', oddFollowerFile: true, oddFollowingFile: false });
  });
});

describe('follower file names (weekly report, Nov 2026)', () => {
  const ig = (followersName: string) => {
    const z = new JSZip();
    z.file(`connections/followers_and_following/${followersName}`, JSON.stringify([{ string_list_data: [{ value: 'a', href: 'https://www.instagram.com/a', timestamp: 1_700_000_000 }] }]));
    z.file('connections/followers_and_following/following.json', JSON.stringify({ relationships_following: [{ title: 'b', string_list_data: [{ href: 'https://www.instagram.com/b', timestamp: 1_700_000_000 }] }] }));
    return z;
  };
  const blob = async (z: JSZip) => new Blob([(await z.generateAsync({ type: 'uint8array' })).slice().buffer as ArrayBuffer]);

  it('accepts a bare followers.json in the followers_and_following folder', async () => {
    const snap = await parseInstagramZip(await blob(ig('followers.json')));
    expect(snap.followers.map((a) => a.username)).toEqual(['a']);
  });

  it('says which list is missing when only following is there', async () => {
    const z = new JSZip();
    z.file('connections/followers_and_following/following.json', JSON.stringify({ relationships_following: [] }));
    z.file('your_instagram_activity/threads/followers.json', '[]');
    const err = await parseInstagramZip(await blob(z)).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(MissingFilesError);
    expect((err as MissingFilesError).shape).toMatchObject({ missingList: 'followers', hasConnectionsFolder: true, oddFollowerFile: false });
  });
});

describe('parseExportFiles (an already unzipped export)', () => {
  const loose = (path: string, body: unknown) => ({ path, text: async () => JSON.stringify(body) });
  const followers = [{ string_list_data: [{ value: 'a', href: 'https://www.instagram.com/a', timestamp: 1_700_000_000 }] }];
  const following = { relationships_following: [{ title: 'b', string_list_data: [{ href: 'https://www.instagram.com/b', timestamp: 1_700_000_000 }] }] };

  it('parses the two files picked on their own', async () => {
    const { parseExportFiles } = await import('./parser.js');
    const r = await parseExportFiles([loose('followers_1.json', followers), loose('following.json', following)]);
    expect(r.snapshot.followers.map((x) => x.username)).toEqual(['a']);
    expect(r.snapshot.following.map((x) => x.username)).toEqual(['b']);
  });

  it('parses a dropped folder with its paths, and says what is missing when only one file is picked', async () => {
    const { parseExportFiles } = await import('./parser.js');
    const r = await parseExportFiles([loose('/instagram-x/connections/followers_and_following/followers_1.json', followers), loose('/instagram-x/connections/followers_and_following/following.json', following), loose('/instagram-x/media/posts_1.json', [])]);
    expect(r.snapshot.followers).toHaveLength(1);
    const err = await parseExportFiles([loose('followers_1.json', followers)]).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(MissingFilesError);
    expect((err as MissingFilesError).shape?.missingList).toBe('following');
  });
});
