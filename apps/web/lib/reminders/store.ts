import 'server-only';
import { randomBytes } from 'crypto';
import { and, asc, count, eq, isNotNull, isNull, lte, or } from 'drizzle-orm';
import { db } from '@/lib/db/index';
import { emailSubscribers } from '@/lib/db/schema';
import { SUBSCRIBER_CONSENT_VERSION } from '@/lib/marketingConsent';
import type { AppLocale } from '@/i18n/routing';
import { firstReminderAt, nextCadenceAt } from './schedule';
import { nextWrapAt } from '@/lib/wrap/schedule';

export function newToken(): string {
  return randomBytes(24).toString('base64url');
}

export type ReminderSource = 'results' | 'snapshot-limit' | 'reveal' | 'welcome' | 'signup' | 'purchase' | 'account' | 'onboarding';

// Turns reminders on for an address (creating the row if needed) and returns
// when the first one is due plus the row's token. Re-subscribing after an
// opt-out turns reminders back on: the person just asked for them again.
export async function enableReminders(opts: {
  email: string;
  source: ReminderSource;
  locale: AppLocale;
  userId?: string | null;
  now?: Date;
}): Promise<{ nextAt: Date; token: string; alreadyOn: boolean }> {
  const now = opts.now ?? new Date();
  const email = opts.email.trim().toLowerCase();

  const existing = await db.query.emailSubscribers.findFirst({ where: eq(emailSubscribers.email, email) });
  if (existing?.reminderNextAt && !existing.reminderOptedOutAt && existing.token) {
    if (opts.userId && !existing.userId) {
      await db.update(emailSubscribers).set({ userId: opts.userId }).where(eq(emailSubscribers.id, existing.id));
    }
    return { nextAt: existing.reminderNextAt, token: existing.token, alreadyOn: true };
  }

  const nextAt = firstReminderAt(now);
  const token = existing?.token ?? newToken();
  const reminderFields = {
    locale: opts.locale,
    reminderNextAt: nextAt,
    reminderSentCount: 0,
    reminderOptedOutAt: null,
    // Same consent covers the 3-month wrap email, counted from opt-in.
    wrapNextAt: nextWrapAt(existing?.consentedAt ?? now, now),
    token,
    ...(opts.userId ? { userId: opts.userId } : {}),
  };

  if (existing) {
    await db.update(emailSubscribers).set(reminderFields).where(eq(emailSubscribers.id, existing.id));
  } else {
    await db.insert(emailSubscribers).values({
      email,
      source: opts.source,
      consentVersion: SUBSCRIBER_CONSENT_VERSION,
      ...reminderFields,
    });
  }
  return { nextAt, token, alreadyOn: false };
}

// Studio setup: export reminders on the member's own rhythm (every 7, 14 or
// 30 days on a weekday, 0 = Monday). Turns them on if they were off; the
// first one goes out on the next matching day.
export async function setReminderCadence(opts: {
  userId: string;
  email: string;
  locale: AppLocale;
  everyDays: 7 | 14 | 30;
  weekday: number;
  now?: Date;
}): Promise<Date> {
  const now = opts.now ?? new Date();
  await enableReminders({ email: opts.email, source: 'onboarding', locale: opts.locale, userId: opts.userId, now });
  const nextAt = nextCadenceAt(now, opts.everyDays, opts.weekday);
  await db
    .update(emailSubscribers)
    .set({ reminderEveryDays: opts.everyDays, reminderWeekday: opts.weekday, reminderNextAt: nextAt, locale: opts.locale })
    .where(accountRow(opts.userId, opts.email));
  return nextAt;
}

// Adds an address to the Creator AI waitlist without touching its reminders.
export async function joinCreatorWaitlist(opts: { email: string; locale: AppLocale; userId?: string | null }): Promise<void> {
  const email = opts.email.trim().toLowerCase();
  const now = new Date();
  await db
    .insert(emailSubscribers)
    .values({
      email,
      source: 'creator-ai-waitlist',
      consentVersion: SUBSCRIBER_CONSENT_VERSION,
      locale: opts.locale,
      creatorWaitlistAt: now,
      token: newToken(),
      ...(opts.userId ? { userId: opts.userId } : {}),
    })
    .onConflictDoUpdate({ target: emailSubscribers.email, set: { creatorWaitlistAt: now } });
}

export async function findByToken(token: string) {
  if (!token || token.length > 64) return undefined;
  return db.query.emailSubscribers.findFirst({ where: eq(emailSubscribers.token, token) });
}

// Stops reminder emails for the address behind a token. Idempotent: a second
// click (or a mail scanner) changes nothing. Returns false for an unknown token.
export async function disableRemindersByToken(token: string, now: Date = new Date()): Promise<boolean> {
  const row = await findByToken(token);
  if (!row) return false;
  if (!row.reminderOptedOutAt) {
    await db
      .update(emailSubscribers)
      .set({ reminderNextAt: null, wrapNextAt: null, reminderOptedOutAt: now })
      .where(eq(emailSubscribers.id, row.id));
  }
  return true;
}

export async function markEngaged(token: string, now: Date = new Date()): Promise<typeof emailSubscribers.$inferSelect | undefined> {
  const row = await findByToken(token);
  if (!row) return undefined;
  await db.update(emailSubscribers).set({ reminderEngagedAt: now }).where(eq(emailSubscribers.id, row.id));
  return row;
}

// Rows for an account: linked by id, or by the same address (a buy-first
// purchase creates the reminder before the account exists).
function accountRow(userId: string, email: string) {
  return or(eq(emailSubscribers.userId, userId), eq(emailSubscribers.email, email.trim().toLowerCase()));
}

// Reminder state for a logged-in account, for /account.
export async function getReminderStateForUser(userId: string, email: string) {
  return db.query.emailSubscribers.findFirst({
    where: accountRow(userId, email),
    columns: { reminderNextAt: true, reminderOptedOutAt: true, token: true },
  });
}

export async function disableRemindersForUser(userId: string, email: string, now: Date = new Date()): Promise<void> {
  await db
    .update(emailSubscribers)
    .set({ reminderNextAt: null, wrapNextAt: null, reminderOptedOutAt: now })
    .where(accountRow(userId, email));
}

// Account deletion: remove every email-list row for this account, including one
// created before the account existed (buy-first purchase or a signed-out
// opt-in with the same address). The user_id cascade alone misses those.
export async function deleteSubscriberRowsForUser(userId: string, email: string): Promise<void> {
  await db.delete(emailSubscribers).where(accountRow(userId, email));
}

const reminderDue = (now: Date) => and(
  isNotNull(emailSubscribers.reminderNextAt),
  lte(emailSubscribers.reminderNextAt, now),
  isNull(emailSubscribers.reminderOptedOutAt),
  isNull(emailSubscribers.optedOutAt),
);

const wrapDue = (now: Date) => and(
  isNotNull(emailSubscribers.wrapNextAt),
  lte(emailSubscribers.wrapNextAt, now),
  isNull(emailSubscribers.reminderOptedOutAt),
  isNull(emailSubscribers.optedOutAt),
);

export async function dueReminders(now: Date, limit: number) {
  return db.query.emailSubscribers.findMany({ where: reminderDue(now), orderBy: [asc(emailSubscribers.reminderNextAt)], limit });
}

export async function dueWraps(now: Date, limit: number) {
  return db.query.emailSubscribers.findMany({ where: wrapDue(now), orderBy: [asc(emailSubscribers.wrapNextAt)], limit });
}

// How many are still due after a run: the ones the daily caps held back
// (plus any failed sends, which stay due). Used by the cron's email report.
export async function countDueReminders(now: Date): Promise<number> {
  const [row] = await db.select({ n: count() }).from(emailSubscribers).where(reminderDue(now));
  return row?.n ?? 0;
}

export async function countDueWraps(now: Date): Promise<number> {
  const [row] = await db.select({ n: count() }).from(emailSubscribers).where(wrapDue(now));
  return row?.n ?? 0;
}
