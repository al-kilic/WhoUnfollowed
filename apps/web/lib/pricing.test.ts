import { describe, it, expect } from 'vitest';
import { unlockPricesAt, isLaunchPricing, perMonth, PRICE_INCREASE_AT, earlyLifetimePrices, PRO_AI_PRICE_USD, PRO_AI_YEARLY_SAVE_PCT } from './pricing';

describe('launch pricing', () => {
  it('keeps launch prices through the end of Dec 31', () => {
    expect(isLaunchPricing(new Date('2026-12-31T23:59:59Z'))).toBe(true);
    expect(unlockPricesAt(new Date('2026-12-31T23:59:59Z'))).toEqual({ monthly: 1.99, yearly: 9.99 });
  });

  it('switches to standard prices on Jan 1', () => {
    expect(isLaunchPricing(PRICE_INCREASE_AT)).toBe(false);
    expect(unlockPricesAt(new Date('2027-01-01T00:00:00Z'))).toEqual({ monthly: 2.99, yearly: 14.99 });
  });

  it('rounds the per-month figure down', () => {
    expect(perMonth(9.99)).toBe('0.83');
    expect(perMonth(14.99)).toBe('1.24');
  });
});

describe('Pro AI prices', () => {
  it('is $9.99 a month or $59 a year, whatever the date', () => {
    expect(PRO_AI_PRICE_USD).toEqual({ monthly: 9.99, yearly: 59 });
    expect(PRO_AI_YEARLY_SAVE_PCT).toBe(51);
  });
  it('is $4 a month and $38.48 a year for early Lifetime members', () => {
    expect(earlyLifetimePrices()).toEqual({ monthly: 4, yearly: 38.48 });
  });
});
