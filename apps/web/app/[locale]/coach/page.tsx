import { permanentRedirect, notFound } from 'next/navigation';
import { hasLocale } from 'next-intl';
import { getPathname } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';

// The old coach page. The coach lives in Studio > Ask coach now. Old links, bookmarks and emails land there.
export default async function CoachPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  permanentRedirect(getPathname({ href: '/app/ask', locale }));
}
