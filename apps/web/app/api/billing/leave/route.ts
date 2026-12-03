import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { leaveReasonSchema } from '@ig-tracker/core';
import { validateRequest } from '@/lib/auth/session';
import { checkRateLimit } from '@/lib/auth/rate-limit';
import { db } from '@/lib/db/index';
import { profiles } from '@/lib/db/schema';
import { churnSnapshot, recordSubscriptionEvent } from '@/lib/billing/churn';
import { churnAlertText, churnEventProps } from '@/lib/billing/churnText';
import { sendTelegramMessage, escapeTelegramHtml } from '@/lib/telegram';
import { trackServerEvent } from '@/lib/umamiServer';

// "Before you go" (Studio > You > billing): the reason a Pro AI member gave
// just before Stripe's cancel page. Stored with a usage snapshot, sent to the
// sales chat, counted in analytics. Never blocks cancelling: the page opens
// Stripe whatever this answers.
export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const { user } = await validateRequest();
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  if (!checkRateLimit(`leave:${user.id}`).allowed) return NextResponse.json({ error: 'busy' }, { status: 429 });
  const parsed = leaveReasonSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'invalid' }, { status: 400 });
  const profile = await db.query.profiles.findFirst({ where: eq(profiles.userId, user.id), columns: { stripeSubscriptionId: true } });
  if (!profile?.stripeSubscriptionId) return NextResponse.json({ error: 'no_subscription' }, { status: 404 });

  const { reason, note } = parsed.data;
  const comment = note || null;
  const snap = await churnSnapshot(user.id);
  await recordSubscriptionEvent({ userId: user.id, kind: 'cancel_started', snap, reason, comment });
  await sendTelegramMessage(churnAlertText({ kind: 'cancel_started', email: user.email, snap, reason, comment, accessUntil: null, esc: escapeTelegramHtml }), 'sales').catch(() => null);
  void trackServerEvent('cancel-started', '/app/you', churnEventProps('cancel_started', snap, reason));
  return NextResponse.json({ ok: true });
}
