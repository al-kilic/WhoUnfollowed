import type Stripe from 'stripe';
import { escapeTelegramHtml, sendTelegramMessage } from '@/lib/telegram';

type Params = Stripe.Checkout.SessionCreateParams;
type Creator = { checkout: { sessions: { create: (p: Params) => Promise<{ url: string | null }> } } };

export type CheckoutResult = { url: string } | { error: 'checkout_failed' };

// Stripe errors carry code/param/type; nothing here holds card or personal data.
function stripeErrorInfo(err: unknown): { code: string; param: string; message: string } {
  const e = (err ?? {}) as { code?: unknown; param?: unknown; message?: unknown; type?: unknown };
  return {
    code: typeof e.code === 'string' ? e.code : typeof e.type === 'string' ? e.type : 'unknown',
    param: typeof e.param === 'string' ? e.param : '',
    message: typeof e.message === 'string' ? e.message.slice(0, 300) : String(err).slice(0, 300),
  };
}

// The saved Stripe customer is gone (deleted, or made in test mode): Stripe
// answers resource_missing on `customer`. Safe to retry without it.
function isMissingCustomer(info: { code: string; param: string }): boolean {
  return info.code === 'resource_missing' && info.param === 'customer';
}

// Creates a Checkout Session and never throws. Before this, a Stripe error
// became a bare 500 and the buyer only saw "Could not open billing" with no
// trace of why (2026-12-02: early Lifetime yearly offer). Now:
//   - a missing saved customer is retried with the buyer's email instead;
//   - anything else is logged with Stripe's code and field and sent to the
//     alerts chat, and the caller gets a clean error to show.
// A bad coupon is never dropped to retry at full price: the buyer was shown
// the discounted price, so they must not be charged more.
export async function createCheckoutSession(
  stripe: Creator,
  params: Params,
  ctx: { kind: string; email?: string | null | undefined; offer?: string | undefined },
): Promise<CheckoutResult> {
  try {
    const s = await stripe.checkout.sessions.create(params);
    if (s.url) return { url: s.url };
    throw new Error('Stripe returned no checkout URL');
  } catch (err) {
    const info = stripeErrorInfo(err);
    if (isMissingCustomer(info) && params.customer && ctx.email) {
      const retry: Params = { ...params, customer_email: ctx.email };
      delete retry.customer;
      if (retry.mode === 'payment') retry.customer_creation = 'always';
      console.warn(`[checkout] ${ctx.kind}: saved Stripe customer is missing, retrying with the email`);
      return createCheckoutSession(stripe, retry, { ...ctx, email: null });
    }
    console.error(`[checkout] ${ctx.kind} failed: code=${info.code} param=${info.param} offer=${ctx.offer ?? 'none'} ${info.message}`);
    await sendTelegramMessage(
      `⚠️ <b>Checkout failed</b> (${escapeTelegramHtml(ctx.kind)}${ctx.offer ? `, offer ${escapeTelegramHtml(ctx.offer)}` : ''})\n` +
      `Stripe: <code>${escapeTelegramHtml(info.code)}</code>${info.param ? ` on <code>${escapeTelegramHtml(info.param)}</code>` : ''}\n${escapeTelegramHtml(info.message)}`,
      'alerts',
    ).catch(() => undefined);
    return { error: 'checkout_failed' };
  }
}
