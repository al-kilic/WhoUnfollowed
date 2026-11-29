import { describe, expect, it } from 'vitest';
import { ageBucket, ageDays, deletedPlan } from './accountDeleted';

describe('deletedPlan', () => {
  it('names the plan from the profile', () => {
    expect(deletedPlan(null)).toBe('free');
    expect(deletedPlan({ subscriptionStatus: 'none' })).toBe('free');
    expect(deletedPlan({ subscriptionStatus: 'active', stripeSubscriptionId: 'sub_1' })).toBe('pro_ai');
    expect(deletedPlan({ subscriptionStatus: 'active', lifetimePurchasedAt: new Date('2026-10-01') })).toBe('lifetime');
    expect(deletedPlan({ subscriptionStatus: 'active' })).toBe('pro');
    // A cancelled subscription is no longer Pro AI.
    expect(deletedPlan({ subscriptionStatus: 'cancelled', stripeSubscriptionId: 'sub_1' })).toBe('free');
  });
});

describe('account age', () => {
  const now = new Date('2026-11-29T12:00:00Z');
  it('counts whole days', () => {
    expect(ageDays(new Date('2026-11-29T11:59:50Z'), now)).toBe(0);
    expect(ageDays(new Date('2026-11-27T12:00:00Z'), now)).toBe(2);
    expect(ageDays(null, now)).toBeNull();
  });
  it('buckets coarsely for analytics', () => {
    expect(ageBucket(0)).toBe('same-day');
    expect(ageBucket(3)).toBe('1-7d');
    expect(ageBucket(30)).toBe('8-30d');
    expect(ageBucket(400)).toBe('31d+');
    expect(ageBucket(null)).toBe('unknown');
  });
});
