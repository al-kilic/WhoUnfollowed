'use server';

import { hash } from '@node-rs/argon2';
import { db } from '@/lib/db/index';
import { users, profiles } from '@/lib/db/schema';
import { count } from 'drizzle-orm';
import { createSession } from '@/lib/auth/session';
import { syncKeyInfo } from '@/lib/sync/salt';
import { MAX_EMAIL_CHARS, MAX_PASSWORD_CHARS } from '@/lib/auth/passwordLimit';
import { checkRateLimit, clientIpFromXff } from '@/lib/auth/rate-limit';
import { isEmailConfigured } from '@/lib/email/send';
import { generateAndSendVerification } from '@/lib/auth/verification';
import { headers } from 'next/headers';
import { hasLocale } from 'next-intl';
import { routing } from '@/i18n/routing';
import { isDisposableEmail } from '@/lib/disposableEmail';
import { enableReminders } from '@/lib/reminders/store';
import { trackServerEvent } from '@/lib/umamiServer';
import { sendTelegramMessage, escapeTelegramHtml } from '@/lib/telegram';
import { countryLabel, shortId } from '@/lib/telegramPrivacy';
import { countryFromTimeZone } from '@/lib/timeZoneCountry';

const ARGON2_OPTIONS = {
  memoryCost: 19456,
  timeCost: 2,
  parallelism: 1,
};

export async function signupAction(formData: FormData) {
  const email = (formData.get('email') as string)?.toLowerCase().trim();
  const password = formData.get('password') as string;

  if (!email || !password) {
    return { error: 'missing_fields' as const };
  }

  if (email.length > MAX_EMAIL_CHARS || password.length > MAX_PASSWORD_CHARS) {
    return { error: 'missing_fields' as const };
  }

  if (isDisposableEmail(email)) {
    return { error: 'disposable_email' as const };
  }

  if (password.length < 8) {
    return { error: 'password_too_short' as const };
  }

  // Hidden form field (see SignupForm), so the verification-code email is
  // sent in the visitor's own locale.
  const localeField = formData.get('locale');
  const locale = hasLocale(routing.locales, localeField) ? localeField : routing.defaultLocale;

  const headersList = await headers();
  const ip = clientIpFromXff(headersList.get('x-forwarded-for'));
  const { allowed } = checkRateLimit(`signup:${ip}`);
  if (!allowed) {
    return { error: 'rate_limited' as const };
  }

  const existing = await db.query.users.findFirst({
    where: (u, { eq }) => eq(u.email, email),
  });

  if (existing) {
    return { error: 'email_taken' as const };
  }

  const passwordHash = await hash(password, ARGON2_OPTIONS);

  // When email is configured, the account starts unverified and must confirm a
  // code. When it isn't (local dev / pre-Resend), mark verified immediately so
  // the account is usable and won't be retroactively gated once email is enabled.
  const emailConfigured = isEmailConfigured();

  const result = await db
    .insert(users)
    .values({ email, passwordHash, emailVerifiedAt: emailConfigured ? null : new Date() })
    .returning({ id: users.id });

  const user = result[0];
  if (!user) return { error: 'create_failed' as const };

  // New accounts start on Free. Pro is granted only by a real Stripe
  // subscription (via the webhook) or an explicit grandfather/comp update.
  await db.insert(profiles).values({ userId: user.id, subscriptionStatus: 'none' });

  // "Remind me every 2 weeks" is ticked by default on the form. These are
  // service reminders about re-checking, not marketing, and every one has a
  // one-click stop. Best-effort: a failure here never blocks the signup.
  if (formData.get('reminders') === 'on') {
    try {
      await enableReminders({ email, source: 'signup', locale, userId: user.id });
    } catch (err) {
      console.error('[signup] enabling reminders failed:', err);
    }
  }

  await createSession(user.id);
  // Server-side, so ad blockers never hide a signup from the funnel.
  void trackServerEvent('account-created', '/signup', { locale });
  // Signup notice to the reports chat (replaces the VPS notify-new-users.sh
  // poller): masked email (by the sender), short id, rough country from the
  // browser's time zone, total accounts. Best-effort, never blocks the signup.
  const tz = formData.get('tz');
  const country = countryLabel(countryFromTimeZone(typeof tz === 'string' ? tz.slice(0, 64) : null));
  void (async () => {
    const [row] = await db.select({ n: count() }).from(users);
    const total = row ? `\nTotal accounts: ${row.n}` : '';
    await sendTelegramMessage(`🆕 <b>New signup</b> ${shortId(user.id)}\n${escapeTelegramHtml(email)}\n${country ?? 'Country unknown'} · ${locale}${total}`, 'reports');
  })().catch(() => null);

  // Create the sync salt now and return it so the client can derive the
  // cloud-sync encryption key from the password before navigating.
  const { saltB64, keyVersion } = await syncKeyInfo(user.id);

  if (emailConfigured) {
    // Best-effort send; the verify page also offers a resend if it didn't arrive.
    await generateAndSendVerification(user.id, email, locale);
    return { ok: true as const, saltB64, keyVersion, needsVerification: true as const };
  }

  return { ok: true as const, saltB64, keyVersion, needsVerification: false as const };
}
