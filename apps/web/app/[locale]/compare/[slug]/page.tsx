import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { hasLocale } from 'next-intl';
import { getComparison, COMPARISONS, resolveComparison } from '@/app/compare/comparisons';
import { routing, type AppLocale } from '@/i18n/routing';
import { OG_LOCALE, ogAlternateLocales } from '@/i18n/ogLocale';
import { getPathname } from '@/i18n/navigation';
import { compareFaq } from './faq';
import { CompareDetailContent } from './CompareDetailContent';
import { getCompareDetailUiContent } from './detailContent';
import { SitePage } from '@/components/landing/SitePage';
import { DEFAULT_OG_IMAGES, DEFAULT_TWITTER_IMAGES } from '@/lib/seo/ogImage';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://whounfollowed.co';

const HOME_LABEL: Record<AppLocale, string> = { en: 'Home', es: 'Inicio', pt: 'Início' };
const COMPARE_LABEL: Record<AppLocale, string> = { en: 'Compare', es: 'Comparar', pt: 'Comparar' };

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => COMPARISONS.map((c) => ({ locale, slug: c.slug })));
}

interface PageProps {
  params: Promise<{ locale: string; slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const c = getComparison(slug);
  if (!c) return { title: 'Comparison not found' };
  const resolved = resolveComparison(c, locale);

  const canonical = getPathname({ href: `/compare/${slug}`, locale });
  const languages = Object.fromEntries(
    routing.locales.map((l) => [l, getPathname({ href: `/compare/${slug}`, locale: l })]),
  );

  return {
    // The title already names the brand, so skip the " | WhoUnfollowed" template.
    title: { absolute: resolved.metaTitle },
    description: resolved.metaDescription,
    alternates: { canonical, languages: { ...languages, 'x-default': languages.en } },
    openGraph: {
      images: DEFAULT_OG_IMAGES,
      type: 'article',
      title: resolved.metaTitle,
      description: resolved.metaDescription,
      url: `${SITE_URL}${canonical}`,
      siteName: 'WhoUnfollowed',
      locale: OG_LOCALE[locale],
      alternateLocale: ogAlternateLocales(locale),
    },
    twitter: {
      images: DEFAULT_TWITTER_IMAGES,
      card: 'summary_large_image',
      title: resolved.metaTitle,
      description: resolved.metaDescription,
    },
  };
}

export default async function ComparePage({ params }: PageProps) {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  // Lets locale-aware Links read the locale without request headers (static rendering).
  setRequestLocale(locale);
  const c = getComparison(slug);
  if (!c) notFound();

  const resolved = resolveComparison(c, locale);
  const others = COMPARISONS.filter((x) => x.slug !== c.slug).map((x) => resolveComparison(x, locale));
  const ui = getCompareDetailUiContent(locale);

  const canonical = getPathname({ href: `/compare/${slug}`, locale });
  const compareIndexPath = getPathname({ href: '/compare', locale });
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: HOME_LABEL[locale], item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: COMPARE_LABEL[locale], item: `${SITE_URL}${compareIndexPath}` },
      { '@type': 'ListItem', position: 3, name: resolved.title, item: `${SITE_URL}${canonical}` },
    ],
  };

  // Mirrors the visible feature-comparison table exactly, row for row, so the
  // structured data can never claim something the page itself doesn't show.
  const comparisonJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: resolved.title,
    description: resolved.verdict,
    itemListElement: resolved.rows.map((row, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: row.feature,
      description: `WhoUnfollowed: ${row.us ? 'Yes' : 'No'}. ${resolved.competitorName}: ${row.them ? 'Yes' : 'No'}.`,
    })),
  };

  // The password row (present on every comparison) drives the FAQ answers.
  const needsPassword = c.rows.find((r) => r.feature.en === 'Requires Instagram password')?.them ?? false;
  const faq = compareFaq(resolved.competitorName, needsPassword, locale);
  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(comparisonJsonLd) }} />
      <SitePage><CompareDetailContent c={resolved} others={others} ui={ui} faq={faq} updatedLabel={ui.updated.replace('{date}', new Date(`${c.updated}T12:00:00Z`).toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }))} /></SitePage>
    </>
  );
}
