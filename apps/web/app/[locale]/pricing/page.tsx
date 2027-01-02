import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { validateRequest } from '@/lib/auth/session';
import { isLifetimeMember, isPaidFeaturesEnabled } from '@/lib/flags';
import { getProAiAccess } from '@/lib/ai/access';
import { firstMonthCoupon } from '@/lib/firstMonth';
import { hasLocale } from 'next-intl';
import { notFound } from 'next/navigation';
import { routing, type AppLocale } from '@/i18n/routing';
import { getPathname } from '@/i18n/navigation';
import { localizedSeo } from '@/i18n/seoPolicy';
import { OG_LOCALE, ogAlternateLocales } from '@/i18n/ogLocale';
import { PricingClient } from './PricingClient';
import { getAuthState } from '@/lib/auth/getAuthState';
import '@/styles/home-base.css';
import '@/styles/home-header.css';
import '@/styles/home-page.css';
import '@/styles/pricing.css';
import { SiteHeader } from '@/components/site/SiteHeader';
import { HomeFooter } from '@/components/home/HomeFooter';
import { getHomeCopy } from '@/components/home/copy';
import { HM_FONTS } from '@/components/home/fonts';
import { getPricingFaq } from './faq';
import { getPricingContent } from './content';
import { PRO_AI_PRICE_SUMMARY, PRO_AI_PRICE_SUMMARY_ES, PRO_AI_PRICE_SUMMARY_PT } from '@/lib/pricing';
import { DEFAULT_OG_IMAGES } from '@/lib/seo/ogImage';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://whounfollowed.co';

const SEO_META: Record<AppLocale, { title: string; description: string; ogDescription: string; home: string; pricing: string }> = {
  en: {
    title: 'Pricing: Free and Pro AI',
    description: `Free to see who doesn't follow you back, no account needed. Pro AI is ${PRO_AI_PRICE_SUMMARY} and adds an AI coach that answers from your own numbers.`,
    ogDescription: `Free forever, no account needed. Pro AI is ${PRO_AI_PRICE_SUMMARY}, with an AI coach that answers from your own numbers. Cancel any time.`,
    home: 'Home',
    pricing: 'Pricing',
  },
  es: {
    title: 'Precios: gratis y Pro AI',
    description: `Gratis para ver quién no te sigue de vuelta, sin cuenta. Pro AI cuesta ${PRO_AI_PRICE_SUMMARY_ES} y suma un coach con IA que responde con tus cifras.`,
    ogDescription: `Gratis para siempre, sin necesidad de cuenta. Pro AI cuesta ${PRO_AI_PRICE_SUMMARY_ES}, con un coach con IA que responde con tus cifras. Cancela cuando quieras.`,
    home: 'Inicio',
    pricing: 'Precios',
  },
  pt: {
    title: 'Preços: grátis e Pro AI',
    description: `Grátis para ver quem não te segue de volta, sem conta. O Pro AI custa ${PRO_AI_PRICE_SUMMARY_PT} e traz um coach com IA que responde com seus números.`,
    ogDescription: `Grátis para sempre, sem necessidade de conta. O Pro AI custa ${PRO_AI_PRICE_SUMMARY_PT}, com um coach com IA que responde com seus números. Cancele quando quiser.`,
    home: 'Início',
    pricing: 'Preços',
  },
};

interface PageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ plan?: string | string[] }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const meta = SEO_META[locale];
  const canonical = getPathname({ href: '/pricing', locale });

  return {
    title: meta.title,
    description: meta.description,
    ...localizedSeo('/pricing', locale),
    openGraph: {
      images: DEFAULT_OG_IMAGES,
      type: 'website',
      title: meta.title,
      description: meta.ogDescription,
      url: `${SITE_URL}${canonical}`,
      siteName: 'WhoUnfollowed',
      locale: OG_LOCALE[locale],
      alternateLocale: ogAlternateLocales(locale),
    },
  };
}

export default async function PricingPage({ params, searchParams }: PageProps) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  // Lets locale-aware Links read the locale without request headers (static rendering).
  setRequestLocale(locale);

  // /instagram-coach quotes the monthly price, so its links open with monthly chosen.
  const monthlyFirst = (await searchParams).plan === 'monthly';
  const { user } = await validateRequest();
  const paymentsEnabled = isPaidFeaturesEnabled();
  // Only a running Pro AI subscription counts: someone on the old Pro, or an
  // early Lifetime owner, must not be told they already have Pro AI.
  const access = user ? await getProAiAccess(user.id).catch(() => null) : null;
  const isSubscriber = access?.plan === 'monthly' || access?.plan === 'yearly';
  const firstMonth = paymentsEnabled && !!(await firstMonthCoupon(user).catch(() => null));
  const auth = await getAuthState();
  const lifetimeMember = await isLifetimeMember();
  const meta = SEO_META[locale];
  const faq = getPricingFaq(locale);
  const content = getPricingContent(locale);
  const canonicalPath = getPathname({ href: '/pricing', locale });

  // FAQPage markup is generated from the same faq array the page renders, so
  // the structured data can never drift from the visible on-page text.
  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map(({ q, a }) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: meta.home, item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: meta.pricing, item: `${SITE_URL}${canonicalPath}` },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <div className={`hm hm-page pr-page ${HM_FONTS}`} id="hm">
      <SiteHeader />
      <PricingClient
        userEmail={user?.email ?? null}
        paymentsEnabled={paymentsEnabled}
        isSubscriber={isSubscriber}
        firstMonth={firstMonth}
        monthlyFirst={monthlyFirst}
        isLegacyPro={auth.isLegacyPro}
        isLifetimeMember={lifetimeMember}
        content={content}
        faq={faq}
        locale={locale}
      />
      <HomeFooter c={getHomeCopy(locale).footer} />
      </div>
    </>
  );
}
