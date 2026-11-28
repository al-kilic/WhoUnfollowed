import { describe, expect, it } from 'vitest';
import { parseShownDate, shownLastModified } from './sitemapDates';

describe('parseShownDate', () => {
  it('reads a plain date and a "Last updated" line', () => {
    expect(parseShownDate('November 6, 2026')?.toISOString()).toBe('2026-11-06T12:00:00.000Z');
    expect(parseShownDate('Last updated: November 24, 2026')?.toISOString()).toBe('2026-11-24T12:00:00.000Z');
  });
  it('takes the last updated date when an effective date comes first', () => {
    expect(parseShownDate('Effective date: April 28, 2026 · Last updated: November 24, 2026')?.toISOString()).toBe('2026-11-24T12:00:00.000Z');
  });
  it('returns undefined for text without a date', () => {
    expect(parseShownDate('soon')).toBeUndefined();
  });
});

describe('shownLastModified', () => {
  it('has a date for every legal page and the changelog', () => {
    for (const p of ['/privacy', '/terms', '/cookies', '/refund', '/accessibility', '/changelog']) {
      expect(shownLastModified(p), p).toBeInstanceOf(Date);
    }
  });
  it('has none for pages that show no date', () => {
    expect(shownLastModified('/pricing')).toBeUndefined();
  });
});
