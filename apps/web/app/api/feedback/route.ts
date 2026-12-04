import { NextResponse } from 'next/server';
import { feedbackSchema } from '@ig-tracker/core';
import { db } from '@/lib/db/index';
import { feedback } from '@/lib/db/schema';
import { validateRequest } from '@/lib/auth/session';
import { sendTelegramMessage, escapeTelegramHtml } from '@/lib/telegram';
import { shortId, textPointer } from '@/lib/telegramPrivacy';
import { sendEmail } from '@/lib/email/send';

const NOTIFY_EMAIL = 'hello@whounfollowed.co';
const esc = (v: string) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Simple in-memory rate limit: max 10 requests per IP per 10 minutes
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT = 10;
const WINDOW_MS  = 10 * 60 * 1000;

function isRateLimited(ip: string): boolean {
  const now   = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  if (entry.count >= RATE_LIMIT) return true;
  entry.count++;
  return false;
}

const SENTIMENT_EMOJI: Record<string, string> = {
  angry: '😠',
  sad: '😞',
  neutral: '😐',
  happy: '🙂',
  delighted: '🤩',
};

export async function POST(req: Request) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
  if (isRateLimited(ip)) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }

  let body: unknown;
  try { body = await req.json(); } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const parsed = feedbackSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
  const { sentiment, reason, comment, page } = parsed.data;

  const { user } = await validateRequest();

  await db.insert(feedback).values({
    userId: user?.id ?? null,
    sentiment,
    reason: reason || null,
    comment: comment || null,
    page,
  });

  // The full feedback goes to our own inbox (reply goes to the member when
  // signed in). Only when there is something written to read.
  if (comment || reason) {
    const rows: [string, string][] = [['Feeling', sentiment], ['Page', page]];
    if (reason) rows.push(['Reason', reason]);
    if (user) rows.push(['From', `${user.email} (account ${shortId(user.id)})`]);
    const text = `${rows.map(([k, v]) => `${k}: ${v}`).join('\n')}${comment ? `\n\nComment:\n${comment}` : ''}`;
    const html = `<p>${rows.map(([k, v]) => `<b>${esc(k)}:</b> ${esc(v)}`).join('<br>')}</p>${comment ? `<p style="white-space:pre-wrap">${esc(comment)}</p>` : ''}`;
    const mail = await sendEmail({ to: NOTIFY_EMAIL, subject: `Feedback ${SENTIMENT_EMOJI[sentiment] ?? ''} ${sentiment}${reason ? ` (${reason})` : ''}`, html, text, ...(user?.email ? { replyTo: user.email } : {}) });
    if (!mail.ok) console.error('[feedback] email notify failed');
  }

  const lines = [
    `${SENTIMENT_EMOJI[sentiment] ?? ''} <b>New feedback</b> (${escapeTelegramHtml(sentiment)})`,
    `Page: ${escapeTelegramHtml(page)}`,
  ];
  if (reason) lines.push(`Reason: ${escapeTelegramHtml(reason)}`);
  // The comment stays in the feedback table; Telegram gets a pointer only.
  if (comment) lines.push(`Comment: ${textPointer(comment, 'your inbox')}`);
  if (user) lines.push(`From: account ${shortId(user.id)}`);

  const notify = await sendTelegramMessage(lines.join('\n'), 'inbox');
  if (!notify.ok) {
    // Non-fatal: the feedback is already saved; just log.
    console.error('[feedback] telegram notify failed:', notify.error);
  }

  return NextResponse.json({ ok: true });
}
