// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { getProfileRow } = vi.hoisted(() => ({ getProfileRow: vi.fn() }));
vi.mock('@/lib/auth/profileRow', () => ({ getProfileRow }));

import { firstMonthCoupon, FIRST_MONTH_ACCOUNTS_BEFORE } from './firstMonth';

const ENV = { STRIPE_COUPON_FIRST_MONTH: 'co_first' } as unknown as NodeJS.ProcessEnv;
const old = { id: 'u1', createdAt: new Date('2026-12-20T00:00:00Z') };
const free = { stripeSubscriptionId: null, lifetimePurchasedAt: null };

describe('firstMonthCoupon', () => {
  beforeEach(() => { getProfileRow.mockResolvedValue(free); });
  it('is for accounts that existed before the offer', async () => {
    expect(await firstMonthCoupon(old, ENV)).toBe('co_first');
    expect(await firstMonthCoupon({ id: 'u2', createdAt: FIRST_MONTH_ACCOUNTS_BEFORE }, ENV)).toBeNull();
    expect(await firstMonthCoupon(null, ENV)).toBeNull();
  });
  it('is not for anyone who has subscribed before, or for Lifetime', async () => {
    getProfileRow.mockResolvedValue({ ...free, stripeSubscriptionId: 'sub_ended' });
    expect(await firstMonthCoupon(old, ENV)).toBeNull();
    getProfileRow.mockResolvedValue({ ...free, lifetimePurchasedAt: new Date('2026-10-01T00:00:00Z') });
    expect(await firstMonthCoupon(old, ENV)).toBeNull();
  });
  it('is off until the coupon is set', async () => {
    expect(await firstMonthCoupon(old, {} as NodeJS.ProcessEnv)).toBeNull();
  });
});
