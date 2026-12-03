import { textPointer } from '@/lib/telegramPrivacy';

// Pure formatting for Pro AI cancellation alerts, so it is easy to test.
// Telegram HTML: every value from a member is escaped by the caller's esc.

// cancel_started: picked a reason in Studio's "Before you go" sheet and went
// on to Stripe (they may still not cancel there).
export type ChurnKind = 'cancel_started' | 'cancel_scheduled' | 'cancel_undone' | 'ended' | 'payment_failed' | 'payment_recovered';

export interface ChurnSnapshot {
  interval: string | null; // 'month' | 'year'
  daysSubscribed: number | null;
  daysSinceSignup: number | null;
  setup: 'done' | 'skipped' | 'never';
  goal: string | null; // setup answer key, e.g. 'grow'
  kind: string | null; // setup answer key, e.g. 'creator'
  size: string | null;
  coachSetUp: boolean;
  aiActions: number;
  aiCostUsd: number;
  aiByAction: Record<string, number>;
  lastAiAt: string | null; // ISO
  remindersOn: boolean;
}

// Stripe's cancellation_details.feedback values, in plain words.
const REASON: Record<string, string> = {
  too_expensive: 'Too expensive', missing_features: 'Missing features', switched_service: 'Switched to another service',
  unused: "Didn't use it enough", customer_service: 'Customer service', too_complex: 'Too complicated',
  low_quality: 'Quality was lower than expected', other: 'Other',
};
export const reasonLabel = (r: string | null) => (r ? REASON[r] ?? r : null);

const days = (n: number | null) => (n === null ? '?' : n === 1 ? '1 day' : `${n} days`);

export function churnAlertText(opts: {
  kind: ChurnKind;
  email: string | null;
  snap: ChurnSnapshot;
  reason: string | null;
  comment: string | null;
  accessUntil: string | null; // YYYY-MM-DD
  esc: (s: string) => string;
}): string {
  const { kind, snap: s, esc } = opts;
  const who = opts.email ? esc(opts.email) : 'unknown member';
  const title = {
    cancel_started: `📝 <b>Pro AI cancel started</b> (on Stripe's page now): ${who}`,
    cancel_scheduled: `🔕 <b>Pro AI cancel scheduled</b>: ${who}`,
    ended: `👋 <b>Pro AI ended</b>: ${who}`,
    cancel_undone: `↩️ <b>Pro AI cancel undone</b>: ${who}. Renews again.`,
    payment_failed: `💳 <b>Pro AI renewal payment failed</b>: ${who}. Stripe retries; AI access pauses until it is paid.`,
    payment_recovered: `✅ <b>Pro AI payment recovered</b>: ${who}.`,
  }[kind];
  // Payment changes stay one line; cancellations get the full picture.
  if (kind === 'cancel_started') {
    const r = reasonLabel(opts.reason);
    return [title, `Reason: ${r ? esc(r) : 'not given'}`, ...(opts.comment ? [`Their words: ${textPointer(opts.comment, 'admin (subscription events)')}`] : [])].join('\n');
  }
  if (kind !== 'cancel_scheduled' && kind !== 'ended') return title;

  const lines = [title];
  if (kind === 'cancel_scheduled' && opts.accessUntil) lines.push(`Keeps access until ${opts.accessUntil}`);
  const reason = reasonLabel(opts.reason);
  lines.push(`Reason: ${reason ? esc(reason) : 'not given'}`);
  if (opts.comment) lines.push(`Their words: ${textPointer(opts.comment, 'admin (subscription events)')}`);
  lines.push(`Plan: ${s.interval === 'year' ? 'yearly' : s.interval === 'month' ? 'monthly' : '?'}, subscribed ${days(s.daysSubscribed)}, account ${days(s.daysSinceSignup)} old`);
  const setup = s.setup === 'done'
    ? `done (${[s.kind, s.size, s.goal && `goal ${s.goal}`].filter(Boolean).map((v) => esc(String(v))).join(', ')})`
    : s.setup;
  lines.push(`Setup: ${setup}. Coach set up: ${s.coachSetUp ? 'yes' : 'no'}. Export reminders: ${s.remindersOn ? 'on' : 'off'}`);
  const by = Object.entries(s.aiByAction).sort((a, b) => b[1] - a[1]).map(([a, n]) => `${esc(a)} ${n}`).join(', ');
  lines.push(s.aiActions
    ? `AI used: ${s.aiActions} times (${by}), $${s.aiCostUsd.toFixed(4)} cost, last ${s.lastAiAt ? s.lastAiAt.slice(0, 10) : '?'}`
    : 'AI used: never');
  return lines.join('\n');
}

// Coarse buckets for the analytics event (no emails, no free text).
export function churnEventProps(kind: ChurnKind, s: ChurnSnapshot, reason: string | null): Record<string, string> {
  const d = s.daysSubscribed ?? -1;
  return {
    change: kind,
    interval: s.interval ?? 'unknown',
    tenure: d < 0 ? 'unknown' : d <= 1 ? '0-1d' : d <= 7 ? '2-7d' : d <= 31 ? '8-31d' : d <= 92 ? '1-3m' : '3m+',
    used_ai: s.aiActions === 0 ? 'never' : s.aiActions < 5 ? '1-4' : s.aiActions < 20 ? '5-19' : '20+',
    setup: s.setup,
    coach: s.coachSetUp ? 'yes' : 'no',
    reason: reason ?? 'none',
  };
}
