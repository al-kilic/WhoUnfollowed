'use client';

import { track, Events, trackFunnel } from '@/lib/analytics';
import type { AppLocale } from '@/i18n/routing';
import { openBillingPortal } from '@/lib/billingPortalClient';
import { currentReturnTo } from '@/lib/checkoutReturn';

// pro_ai_*: the Pro AI subscription. The old one-time unlock is no longer sold
// (the server refuses it).
export type CheckoutPlan = 'pro_ai_yearly' | 'pro_ai_monthly' | 'topup' | 'lifetime';
export type CheckoutPlacement = 'results' | 'pricing' | 'reveal' | 'diff' | 'home' | 'studio';

// Starts a Stripe Checkout from any page (pricing, results offer card, the
// unfollower reveal) and sends the browser there. Returns false if checkout
// couldn't start, so the caller can show its own error.
export async function startCheckout(opts: {
  plan: CheckoutPlan;
  placement: CheckoutPlacement;
  locale: AppLocale;
  marketingOptIn?: boolean;
}): Promise<boolean> {
  trackFunnel('Upgrade CTA Clicked', { placement: opts.placement });
  const billing = opts.plan === 'topup' ? 'topup' : opts.plan === 'lifetime' ? 'lifetime' : opts.plan.replace(/_/g, '-');
  track(Events.checkoutStart, { billing, placement: opts.placement });

  let acquisitionSource: string | undefined;
  try { acquisitionSource = sessionStorage.getItem('wu:acq_source') ?? undefined; } catch {}
  // Stripe's back link returns here (Studio) instead of /pricing; checked again on the server.
  const returnTo = currentReturnTo(window.location.pathname, opts.locale);

  const body = opts.plan === 'topup'
    ? { plan: 'topup', locale: opts.locale }
    : opts.plan === 'lifetime'
    ? { plan: 'lifetime', marketingOptIn: opts.marketingOptIn === true, acquisitionSource, returnTo, locale: opts.locale }
    : { plan: 'pro_ai', billing: opts.plan === 'pro_ai_yearly' ? 'yearly' : 'monthly', acquisitionSource, returnTo, locale: opts.locale };

  try {
    const res = await fetch('/api/stripe/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = (await res.json()) as { url?: string; error?: string };
    // Already on Pro AI: open their billing page instead of a second plan
    // (signed out with a known email: sign in first to manage it).
    if (res.status === 409 && data.error === 'already_subscribed') {
      if (await openBillingPortal(opts.locale)) return true;
      window.location.href = opts.locale === 'en' ? '/login' : `/${opts.locale}/login`;
      return true;
    }
    if (!data.url) {
      track(Events.checkoutFailed, { billing, placement: opts.placement, why: res.status >= 500 ? 'http_5xx' : res.status >= 400 ? 'http_4xx' : 'no_url' });
      return false;
    }
    window.location.href = data.url;
    return true;
  } catch {
    track(Events.checkoutFailed, { billing, placement: opts.placement, why: 'network' });
    return false;
  }
}
