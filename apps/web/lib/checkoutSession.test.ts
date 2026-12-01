// @vitest-environment node
import { describe, expect, it, vi, beforeEach } from 'vitest';

const { sendTelegramMessage } = vi.hoisted(() => ({ sendTelegramMessage: vi.fn().mockResolvedValue({ ok: true }) }));
vi.mock('@/lib/telegram', async () => ({ ...(await vi.importActual<typeof import('@/lib/telegram')>('@/lib/telegram')), sendTelegramMessage }));

import { createCheckoutSession } from './checkoutSession';

const stripeErr = (code: string, param: string, message = 'Stripe said no') => Object.assign(new Error(message), { code, param, type: 'StripeInvalidRequestError' });

describe('createCheckoutSession', () => {
  beforeEach(() => { sendTelegramMessage.mockClear(); vi.spyOn(console, 'error').mockImplementation(() => {}); vi.spyOn(console, 'warn').mockImplementation(() => {}); });

  it('returns the checkout url', async () => {
    const create = vi.fn().mockResolvedValue({ url: 'https://checkout.stripe.com/x' });
    expect(await createCheckoutSession({ checkout: { sessions: { create } } }, { mode: 'subscription' }, { kind: 'pro_ai_yearly' })).toEqual({ url: 'https://checkout.stripe.com/x' });
  });

  it('retries with the email when the saved customer is gone', async () => {
    const create = vi.fn()
      .mockRejectedValueOnce(stripeErr('resource_missing', 'customer'))
      .mockResolvedValueOnce({ url: 'https://checkout.stripe.com/y' });
    const r = await createCheckoutSession({ checkout: { sessions: { create } } }, { mode: 'subscription', customer: 'cus_old', discounts: [{ coupon: 'c1' }] }, { kind: 'pro_ai_yearly', email: 'a@b.co' });
    expect(r).toEqual({ url: 'https://checkout.stripe.com/y' });
    const second = create.mock.calls[1]![0];
    expect(second.customer).toBeUndefined();
    expect(second.customer_email).toBe('a@b.co');
    expect(second.discounts).toEqual([{ coupon: 'c1' }]);
  });

  it('never drops a bad coupon to charge full price, and alerts', async () => {
    const create = vi.fn().mockRejectedValue(stripeErr('resource_missing', 'discounts[0][coupon]', 'No such coupon'));
    const r = await createCheckoutSession({ checkout: { sessions: { create } } }, { mode: 'subscription', discounts: [{ coupon: 'bad' }] }, { kind: 'pro_ai_yearly', offer: 'insider_yearly' });
    expect(r).toEqual({ error: 'checkout_failed' });
    expect(create).toHaveBeenCalledTimes(1);
    expect(sendTelegramMessage).toHaveBeenCalledOnce();
    expect(sendTelegramMessage.mock.calls[0]![0]).toContain('No such coupon');
  });

  it('does not loop when the retry fails too', async () => {
    const create = vi.fn().mockRejectedValue(stripeErr('resource_missing', 'customer'));
    const r = await createCheckoutSession({ checkout: { sessions: { create } } }, { mode: 'payment', customer: 'cus_old' }, { kind: 'lifetime', email: 'a@b.co' });
    expect(r).toEqual({ error: 'checkout_failed' });
    expect(create).toHaveBeenCalledTimes(2);
  });
});
