import { routing, type AppLocale } from '@/i18n/routing';
import { localizedPathname } from '@/i18n/localizedPathname';

// Where Stripe's "back" link (cancel_url) sends a buyer who backs out.
// Before Dec 2026 it was always /pricing, so a phone user who opened checkout
// from Studio or their results lost their place.
//
// Only Studio pages and /pricing are allowed, as plain site paths: the value
// comes from the browser, and an open redirect here would put our name on a
// link to anywhere. /results is never a target, because the parsed export only
// lives in memory and a fresh load of /results sends the visitor home; their
// saved export is in Studio instead.
const SAFE_PATH = new RegExp(`^/(?:(?:${routing.locales.join('|')})/)?(?:app(?:/[a-z0-9-]+){0,2}|pricing)$`);

export function checkoutCancelPath(returnTo: unknown, locale: AppLocale): string {
  if (typeof returnTo === 'string' && returnTo.length <= 80 && SAFE_PATH.test(returnTo)) return returnTo;
  return localizedPathname('/pricing', locale);
}

// Browser side: the path to send as returnTo for the current page.
export function currentReturnTo(pathname: string, locale: AppLocale): string | undefined {
  if (pathname === localizedPathname('/results', locale)) return localizedPathname('/app', locale);
  return SAFE_PATH.test(pathname) ? pathname : undefined;
}
