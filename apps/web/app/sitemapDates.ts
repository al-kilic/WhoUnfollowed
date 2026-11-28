import { getPrivacyContent } from '@/app/[locale]/privacy/content';
import { getTermsContent } from '@/app/[locale]/terms/content';
import { getCookiesContent } from '@/app/[locale]/cookies/content';
import { getRefundContent } from '@/app/[locale]/refund/content';
import { getAccessibilityContent } from '@/app/[locale]/accessibility/content';
import { CHANGELOG_ENTRIES } from '@/app/[locale]/changelog/entries';

// Sitemap lastmod for pages that show their own "Last updated" date. Read
// from the English text the page prints, so the sitemap can never claim a
// different date than the visitor sees. Pages without a visible date get no
// lastmod: a made-up one would be worse than none (Bing asks for accurate
// values).

/** "November 24, 2026" or "... · Last updated: November 24, 2026" to a Date. */
export function parseShownDate(text: string): Date | undefined {
  const m = /(?:Last updated:\s*)?([A-Z][a-z]+ \d{1,2}, \d{4})\s*$/.exec(text.trim());
  if (!m) return undefined;
  const d = new Date(`${m[1]} 12:00 UTC`);
  return Number.isNaN(d.getTime()) ? undefined : d;
}

const SOURCES: Record<string, () => string | undefined> = {
  '/privacy': () => getPrivacyContent('en').dates,
  '/terms': () => getTermsContent('en').lastUpdated,
  '/cookies': () => getCookiesContent('en').lastUpdated,
  '/refund': () => getRefundContent('en').lastUpdated,
  '/accessibility': () => getAccessibilityContent('en').lastUpdated,
  '/changelog': () => CHANGELOG_ENTRIES[0]?.date,
};

export function shownLastModified(path: string): Date | undefined {
  const text = SOURCES[path]?.();
  return text ? parseShownDate(text) : undefined;
}
