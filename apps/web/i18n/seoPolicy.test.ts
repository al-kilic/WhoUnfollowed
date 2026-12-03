import { describe, expect, it, vi } from 'vitest';

// getPathname with localePrefix 'as-needed': English unprefixed, others prefixed.
vi.mock('@/i18n/navigation', () => ({
  getPathname: ({ href, locale }: { href: string; locale: string }) =>
    locale === 'en' ? href : `/${locale}${href === '/' ? '' : href}`,
}));

const { isIndexable, indexableLocales, localizedSeo } = await import('./seoPolicy');

describe('seoPolicy', () => {
  it('indexes English marketing pages and only the chosen translations', () => {
    expect(indexableLocales('/')).toEqual(['en', 'es', 'pt']);
    expect(indexableLocales('/how-to-export')).toEqual(['en', 'es', 'pt']);
    expect(indexableLocales('/pricing')).toEqual(['en']);
    expect(indexableLocales('/compare/whounfollowed-vs-fans')).toEqual(['en']);
  });

  it('noindexes legal pages and dated briefs in every language', () => {
    expect(indexableLocales('/terms')).toEqual([]);
    expect(indexableLocales('/instagram-updates/2026-11-30')).toEqual([]);
    expect(isIndexable('/instagram-updates', 'en')).toBe(true);
    expect(isIndexable('/instagram-updates', 'es')).toBe(false);
  });

  it('keeps hreflang only between indexable versions', () => {
    expect(localizedSeo('/', 'es')).toEqual({
      alternates: { canonical: '/es', languages: { en: '/', es: '/es', pt: '/pt', 'x-default': '/' } },
    });
    expect(localizedSeo('/pricing', 'en')).toEqual({ alternates: { canonical: '/pricing' } });
    expect(localizedSeo('/pricing', 'pt')).toEqual({
      alternates: { canonical: '/pt/pricing' },
      robots: { index: false, follow: true },
    });
  });
});
