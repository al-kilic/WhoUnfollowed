import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { hasLocale } from 'next-intl';
import { notFound } from 'next/navigation';
import { routing, type AppLocale } from '@/i18n/routing';
import { OG_LOCALE, ogAlternateLocales } from '@/i18n/ogLocale';
import { getPathname } from '@/i18n/navigation';
import { WhatIsContent } from './WhatIsContent';
import { getWhatIsContent } from './content';
import { SitePage } from '@/components/landing/SitePage';
import { DEFAULT_OG_IMAGES, DEFAULT_TWITTER_IMAGES } from '@/lib/seo/ogImage';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://whounfollowed.co';

const SEO_META: Record<AppLocale, { title: string; description: string; twitterTitle: string; twitterDescription: string }> = {
  en: {
    title: 'What Is WhoUnfollowed? See Who Unfollowed You Without a Password',
    description: "Open-source tool that reads your Instagram or Threads data export in your browser and shows who doesn't follow you back. No password, no server.",
    twitterTitle: 'What Is WhoUnfollowed?',
    twitterDescription: "See who doesn't follow you back on Instagram or Threads without giving anyone your password.",
  },
  es: {
    title: '¿Qué es WhoUnfollowed? Ve quién te dejó de seguir sin contraseña',
    description: 'Herramienta de código abierto que lee tu export de Instagram o Threads en tu navegador y muestra quién no te sigue de vuelta. Sin contraseña, sin servidor.',
    twitterTitle: '¿Qué es WhoUnfollowed?',
    twitterDescription: 'Ve quién no te sigue de vuelta en Instagram o Threads sin darle tu contraseña a nadie.',
  },
  pt: {
    title: 'O Que É o WhoUnfollowed? Veja Quem Deixou de te Seguir Sem Senha',
    description: 'Ferramenta de código aberto que lê seu export do Instagram ou do Threads no navegador e mostra quem não te segue de volta. Sem senha, sem servidor.',
    twitterTitle: 'O Que É o WhoUnfollowed?',
    twitterDescription: 'Veja quem não te segue de volta no Instagram ou no Threads sem dar sua senha a ninguém.',
  },
};

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const meta = SEO_META[locale];
  const canonical = getPathname({ href: '/what-is-whounfollowed', locale });
  const languages = Object.fromEntries(
    routing.locales.map((l) => [l, getPathname({ href: '/what-is-whounfollowed', locale: l })]),
  );

  return {
    // The title already names the brand, so skip the " | WhoUnfollowed" template.
    title: { absolute: meta.title },
    description: meta.description,
    alternates: { canonical, languages: { ...languages, 'x-default': languages.en } },
    openGraph: {
      images: DEFAULT_OG_IMAGES,
      type: 'website',
      title: meta.title,
      description: meta.description,
      url: `${SITE_URL}${canonical}`,
      siteName: 'WhoUnfollowed',
      locale: OG_LOCALE[locale],
      alternateLocale: ogAlternateLocales(locale),
    },
    twitter: {
      images: DEFAULT_TWITTER_IMAGES,
      card: 'summary_large_image',
      title: meta.twitterTitle,
      description: meta.twitterDescription,
    },
  };
}

export default async function WhatIsWhoUnfollowedPage({ params }: PageProps) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  // Lets locale-aware Links read the locale without request headers (static rendering).
  setRequestLocale(locale);
  const content = getWhatIsContent(locale);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: content.faqItems.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <SitePage><WhatIsContent content={content} /></SitePage>
    </>
  );
}
