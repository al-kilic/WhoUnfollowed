import 'server-only';
import { getProfileRow } from '@/lib/auth/profileRow';

// First month of Pro AI for $4.99, then the normal price (founder, 2027-01-02).
// For people who already had an account on that day and have never subscribed.
// Nothing to type: checkout applies our own fixed Stripe coupon ($5 off, once).
// Lifetime members have their own prices (lib/launchOffers.ts).
export const FIRST_MONTH_ACCOUNTS_BEFORE = new Date('2027-01-03T00:00:00Z');

interface Account {
  createdAt: Date;
  stripeSubscriptionId: string | null; // kept after a cancellation, so "ever subscribed"
  lifetimePurchasedAt: Date | null;
}

export function isFirstMonthEligible(a: Account): boolean {
  return a.createdAt < FIRST_MONTH_ACCOUNTS_BEFORE && !a.stripeSubscriptionId && !a.lifetimePurchasedAt;
}

// The coupon for this member, or null. The pages and checkout both ask here, so
// nobody sees $4.99 and is charged $9.99: no coupon set means no offer shown.
export async function firstMonthCoupon(user: { id: string; createdAt: Date | string } | null, env: NodeJS.ProcessEnv = process.env): Promise<string | null> {
  const coupon = env.STRIPE_COUPON_FIRST_MONTH?.trim();
  if (!coupon || !user) return null;
  const p = await getProfileRow(user.id);
  return isFirstMonthEligible({
    createdAt: new Date(user.createdAt),
    stripeSubscriptionId: p?.stripeSubscriptionId ?? null,
    lifetimePurchasedAt: p?.lifetimePurchasedAt ?? null,
  }) ? coupon : null;
}
