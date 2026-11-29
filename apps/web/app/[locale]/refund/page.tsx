import { setRequestLocale } from 'next-intl/server';
import type { Metadata } from 'next';
import { hasLocale } from 'next-intl';
import { notFound } from 'next/navigation';
import { LegalDoc, MailLink } from '@/components/site/LegalDoc';
import { routing, type AppLocale } from '@/i18n/routing';
import { getPathname } from '@/i18n/navigation';
import { OG_LOCALE, ogAlternateLocales } from '@/i18n/ogLocale';
import { getRefundContent } from './content';
import { DEFAULT_OG_IMAGES } from '@/lib/seo/ogImage';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://whounfollowed.co';

const SEO_META: Record<AppLocale, { title: string; description: string }> = {
  en: { title: 'Refund and Cancellation Policy', description: 'Refunds for Pro AI, Refills and Lifetime, how to cancel at any time, and your legal right to cancel. Try the free tool before you pay.' },
  es: { title: 'Política de reembolsos y cancelación', description: 'Reembolsos de Pro AI, Recargas y Lifetime, cómo cancelar cuando quieras y tu derecho legal a cancelar. Prueba la herramienta gratis antes de pagar.' },
  pt: { title: 'Política de reembolso e cancelamento', description: 'Reembolsos do Pro AI, Recargas e Lifetime, como cancelar quando quiser e seu direito legal de cancelar. Teste a ferramenta grátis antes de pagar.' },
};

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const meta = SEO_META[locale];
  const canonical = getPathname({ href: '/refund', locale });
  const languages = Object.fromEntries(
    routing.locales.map((l) => [l, getPathname({ href: '/refund', locale: l })]),
  );

  return {
    title: meta.title,
    description: meta.description,
    alternates: { canonical, languages: { ...languages, 'x-default': languages.en } },
    openGraph: {
      images: DEFAULT_OG_IMAGES,
      title: meta.title,
      description: meta.description,
      url: `${SITE_URL}${canonical}`,
      locale: OG_LOCALE[locale],
      alternateLocale: ogAlternateLocales(locale),
    },
  };
}

export default async function RefundPage({ params }: PageProps) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  // Lets locale-aware Links read the locale without request headers (static rendering).
  setRequestLocale(locale);
  const c = getRefundContent(locale);

  return (
    <LegalDoc locale={locale} eyebrow={c.eyebrow} title={c.headline} dates={c.lastUpdated} backLabel={c.backToHome} sections={[
      { title: c.s1Title, body: <p>{c.s1Body}</p> },
      { title: c.s2Title, body: <p>{c.s2Body}</p> },
      { title: c.s3Title, body: <p>{c.s3Body}</p> },
      { title: c.s4Title, body: <p>{c.s4Body}</p> },
      { title: c.s5Title, body: <p>{c.s5Pre} <MailLink /> {c.s5Post}</p> },
    ]} />
  );
}
