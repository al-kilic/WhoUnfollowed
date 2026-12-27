import { describe, expect, it } from 'vitest';
import JSZip from 'jszip';
import { parseExportZip } from './parser.js';

const e = (u: string) => ({ title: u, media_list_data: [], string_list_data: [{ href: `https://www.instagram.com/${u}`, value: u, timestamp: 1700000000 }] });
const dir = 'connections/followers_and_following';
const zipOf = async (files: Record<string, string>) => {
  const z = new JSZip();
  for (const [n, d] of Object.entries(files)) z.file(n, d);
  return z.generateAsync({ type: 'arraybuffer', compression: 'DEFLATE' });
};

describe('parser robustness', () => {
  it('reads 300k followers', async () => {
    const all = Array.from({ length: 300_000 }, (_, i) => e(`u${i}`));
    const r = await parseExportZip(await zipOf({ [`${dir}/followers_1.json`]: JSON.stringify(all), [`${dir}/following.json`]: JSON.stringify({ relationships_following: all.slice(0, 5) }) }));
    expect(r.snapshot.followers.length).toBe(300_000);
  }, 120_000);
  it('ignores Mac shadow files and reads the wrapped unfollowed list', async () => {
    const r = await parseExportZip(await zipOf({
      [`${dir}/followers_1.json`]: JSON.stringify([e('a')]), [`${dir}/following.json`]: JSON.stringify({ relationships_following: [e('b')] }),
      [`__MACOSX/${dir}/._followers_1.json`]: '\u0000\u0005garbage', [`__MACOSX/${dir}/._following.json`]: 'junk',
      [`${dir}/recently_unfollowed_profiles.json`]: JSON.stringify({ relationships_unfollowed_users: [e('c')] }),
    }));
    expect([r.snapshot.followers.length, r.snapshot.following.length, r.snapshot.recentlyUnfollowed?.[0]?.username]).toEqual([1, 1, 'c']);
  });
  it('does not backtrack on an unclosed href, and still reads html links', async () => {
    const link = (u: string) => `<a target="_blank" href="https://www.instagram.com/${u}">${u}</a>`;
    const t = Date.now();
    const r = await parseExportZip(await zipOf({
      [`${dir}/followers_1.html`]: `${link('a')}${link('_u/b')}${link('c/?x=1')}<a href="https://www.instagram.com/${'a'.repeat(200_000)}`,
      [`${dir}/following.html`]: link('d'),
    }));
    expect(r.snapshot.followers.map((f) => f.username)).toEqual(['a', 'b', 'c']);
    expect(Date.now() - t).toBeLessThan(3000);
  });
});

describe('encrypted entries', () => {
  it('fail loudly in a TikTok text export instead of reading as empty', async () => {
    const zip = new JSZip();
    zip.file('TikTok/Follower.txt', 'x');
    zip.file('TikTok/Following.txt', 'x');
    const bytes = new Uint8Array(await zip.generateAsync({ type: 'uint8array' }));
    // Set the "encrypted" flag bit on every central directory record.
    for (let i = 0; i + 10 < bytes.length; i++) {
      if (bytes[i] === 0x50 && bytes[i + 1] === 0x4b && bytes[i + 2] === 1 && bytes[i + 3] === 2) bytes[i + 8]! |= 1;
    }
    await expect(parseExportZip(bytes.buffer as ArrayBuffer)).rejects.toMatchObject({ code: 'INVALID_ZIP' });
  });
});
