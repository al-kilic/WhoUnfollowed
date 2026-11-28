import { test } from 'node:test';
import assert from 'node:assert/strict';
import { changedUrls } from './changed-urls.mjs';

const map = (entries) => `<urlset>${entries.map(([l, m]) => `<url><loc>${l}</loc>${m ? `<lastmod>${m}</lastmod>` : ''}</url>`).join('')}</urlset>`;

test('first run records a baseline and sends nothing', () => {
  assert.deepEqual(changedUrls('', map([['https://x/a', '2026-01-01']])), []);
});

test('sends new, updated and removed URLs only', () => {
  const before = map([['https://x/same', '2026-01-01'], ['https://x/edited', '2026-01-01'], ['https://x/gone', ''], ['https://x/nodate', '']]);
  const after = map([['https://x/same', '2026-01-01'], ['https://x/edited', '2026-02-01'], ['https://x/new', ''], ['https://x/nodate', '']]);
  assert.deepEqual(changedUrls(before, after), ['https://x/edited', 'https://x/new', 'https://x/gone']);
});

test('an empty current sitemap (fetch failed) sends nothing', () => {
  assert.deepEqual(changedUrls(map([['https://x/a', '']]), '<html>error</html>'), []);
});
