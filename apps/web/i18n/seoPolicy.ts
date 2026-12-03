import type { Metadata } from 'next';
import { getPathname } from '@/i18n/navigation';
import { routing, type AppLocale } from '@/i18n/routing';

// Which pages search engines should index, per language.
//
// A young domain gets a small crawl and index budget, so we only offer Google
// the pages worth ranking. Spanish and Portuguese pages stay live for visitors
// (language switcher), but only the few below are indexable in those
// languages; the rest carry noindex and drop out of the sitemap and hreflang.
export const TRANSLATED_INDEXED_PATHS: readonly string[] = ['/', '/instagram', '/how-to-export'];

// Pages that never need to rank in any language (legal, support, release notes).
export const NOINDEX_PATHS: readonly string[] = [
  '/terms',
  '/cookies',
  '/refund',
  '/accessibility',
  '/contact',
  '/changelog',
];

// Dated weekly briefs (/instagram-updates/2026-11-30): thin and time-bound.
// The /instagram-updates index stays indexable in English.
const DATED_BRIEF = /^\/instagram-updates\/\d{4}-\d{2}-\d{2}$/;

export function isIndexable(href: string, locale: AppLocale): boolean {
  if (NOINDEX_PATHS.includes(href) || DATED_BRIEF.test(href)) return false;
  return locale === routing.defaultLocale || TRANSLATED_INDEXED_PATHS.includes(href);
}

// Locales whose version of `href` is indexable: the hreflang set.
export function indexableLocales(href: string): AppLocale[] {
  return routing.locales.filter((l) => isIndexable(href, l));
}

// canonical + hreflang (only between indexable versions) + noindex when needed.
export function localizedSeo(href: string, locale: AppLocale): Pick<Metadata, 'alternates' | 'robots'> {
  const canonical = getPathname({ href, locale });
  const hreflangLocales = indexableLocales(href);
  const languages =
    hreflangLocales.length > 1 && hreflangLocales.includes(locale)
      ? {
          ...Object.fromEntries(hreflangLocales.map((l) => [l, getPathname({ href, locale: l })])),
          'x-default': getPathname({ href, locale: routing.defaultLocale }),
        }
      : undefined;
  return {
    alternates: languages ? { canonical, languages } : { canonical },
    ...(isIndexable(href, locale) ? {} : { robots: { index: false, follow: true } }),
  };
}
