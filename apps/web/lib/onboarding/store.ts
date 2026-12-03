import 'server-only';
import { and, asc, eq, isNotNull, isNull, lte } from 'drizzle-orm';
import { hasLocale } from 'next-intl';
import type { OnboardingInput } from '@ig-tracker/core';
import { db } from '@/lib/db/index';
import { profiles, users } from '@/lib/db/schema';
import { routing, type AppLocale } from '@/i18n/routing';
import { sendEmail } from '@/lib/email/send';
import { exportNudgeEmail, welcomeEmail } from '@/lib/email/onboardingTemplates';
import { disableRemindersForUser, setReminderCadence } from '@/lib/reminders/store';
import { getProAiAccess } from '@/lib/ai/access';
import { getAiProfile, saveOnboarding as saveCoachOnboarding } from '@/lib/ai/store';

const HOUR_MS = 3_600_000;
// "Remind me tomorrow": due 12 hours on, so the next daily cron run after
// that sends it (the run is once a day).
const NUDGE_AFTER_HOURS = 12;
const EVERY_DAYS = { week: 7, '2weeks': 14, month: 30 } as const;

// What the coach reads, in English (its prompts are English).
const NICHE: Record<OnboardingInput['niche'], string> = {
  photo: 'Photo and video', fitness: 'Fitness', food: 'Food', fashion: 'Fashion and beauty',
  travel: 'Travel', art: 'Art and design', other: 'Not said yet',
};
const GOAL: Record<OnboardingInput['goal'], string> = {
  left: 'See who unfollowed me', grow: 'Grow followers', cleanup: 'Clean up who I follow', plan: 'Plan my content',
};

export interface SetupState { done: boolean; skipped: boolean }

export async function getSetupState(userId: string): Promise<SetupState> {
  const row = await db.query.profiles.findFirst({
    where: eq(profiles.userId, userId),
    columns: { onboardedAt: true, onboardingSkippedAt: true },
  });
  return { done: !!row?.onboardedAt, skipped: !!row?.onboardingSkippedAt };
}

// Saves the setup answers and acts on them: the name, the export reminder
// rhythm, the one "add your export" email, and, for a Pro AI member who has
// not set up the coach yet, the coach's starting profile. Then the welcome
// email from Alan, once.
export async function finishOnboarding(user: { id: string; email: string }, input: OnboardingInput, now: Date = new Date()): Promise<void> {
  const { name, locale, ...answers } = input;
  await db.update(profiles).set({
    onboarding: JSON.stringify(answers),
    onboardedAt: now,
    onboardingSkippedAt: null,
    exportNudgeAt: input.hasExport === 'no' && input.remindTomorrow ? new Date(now.getTime() + NUDGE_AFTER_HOURS * HOUR_MS) : null,
    locale,
    ...(name ? { displayName: name } : {}),
  }).where(eq(profiles.userId, user.id));

  if (input.freq === 'off') await disableRemindersForUser(user.id, user.email, now);
  else await setReminderCadence({ userId: user.id, email: user.email, locale, everyDays: EVERY_DAYS[input.freq], weekday: input.weekday, now });

  const access = await getProAiAccess(user.id, now).catch(() => null);
  if (access && !(await getAiProfile(user.id))?.onboardedAt) {
    // Deterministic text only: no model call.
    await saveCoachOnboarding(user.id, {
      accountType: input.kind === 'brand' ? 'business' : input.kind,
      niche: NICHE[input.niche],
      goal: GOAL[input.goal],
      whatYouPost: NICHE[input.niche],
      voiceSamples: [],
    }, locale);
  }
  await sendWelcomeOnce(user, locale, !!access, name || null);
}

export async function skipOnboarding(user: { id: string; email: string }, locale: AppLocale, now: Date = new Date()): Promise<void> {
  await db.update(profiles).set({ onboardingSkippedAt: now, locale }).where(eq(profiles.userId, user.id));
  const access = await getProAiAccess(user.id, now).catch(() => null);
  const row = await db.query.profiles.findFirst({ where: eq(profiles.userId, user.id), columns: { displayName: true } });
  await sendWelcomeOnce(user, locale, !!access, row?.displayName ?? null);
}

// The marker is set before sending, so two quick clicks never send it twice.
async function sendWelcomeOnce(user: { id: string; email: string }, locale: AppLocale, proAi: boolean, name: string | null): Promise<void> {
  const claimed = await db.update(profiles).set({ welcomeEmailSentAt: new Date() })
    .where(and(eq(profiles.userId, user.id), isNull(profiles.welcomeEmailSentAt)))
    .returning({ userId: profiles.userId });
  if (!claimed.length) return;
  const mail = welcomeEmail({ name, proAi, locale });
  const res = await sendEmail({ to: user.email, ...mail, replyTo: 'alan@whounfollowed.co' });
  if (!res.ok) console.error('[onboarding] welcome email failed');
}

// Daily cron: the "did Instagram send your export?" emails that are due.
export async function sendDueExportNudges(now: Date, limit: number): Promise<{ sent: number; failed: number }> {
  if (limit <= 0) return { sent: 0, failed: 0 };
  const due = await db
    .select({ userId: profiles.userId, locale: profiles.locale, email: users.email })
    .from(profiles)
    .innerJoin(users, eq(users.id, profiles.userId))
    .where(and(isNotNull(profiles.exportNudgeAt), lte(profiles.exportNudgeAt, now)))
    .orderBy(asc(profiles.exportNudgeAt))
    .limit(limit);
  let sent = 0;
  let failed = 0;
  for (const row of due) {
    const locale: AppLocale = hasLocale(routing.locales, row.locale) ? row.locale : routing.defaultLocale;
    const res = await sendEmail({ to: row.email, ...exportNudgeEmail({ locale }) });
    if (!res.ok) { failed++; continue; }
    await db.update(profiles).set({ exportNudgeAt: null }).where(eq(profiles.userId, row.userId));
    sent++;
  }
  return { sent, failed };
}
