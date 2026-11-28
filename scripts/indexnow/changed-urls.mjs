#!/usr/bin/env node
// Which sitemap URLs to send to IndexNow after a deploy.
//   node scripts/indexnow/changed-urls.mjs <previous-sitemap.xml> <current-sitemap.xml>
// Prints a JSON array: URLs that are new, whose <lastmod> changed, or that
// left the sitemap (deleted or redirected, so Bing re-crawls and drops them).
// Bing asks for exactly this: notify adds, updates and removals, not the
// whole site on every deploy. With no previous sitemap it prints [] (the
// first run only records a baseline).
import { existsSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

/** Map of <loc> to <lastmod> ('' when the entry has none). */
export function parseSitemap(xml) {
  const out = new Map();
  for (const m of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const loc = /<loc>([^<]+)<\/loc>/.exec(m[1])?.[1]?.trim();
    if (!loc) continue;
    out.set(loc, /<lastmod>([^<]+)<\/lastmod>/.exec(m[1])?.[1]?.trim() ?? '');
  }
  return out;
}

export function changedUrls(previousXml, currentXml) {
  if (!previousXml) return [];
  const before = parseSitemap(previousXml);
  const now = parseSitemap(currentXml);
  if (!now.size) return [];
  const changed = [];
  for (const [loc, lastmod] of now) {
    if (!before.has(loc) || before.get(loc) !== lastmod) changed.push(loc);
  }
  for (const loc of before.keys()) if (!now.has(loc)) changed.push(loc);
  return changed;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const [prevPath, curPath] = process.argv.slice(2);
  if (!curPath) { console.error('usage: changed-urls.mjs <previous.xml> <current.xml>'); process.exit(2); }
  const prev = prevPath && existsSync(prevPath) ? readFileSync(prevPath, 'utf8') : '';
  process.stdout.write(JSON.stringify(changedUrls(prev, readFileSync(curPath, 'utf8'))));
}
