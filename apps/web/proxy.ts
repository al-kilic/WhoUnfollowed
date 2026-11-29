import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import createIntlMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';
import { BETA_COOKIE, ROBOTS_DISALLOW_ALL, STAGING_MARK_COOKIE, betaCode, isBetaOpenPath, isValidBetaCookie, safeNext } from './lib/betaGate';

const intlMiddleware = createIntlMiddleware(routing);

// No route needs a session here any more. The ones that did (/coach and
// /history) only redirect into Studio now, which handles signed-out visitors
// itself; /account and /settings do the same. Real checks run server-side.
function legacyMiddleware(request: NextRequest) {
  const res = intlMiddleware(request);
  const lang = contentLanguage(request.nextUrl.pathname);
  if (lang) res.headers.set('Content-Language', lang);
  return res;
}

// The root layout always renders <html lang="en"> (it must not read the
// request), and es/pt pages fix it with a script. Crawlers that read the raw
// HTML (Bing's first pass, most AI crawlers) never run it, so es/pt pages
// also say their language in the Content-Language header.
export function contentLanguage(path: string): 'es' | 'pt' | null {
  const m = /^\/(es|pt)(?:\/|$)/.exec(path);
  return m ? (m[1] as 'es' | 'pt') : null;
}

// The routes this middleware handled before the staging gate existed (the
// literal matcher list below, minus the catch-all). With the gate off, any
// other path passes straight through, exactly as when it wasn't matched.
const LEGACY_PREFIXES = [
  '/history', '/account', '/settings', '/coach', '/dashboard', '/app', '/pricing', '/about', '/contact',
  '/what-is-whounfollowed', '/how-to-export', '/instagram', '/instagram-coach', '/instagram-updates', '/threads', '/tiktok', '/accessibility', '/compare',
  '/privacy', '/terms', '/cookies', '/refund', '/changelog', '/login', '/signup', '/results', '/forgot-password',
  '/reset-password', '/verify-email', '/welcome', '/diff', '/unsubscribe', '/en', '/es', '/pt',
];
export function matchesLegacy(path: string): boolean {
  if (path === '/') return true;
  return LEGACY_PREFIXES.some((p) => path === p || path.startsWith(`${p}/`));
}

function withStagingHeaders(res: NextResponse): NextResponse {
  res.headers.set('X-Robots-Tag', 'noindex, nofollow');
  res.cookies.set(STAGING_MARK_COOKIE, '1', { path: '/', sameSite: 'lax', maxAge: 60 * 60 * 24 * 30 });
  return res;
}

export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const code = betaCode();
  // Gate off (production): unchanged behaviour.
  if (!code) return matchesLegacy(path) ? legacyMiddleware(request) : NextResponse.next();

  if (path === '/robots.txt') {
    return withStagingHeaders(new NextResponse(ROBOTS_DISALLOW_ALL, { headers: { 'Content-Type': 'text/plain' } }));
  }
  const open = isBetaOpenPath(path);
  if (!open && !(await isValidBetaCookie(request.cookies.get(BETA_COOKIE)?.value, code))) {
    if (path.startsWith('/api/')) {
      return withStagingHeaders(NextResponse.json({ error: 'beta_access_required' }, { status: 401 }));
    }
    const url = new URL('/beta-access', request.url);
    url.searchParams.set('next', safeNext(path + request.nextUrl.search));
    return withStagingHeaders(NextResponse.redirect(url));
  }
  const res = matchesLegacy(path) ? legacyMiddleware(request) : NextResponse.next();
  return withStagingHeaders(res);
}

export const config = {
  matcher: [
    // Old routes that now redirect into Studio (still need locale negotiation).
    '/history/:path*',
    '/account/:path*',
    '/settings/:path*',
    '/coach/:path*',
    // Routes migrated under app/[locale] that need locale negotiation. Next.js
    // requires this array to be literal (no .map() from a shared list), so
    // this must be kept in sync by hand with i18n/localizedPaths.ts — every
    // entry there needs a matching one here, or its unprefixed English URL
    // 404s (the intl rewrite never runs, so the page under app/[locale]
    // never resolves).
    '/',
    '/dashboard/:path*',
    '/app/:path*',
    '/pricing/:path*',
    '/about/:path*',
    '/contact/:path*',
    '/what-is-whounfollowed/:path*',
    '/how-to-export/:path*',
    '/instagram/:path*',
    '/instagram-coach/:path*',
    '/instagram-updates/:path*',
    '/threads/:path*',
    '/tiktok/:path*',
    '/accessibility/:path*',
    '/compare/:path*',
    '/privacy/:path*',
    '/terms/:path*',
    '/cookies/:path*',
    '/refund/:path*',
    '/changelog/:path*',
    '/login/:path*',
    '/signup/:path*',
    '/results/:path*',
    '/forgot-password/:path*',
    '/reset-password/:path*',
    '/verify-email/:path*',
    '/welcome/:path*',
    '/diff/:path*',
    '/unsubscribe/:path*',
    // /en too: next-intl redirects /en/... to the unprefixed English URL and
    // sets the language cookie back to English (without it, a visit to /pt
    // kept the app in Portuguese and /en/... served duplicate pages).
    '/(en|es|pt)/:path*',
    // Everything else, for the staging gate (lib/betaGate.ts). With the gate
    // off these pass straight through (see matchesLegacy).
    '/((?!_next/static|_next/image).*)',
  ],
};
