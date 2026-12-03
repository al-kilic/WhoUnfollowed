import { describe, it, expect } from 'vitest';
import { firstReminderAt, nextCadenceAt, nextReminderAfterSend } from './schedule';

const DAY = 86_400_000;
const now = new Date('2026-11-01T09:00:00Z');

describe('reminder schedule', () => {
  it('sends the first reminder 14 days after sign-up', () => {
    expect(firstReminderAt(now).getTime() - now.getTime()).toBe(14 * DAY);
  });

  it('sends the second one 16 days after the first (day 30)', () => {
    const next = nextReminderAfterSend({ sentCount: 1, now, engagedAt: null });
    expect(next!.getTime() - now.getTime()).toBe(16 * DAY);
  });

  it('goes monthly after that while the person clicks', () => {
    const engagedAt = new Date(now.getTime() - 20 * DAY);
    const next = nextReminderAfterSend({ sentCount: 2, now, engagedAt });
    expect(next!.getTime() - now.getTime()).toBe(30 * DAY);
  });

  it('stops when nobody clicked in the last 60 days', () => {
    expect(nextReminderAfterSend({ sentCount: 2, now, engagedAt: null })).toBeNull();
    expect(nextReminderAfterSend({ sentCount: 5, now, engagedAt: new Date(now.getTime() - 61 * DAY) })).toBeNull();
  });
});

describe('nextCadenceAt', () => {
  // Thursday 3 Dec 2026, 10:00 UTC.
  const thu = new Date(Date.UTC(2026, 11, 3, 10));
  const iso = (d: Date) => d.toISOString().slice(0, 10);

  it('weekly: the next chosen weekday, never today', () => {
    expect(iso(nextCadenceAt(thu, 7, 0))).toBe('2026-12-07'); // Monday
    expect(iso(nextCadenceAt(thu, 7, 3))).toBe('2026-12-10'); // Thursday, a week on
    expect(iso(nextCadenceAt(new Date(Date.UTC(2026, 11, 7, 6)), 7, 0))).toBe('2026-12-14');
  });

  it('every 2 weeks: 8 to 14 days ahead', () => {
    expect(iso(nextCadenceAt(thu, 14, 0))).toBe('2026-12-14');
    expect(iso(nextCadenceAt(new Date(Date.UTC(2026, 11, 14, 6)), 14, 0))).toBe('2026-12-28');
  });

  it('monthly: the first chosen weekday of next month, across a year end', () => {
    expect(iso(nextCadenceAt(thu, 30, 0))).toBe('2027-01-04');
    expect(iso(nextCadenceAt(new Date(Date.UTC(2027, 0, 4, 6)), 30, 4))).toBe('2027-02-05');
  });

  it('is due at midnight UTC', () => {
    expect(nextCadenceAt(thu, 7, 0).getUTCHours()).toBe(0);
  });
});
