import 'server-only';
import type Stripe from 'stripe';
import { eq } from 'drizzle-orm';
import { hasLocale } from 'next-intl';
import { db } from '@/lib/db/index';
import { profiles, users } from '@/lib/db/schema';
import { getStripe } from '@/lib/stripe';
import { applySubscription, subscriptionFields } from '@/lib/proAiBilling';
import { sendTelegramMessage, escapeTelegramHtml } from '@/lib/telegram';
import { countryLabel } from '@/lib/telegramPrivacy';
import { trackServerEvent } from '@/lib/umamiServer';
import { Events } from '@/lib/analytics';
import { routing, type AppLocale } from '@/i18n/routing';
import { sendEmail } from '@/lib/email/send';
import { proAiConfirmationEmail } from '@/lib/email/proAiTemplates';
import { accessEndedEmail, cancelConfirmEmail } from '@/lib/email/offboardingTemplates';
import { churnSnapshot, recentLeaveReason, recordSubscriptionEvent } from '@/lib/billing/churn';
import { churnAlertText, churnEventProps, type ChurnSnapshot } from '@/lib/billing/churnText';

// A completed Pro AI checkout: tie the subscription to an account (the
// logged-in buyer, an existing account with that email, or a new account
// claimed on /welcome), then copy the subscription's state onto the profile.
export async function handleProAiCheckout(session: Stripe.Checkout.Session): Promise<void> {
  const email = (session.customer_email ?? session.customer_details?.email ?? null)?.toLowerCase() ?? null;
  const customerId = typeof session.customer === 'string' ? session.customer : session.customer?.id ?? null;
  const subscriptionId = typeof session.subscription === 'string' ? session.subscription : session.subscription?.id ?? null;
  if (!subscriptionId) {
    console.error('[stripe webhook] pro_ai checkout without a subscription id');
    return;
  }
  const locale: AppLocale = hasLocale(routing.locales, session.metadata?.locale) ? session.metadata.locale : routing.defaultLocale;

  let userId = session.metadata?.userId ?? null;
  let isNewAccount = false;
  if (!userId && email) {
    const existing = await db.query.users.findFirst({ where: eq(users.email, email) });
    if (existing) {
      userId = existing.id;
    } else {
      // Buy-first: create the account; the password is set on /welcome.
      const [created] = await db.insert(users).values({ email, passwordHash: '', emailVerifiedAt: new Date() }).returning({ id: users.id });
      userId = created?.id ?? null;
      isNewAccount = true;
    }
  }
  if (!userId) {
    console.error('[stripe webhook] pro_ai checkout with no user and no email');
    return;
  }

  await db.insert(profiles)
    .values({ userId, subscriptionStatus: 'active', stripeCustomerId: customerId, stripeSubscriptionId: subscriptionId, locale })
    .onConflictDoUpdate({ target: profiles.userId, set: { subscriptionStatus: 'active', stripeCustomerId: customerId, stripeSubscriptionId: subscriptionId, locale } });

  const sub = await getStripe().subscriptions.retrieve(subscriptionId);
  await applySubscription(sub);

  const interval = session.metadata?.interval === 'yearly' ? 'Yearly' : 'Monthly';
  const amount = typeof session.amount_total === 'number'
    ? new Intl.NumberFormat('en-US', { style: 'currency', currency: (session.currency ?? 'usd').toUpperCase() }).format(session.amount_total / 100)
    : null;
  const lines = [isNewAccount ? '🤖 New Pro AI subscriber (new account)!' : '🤖 New Pro AI subscriber!'];
  if (email) lines.push(`Email: ${escapeTelegramHtml(email)}`);
  if (amount) lines.push(`Amount: ${escapeTelegramHtml(amount)}`);
  const country = countryLabel(session.customer_details?.address?.country);
  if (country) lines.push(`Country: ${country}`);
  lines.push(`Plan: Pro AI ${interval}`);
  // Stripe keeps the checkbox answer on the session (dispute evidence).
  lines.push(`Terms + immediate start: ${session.consent?.terms_of_service === 'accepted' ? 'accepted' : 'not recorded'}`);
  if (session.metadata?.acquisitionSource) lines.push(`Source: ${escapeTelegramHtml(session.metadata.acquisitionSource)}`);
  const notify = await sendTelegramMessage(lines.join('\n'), 'sales');
  if (!notify.ok) console.error('[stripe webhook] telegram notify failed:', notify.error);

  await trackServerEvent(Events.subscribeComplete, '/welcome', { plan: `pro_ai_${interval.toLowerCase()}`, ...(session.metadata?.acquisitionSource ? { source: session.metadata.acquisitionSource } : {}) });

  if (email) {
    const { subject, html, text } = proAiConfirmationEmail({ locale, ...confirmationAmounts(session, sub) });
    const sent = await sendEmail({ to: email, subject, html, text });
    // Non-fatal: the subscription is already active; just log.
    if (!sent.ok) console.error('[stripe webhook] pro_ai confirmation email failed:', sent.error);
  }
}

// Renewals, plan changes, failed payments and cancellations all arrive as
// subscription events; each one just re-copies the current state.
export async function handleSubscriptionEvent(sub: Stripe.Subscription, type: string, previous?: Partial<Stripe.Subscription> | null): Promise<void> {
  const found = await applySubscription(sub);
  if (!found) console.error(`[stripe webhook] ${type}: no profile for subscription ${sub.id}`);
  if (!found) return;
  const change = type === 'customer.subscription.deleted' ? 'ended' : type === 'customer.subscription.updated' ? subscriptionChange(sub, previous ?? null) : null;
  if (!change) return;
  const end = sub.cancel_at ?? sub.items?.data?.[0]?.current_period_end ?? null;
  const accessUntil = end ? new Date(end * 1000).toISOString().slice(0, 10) : null;
  // Stripe's portal asks why (when "cancellation reasons" is on in its settings).
  let reason: string | null = sub.cancellation_details?.feedback ?? null;
  let comment = sub.cancellation_details?.comment?.trim() || null;
  const userId = await memberUserId(sub).catch(() => null);
  // Or the reason they picked in Studio's "Before you go" sheet just before.
  if (userId && !reason && !comment && (change === 'cancel_scheduled' || change === 'ended')) {
    const picked = await recentLeaveReason(userId).catch(() => null);
    reason = picked?.reason ?? null;
    comment = picked?.comment ?? null;
  }
  // Who it was and how they used the product: stored for later reading,
  // sent to the sales chat, and counted (in coarse buckets) in analytics.
  const snap = userId ? await churnSnapshot(userId).catch((err: unknown) => { console.error('[stripe webhook] churn snapshot failed:', err); return null; }) : null;
  if (userId && snap) {
    await recordSubscriptionEvent({ userId, kind: change, snap, reason, comment }).catch((err: unknown) => console.error('[stripe webhook] recording subscription event failed:', err));
  }
  const empty: ChurnSnapshot = { interval: null, daysSubscribed: null, daysSinceSignup: null, setup: 'never', goal: null, kind: null, size: null, coachSetUp: false, aiActions: 0, aiCostUsd: 0, aiByAction: {}, lastAiAt: null, remindersOn: false };
  const text = churnAlertText({ kind: change, email: snap?.email ?? null, snap: snap ?? empty, reason, comment, accessUntil, esc: escapeTelegramHtml });
  await sendTelegramMessage(snap ? text : `${text}\n(${escapeTelegramHtml(sub.id)}, no account found)`, 'sales').catch(() => null);
  void trackServerEvent('pro-ai-change', '/app/you', churnEventProps(change, snap ?? empty, reason));
  // A personal note from Alan when they cancel and when access ends. Not for
  // a dispute (that conversation happens elsewhere).
  if (userId && snap?.email && (change === 'cancel_scheduled' || change === 'ended') && sub.cancellation_details?.reason !== 'payment_disputed') {
    await sendOffboardingEmail(userId, snap.email, change, end ? new Date(end * 1000) : null).catch((err: unknown) => console.error('[stripe webhook] offboarding email failed:', err));
  }
}

async function sendOffboardingEmail(userId: string, email: string, change: 'cancel_scheduled' | 'ended', until: Date | null): Promise<void> {
  const p = await db.query.profiles.findFirst({ where: eq(profiles.userId, userId), columns: { locale: true, displayName: true } });
  const locale: AppLocale = hasLocale(routing.locales, p?.locale) ? p.locale : routing.defaultLocale;
  const name = p?.displayName ?? null;
  const mail = change === 'cancel_scheduled' ? cancelConfirmEmail({ locale, name, until }) : accessEndedEmail({ locale, name });
  const res = await sendEmail({ to: email, ...mail, replyTo: 'alan@whounfollowed.co' });
  if (!res.ok) console.error('[stripe webhook] offboarding email not sent:', res.error);
}

export type SubscriptionChange = 'cancel_scheduled' | 'cancel_undone' | 'payment_failed' | 'payment_recovered';
// ('ended' comes from customer.subscription.deleted; see ChurnKind.)

// What a customer.subscription.updated event changed that the founder should
// hear about. previous_attributes holds only the fields that changed.
export function subscriptionChange(sub: Pick<Stripe.Subscription, 'status' | 'cancel_at_period_end' | 'cancel_at'>, previous: Partial<Pick<Stripe.Subscription, 'status' | 'cancel_at_period_end' | 'cancel_at'>> | null): SubscriptionChange | null {
  if (!previous) return null;
  const bad = (s: string | undefined) => s === 'past_due' || s === 'unpaid' || s === 'incomplete';
  if ('status' in previous && previous.status !== sub.status) {
    if (bad(sub.status) && !bad(previous.status)) return 'payment_failed';
    if (sub.status === 'active' && bad(previous.status)) return 'payment_recovered';
  }
  const wasCancelling = !!previous.cancel_at_period_end || !!previous.cancel_at;
  const isCancelling = !!sub.cancel_at_period_end || !!sub.cancel_at;
  if (('cancel_at_period_end' in previous || 'cancel_at' in previous) && wasCancelling !== isCancelling) return isCancelling ? 'cancel_scheduled' : 'cancel_undone';
  return null;
}

async function memberUserId(sub: Stripe.Subscription): Promise<string | null> {
  const row = await db.query.profiles.findFirst({ where: eq(profiles.stripeSubscriptionId, sub.id), columns: { userId: true } });
  return row?.userId ?? null;
}

// What the confirmation email states: what Stripe charged today, what each
// renewal will cost (the Insider 60% coupon lasts forever, the yearly
// thank-you coupon only once), how often, and the next renewal date.
export function confirmationAmounts(session: Pick<Stripe.Checkout.Session, 'amount_total' | 'currency' | 'metadata'>, sub: Stripe.Subscription) {
  const item = sub.items.data[0];
  const unit = item?.price.unit_amount ?? session.amount_total ?? 0;
  const renewCents = session.metadata?.offer === 'insider60' ? Math.round(unit * 0.4) : unit;
  const fields = subscriptionFields(sub);
  return {
    interval: fields.subscriptionInterval,
    paidCents: session.amount_total ?? unit,
    renewCents,
    currency: session.currency ?? item?.price.currency ?? 'usd',
    renewsOn: fields.currentPeriodEnd,
  };
}
