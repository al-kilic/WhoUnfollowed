import { describe, expect, it } from 'vitest';
import { showsEarlyOffer } from './earlyOfferPages';

describe('showsEarlyOffer', () => {
  it('shows on Today and Settings', () => {
    expect(showsEarlyOffer('/app/today')).toBe(true);
    expect(showsEarlyOffer('/app/you')).toBe(true);
    expect(showsEarlyOffer('/app/you/')).toBe(true);
  });
  it('hides everywhere else', () => {
    for (const p of ['/app/results', '/app/radar', '/app/ask', '/app/plan/goals', '/app/you/credits', '/app/you/memory', '/app/history']) {
      expect(showsEarlyOffer(p)).toBe(false);
    }
  });
});
