'use server';

import { headers } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { validateRequest } from '@/lib/auth/session';
import { checkRateLimit, clientIpFromXff } from '@/lib/auth/rate-limit';
import { verifyEmailCode, generateAndSendVerification } from '@/lib/auth/verification';
import type { AppLocale } from '@/i18n/routing';
import { trackServerEvent } from '@/lib/umamiServer';

export async function verifyEmailAction(formData: FormData) {
  const { user } = await validateRequest();
  if (!user) return { error: 'session_expired' as const };

  const code = (formData.get('code') as string)?.replace(/\D/g, '').trim();
  if (!code || code.length !== 6) {
    return { error: 'invalid_code_format' as const };
  }

  const ip = clientIpFromXff((await headers()).get('x-forwarded-for'));
  // Per account too: many addresses must not get many guesses at one code.
  if (!checkRateLimit(`verify:${ip}`).allowed || !checkRateLimit(`verify-user:${user.id}`).allowed) {
    return { error: 'rate_limited' as const };
  }

  const res = await verifyEmailCode(user.id, code);
  if (!res.ok) return { error: 'invalid_or_expired_code' as const };
  // While unverified, the browser may have prefetched Studio, whose layout then
  // redirected to /verify-email. Unlike login and signup, verifying sets no
  // cookie, so that cached redirect survived: /app -> /verify-email -> /app...
  // looped (a blank page for up to a minute, until the cache expired; seen in
  // prod 2026-12-03). Revalidating drops the browser's cached pages.
  revalidatePath('/', 'layout');
  void trackServerEvent('email-verified', '/verify-email');
  return { ok: true as const };
}

export async function resendVerificationAction(locale: AppLocale) {
  const { user } = await validateRequest();
  if (!user) return { error: 'session_expired' as const };

  const ip = clientIpFromXff((await headers()).get('x-forwarded-for'));
  const { allowed } = checkRateLimit(`resend:${ip}`);
  if (!allowed) {
    return { error: 'rate_limited' as const };
  }

  const res = await generateAndSendVerification(user.id, user.email, locale);
  if (!res.ok) return { error: 'send_failed' as const };
  return { ok: true as const };
}
