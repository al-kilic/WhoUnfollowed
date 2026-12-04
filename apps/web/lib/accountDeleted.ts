import { sendTelegramMessage, escapeTelegramHtml } from '@/lib/telegram';
import { reasonLabel } from '@/lib/billing/churnText';
import { trackServerEvent } from '@/lib/umamiServer';

// When someone deletes their account: a server-side Umami event (ad blockers
// can't hide it) and a short Telegram note. The plan, how old the account
// was, the reason they chose to give, and usage counts; never the email or the id, since the member asked for their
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

// What the member chose to tell us on the way out (optional), and how much
// they had used the product: counts only, still no email or id.
export interface DeletedExtra {
  reason: string | null;
  note: string | null;
  setup: 'done' | 'skipped' | 'never';
  aiActions: number;
}

export function deletedAlertText(plan: DeletedPlan, days: number | null, x: DeletedExtra | null, esc: (s: string) => string): string {
  const age = days === null ? 'age unknown' : `${days} day${days === 1 ? '' : 's'} old`;
  const lines = [`🗑 Account deleted · ${PLAN_NAME[plan]} · ${age}`];
  if (x) {
    const r = reasonLabel(x.reason);
    lines.push(`Reason: ${r ? esc(r) : 'not given'}`);
    if (x.note) lines.push(`Their words: “${esc(x.note.slice(0, 500))}”`);
    lines.push(`Setup: ${x.setup}. AI used: ${x.aiActions ? `${x.aiActions} times` : 'never'}`);
  }
  return lines.join('\n');
}

export async function reportAccountDeleted(plan: DeletedPlan, days: number | null, extra: DeletedExtra | null = null): Promise<void> {
  await Promise.allSettled([
    trackServerEvent('account-deleted', '/app/you', { plan, age: ageBucket(days), reason: extra?.reason ?? 'none' }),
    sendTelegramMessage(deletedAlertText(plan, days, extra, escapeTelegramHtml), 'reports'),
  ]);
}
