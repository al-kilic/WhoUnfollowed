// Single source of truth for the DISPLAY price of a Pro unlock, so a price
// change only needs editing here instead of hunting down every hardcoded
// "$1.99"/"$9.99" string across the site. Client-safe (no 'server-only'),
// unlike lib/stripe.ts. This must still be kept in sync BY HAND with whatever
// the STRIPE_PRICE_UNLOCK_* env vars actually charge in Stripe's dashboard;
// nothing enforces that automatically.
import type { UnlockDuration } from './stripe';

// Launch prices end when Dec 31 ends. From this moment on, lib/stripe.ts
// switches checkout to the STRIPE_PRICE_UNLOCK_*_STANDARD price IDs, and the
// display prices below switch with it. Client components pick the change up
// on their own; statically rendered pages (homepage, llms.txt) only after the
// next deploy, so deploy once on or after Jan 1.
export const PRICE_INCREASE_AT = new Date('2027-01-01T00:00:00Z');

export const LAUNCH_UNLOCK_PRICE_USD: Record<UnlockDuration, number> = {
  monthly: 1.99,
  yearly: 9.99,
};

export const STANDARD_UNLOCK_PRICE_USD: Record<UnlockDuration, number> = {
  monthly: 2.99,
  yearly: 14.99,
};

export function isLaunchPricing(now: Date = new Date()): boolean {
  return now.getTime() < PRICE_INCREASE_AT.getTime();
}

export function unlockPricesAt(now: Date = new Date()): Record<UnlockDuration, number> {
  return isLaunchPricing(now) ? LAUNCH_UNLOCK_PRICE_USD : STANDARD_UNLOCK_PRICE_USD;
}

// The prices in effect when this module loaded.
export const UNLOCK_PRICE_USD: Record<UnlockDuration, number> = unlockPricesAt();

export const UNLOCK_DAYS_LABEL: Record<UnlockDuration, string> = {
  monthly: '30 days',
  yearly: '365 days',
};

// "$1.99 for 30 days, $9.99 for 365 days" — the sentence used in copy
// wherever both durations are mentioned together.
export const UNLOCK_PRICE_SUMMARY =
  `$${UNLOCK_PRICE_USD.monthly} for ${UNLOCK_DAYS_LABEL.monthly}, $${UNLOCK_PRICE_USD.yearly} for ${UNLOCK_DAYS_LABEL.yearly}`;

// Yearly price spread over 12 months, for "about $0.83 a month" copy.
export function perMonth(yearlyPrice: number): string {
  return (Math.floor((yearlyPrice / 12) * 100) / 100).toFixed(2);
}

// ─── Pro AI (subscription, 2026-11) ─────────────────────────────────────────
// Display prices. One price with no end date (founder, 2027-01-02): the planned
// Jan 1 rise to $14.99 / $99 ran for about a day and was taken back. Yearly
// went from $69 to $59 the same day. Stripe charges what
// STRIPE_PRICE_PRO_AI_MONTHLY and STRIPE_PRICE_PRO_AI_YEARLY_59 point at; keep
// these in sync BY HAND.
export type ProAiInterval = 'monthly' | 'yearly';

export const PRO_AI_PRICE_USD: Record<ProAiInterval, number> = { monthly: 9.99, yearly: 59 };

// First month of Pro AI for people who already had an account (founder,
// 2027-01-02; lib/firstMonth.ts decides who). Stripe takes $5 off once with
// STRIPE_COUPON_FIRST_MONTH; keep the two in sync BY HAND.
export const FIRST_MONTH_PRICE_USD = 4.99;

// What a year costs less than twelve months, in whole percent.
export const PRO_AI_YEARLY_SAVE_PCT = Math.round((1 - PRO_AI_PRICE_USD.yearly / (PRO_AI_PRICE_USD.monthly * 12)) * 100);

// "$9.99 a month or $59 a year": for metadata, structured data and llms.txt.
export const PRO_AI_PRICE_SUMMARY = `$${PRO_AI_PRICE_USD.monthly} a month or $${PRO_AI_PRICE_USD.yearly} a year`;
// The same phrase for Spanish and Portuguese copy.
export const PRO_AI_PRICE_SUMMARY_ES = `$${PRO_AI_PRICE_USD.monthly} al mes o $${PRO_AI_PRICE_USD.yearly} al año`;
export const PRO_AI_PRICE_SUMMARY_PT = `$${PRO_AI_PRICE_USD.monthly} por mês ou $${PRO_AI_PRICE_USD.yearly} por ano`;

// ─── Early Lifetime offers (founder, 2026-11-29) ─────────────────────────────
// For Lifetime bought before Pro AI existed (lib/launchOffers.ts decides who):
// Pro AI monthly 60% off and yearly 34.78% off ($4 and $38.48). Stripe applies them as coupons with these same numbers.
export const EARLY_LIFETIME_OFF = { monthlyPct: 60, yearlyPct: 34.78 } as const;

// Stripe rounds a percent coupon to the nearest cent of the discount.
const afterPct = (usd: number, pct: number) => {
  const cents = Math.round(usd * 100);
  return (cents - Math.round((cents * pct) / 100)) / 100;
};

export function earlyLifetimePrices(): { monthly: number; yearly: number } {
  const p = PRO_AI_PRICE_USD;
  return { monthly: afterPct(p.monthly, EARLY_LIFETIME_OFF.monthlyPct), yearly: afterPct(p.yearly, EARLY_LIFETIME_OFF.yearlyPct) };
}

// ─── Pro AI refills (one-time, usage model 2026-11-24) ─────────────────────
// One more month of coach use for half the monthly price, for members on a
// paid plan. Used after the monthly allowance, expires TOPUP_VALID_MONTHS after
// purchase, at most 2 held (lib/ai/allowanceMath.ts). Stripe charges what
// STRIPE_PRICE_TOPUP_300 points at (the env name is historical); keep the
// price in sync BY HAND.
export const TOPUP_PRICE_USD = 4.99;
export const TOPUP_VALID_MONTHS = 12;
