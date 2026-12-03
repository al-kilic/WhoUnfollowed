import { hasLocale } from 'next-intl';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';
import { redirect } from '@/i18n/navigation';
import { getAuthState } from '@/lib/auth/getAuthState';
import { Onboarding } from '@/components/studio/onboarding/Onboarding';

// Studio setup: shown after signing up or buying Pro AI, and from the menu's
// "Finish setup" link until it is done. Members who finished go to Today.
export const dynamic = 'force-dynamic';

interface PageProps { params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }

export default async function WelcomePage({ params, searchParams }: PageProps) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const auth = await getAuthState();
  if (!auth.userId) redirect({ href: '/signup', locale });
  const sp = await searchParams;
  if (!auth.needsSetup) {
    redirect({ href: sp.welcome === '1' ? { pathname: '/app/today', query: { welcome: '1' } } : '/app/today', locale });
  }
  return <Onboarding />;
}
