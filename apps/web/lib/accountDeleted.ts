import { sendTelegramMessage } from '@/lib/telegram';
import { trackServerEvent } from '@/lib/umamiServer';

// When someone deletes their account: a server-side Umami event (ad blockers
// can't hide it) and a short Telegram note. Only the plan and how old the
// account was; never the email or the id, since the member asked for their
// data to be removed. Best-effort: it never blocks or breaks the deletion.

export type DeletedPlan = 'free' | 'pro_ai' | 'lifetime' | 'pro';
const PLAN_NAME: Record<DeletedPlan, string> = { free: 'Free', pro_ai: 'Pro AI', lifetime: 'Lifetime', pro: 'Pro' };

export function deletedPlan(p: { subscriptionStatus?: string | null; stripeSubscriptionId?: string | null; lifetimePurchasedAt?: Date | null } | null | undefined): DeletedPlan {
  if (!p) return 'free';
  if (p.stripeSubscriptionId && p.subscriptionStatus === 'active') return 'pro_ai';
  if (p.lifetimePurchasedAt) return 'lifetime';
  return p.subscriptionStatus === 'active' ? 'pro' : 'free';
}

export function ageDays(createdAt: Date | null | undefined, now: Date = new Date()): number | null {
  if (!createdAt) return null;
  return Math.max(0, Math.floor((now.getTime() - createdAt.getTime()) / 86_400_000));
}

// Coarse buckets for analytics, so the event can't single anyone out.
export function ageBucket(days: number | null): string {
  if (days === null) return 'unknown';
  if (days < 1) return 'same-day';
  if (days <= 7) return '1-7d';
  if (days <= 30) return '8-30d';
  return '31d+';
}

export async function reportAccountDeleted(plan: DeletedPlan, days: number | null): Promise<void> {
  const age = days === null ? 'age unknown' : `${days} day${days === 1 ? '' : 's'} old`;
  await Promise.allSettled([
    trackServerEvent('account-deleted', '/app/you', { plan, age: ageBucket(days) }),
    sendTelegramMessage(`🗑 Account deleted · ${PLAN_NAME[plan]} · ${age}`, 'alerts'),
  ]);
}
