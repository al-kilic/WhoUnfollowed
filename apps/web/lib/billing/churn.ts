import 'server-only';
import { and, count, desc, eq, gte, isNotNull, isNull, max, or, sql } from 'drizzle-orm';
import { db } from '@/lib/db/index';
import { aiProfiles, aiUsageLog, emailSubscribers, profiles, subscriptionEvents, users } from '@/lib/db/schema';
import type { ChurnKind, ChurnSnapshot } from './churnText';

const DAY_MS = 86_400_000;
const daysSince = (d: Date | null | undefined, now: Date) => (d ? Math.max(0, Math.floor((now.getTime() - d.getTime()) / DAY_MS)) : null);

// How the member used the product, at the moment they cancel. Counts, dates
// and their own setup answers only.
export async function churnSnapshot(userId: string, now: Date = new Date()): Promise<ChurnSnapshot & { email: string | null }> {
  const [row] = await db
    .select({ email: users.email, createdAt: users.createdAt, p: profiles })
    .from(users).leftJoin(profiles, eq(profiles.userId, users.id))
    .where(eq(users.id, userId)).limit(1);
  const p = row?.p ?? null;
  const ai = await db.query.aiProfiles.findFirst({ where: eq(aiProfiles.userId, userId), columns: { onboardedAt: true } });
  const usage = await db
    .select({ action: aiUsageLog.action, n: count(), cost: sql<number>`coalesce(sum(${aiUsageLog.costUsd}), 0)::float`, last: max(aiUsageLog.createdAt) })
    .from(aiUsageLog).where(eq(aiUsageLog.userId, userId)).groupBy(aiUsageLog.action);
  const email = row?.email ?? null;
  const reminders = email ? await db.query.emailSubscribers.findFirst({
    where: and(or(eq(emailSubscribers.userId, userId), eq(emailSubscribers.email, email)), isNotNull(emailSubscribers.reminderNextAt), isNull(emailSubscribers.reminderOptedOutAt)),
    columns: { id: true },
  }) : undefined;
  let answers: { goal?: string; kind?: string; size?: string } = {};
  try { answers = p?.onboarding ? JSON.parse(p.onboarding) as typeof answers : {}; } catch { answers = {}; }
  const lastAi = usage.reduce<Date | null>((m, u) => (u.last && (!m || u.last > m) ? u.last : m), null);
  return {
    email,
    interval: p?.subscriptionInterval ?? null,
    daysSubscribed: daysSince(p?.subscriptionStartedAt, now),
    daysSinceSignup: daysSince(row?.createdAt, now),
    setup: p?.onboardedAt ? 'done' : p?.onboardingSkippedAt ? 'skipped' : 'never',
    goal: answers.goal ?? null,
    kind: answers.kind ?? null,
    size: answers.size ?? null,
    coachSetUp: !!ai?.onboardedAt,
    aiActions: usage.reduce((n, u) => n + u.n, 0),
    aiCostUsd: usage.reduce((n, u) => n + Number(u.cost), 0),
    aiByAction: Object.fromEntries(usage.map((u) => [u.action, u.n])),
    lastAiAt: lastAi ? lastAi.toISOString() : null,
    remindersOn: !!reminders,
  };
}

export async function recordSubscriptionEvent(opts: { userId: string; kind: ChurnKind; snap: ChurnSnapshot; reason: string | null; comment: string | null }): Promise<void> {
  const s = opts.snap;
  const details = {
    daysSinceSignup: s.daysSinceSignup, setup: s.setup, goal: s.goal, kind: s.kind, size: s.size,
    coachSetUp: s.coachSetUp, aiByAction: s.aiByAction, lastAiAt: s.lastAiAt, remindersOn: s.remindersOn,
  };
  await db.insert(subscriptionEvents).values({
    userId: opts.userId, kind: opts.kind, interval: s.interval, reason: opts.reason, comment: opts.comment,
    daysSubscribed: s.daysSubscribed, aiActions: s.aiActions, aiCostUsd: s.aiCostUsd, details: JSON.stringify(details),
  });
}

// The reason picked in Studio just before cancelling on Stripe, if any, so the
// "cancel scheduled" alert has it even when Stripe's own form was skipped.
export async function recentLeaveReason(userId: string, now: Date = new Date()): Promise<{ reason: string | null; comment: string | null } | null> {
  const row = await db.query.subscriptionEvents.findFirst({
    where: and(eq(subscriptionEvents.userId, userId), eq(subscriptionEvents.kind, 'cancel_started'), gte(subscriptionEvents.createdAt, new Date(now.getTime() - 2 * DAY_MS))),
    orderBy: [desc(subscriptionEvents.createdAt)],
    columns: { reason: true, comment: true },
  });
  return row ?? null;
}
