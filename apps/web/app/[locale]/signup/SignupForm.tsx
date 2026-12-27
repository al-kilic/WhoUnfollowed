'use client';

import { track } from '@/lib/analytics';
import { useActionState } from 'react';
import { Link, useRouter } from '@/i18n/navigation';
import { signupAction } from './actions';
import { deriveAndStoreSyncKey } from '@/lib/syncKey';
import { AuthShell, AuthField, AuthError, AuthButton } from '@/components/auth/AuthShell';
import { T } from '@/components/landing/tokens';
import { getSignupContent, type SignupErrorCode } from './content';
import type { AppLocale } from '@/i18n/routing';

export function SignupForm({ locale }: { locale: AppLocale }) {
  const c = getSignupContent(locale);
  const router = useRouter();
  const [state, action, pending] = useActionState(
    async (_prev: unknown, formData: FormData) => {
      const password = (formData.get('password') as string) ?? '';
      // Only the time zone name (e.g. Europe/Berlin), turned into a country
      // for our signup notice; never stored.
      try { formData.set('tz', Intl.DateTimeFormat().resolvedOptions().timeZone); } catch { /* optional */ }
      const res = await signupAction(formData);
      if (res && 'ok' in res && res.ok) {
        // Derive + cache the cloud-sync key from the password, then navigate.
        try {
          await deriveAndStoreSyncKey(password, res.saltB64, res.keyVersion);
        } catch {
          // sync key derivation must never block signup
        }
        // replace (not push) so Back can't return to the signup form.
        if ('needsVerification' in res && res.needsVerification) {
          router.replace('/verify-email');
        } else {
          // Signed up and verified in one go: straight into Studio setup.
          track('signup');
          router.replace('/app/welcome');
        }
      }
      return res;
    },
    null,
  );

  const errorCode = state && 'error' in state ? (state.error as SignupErrorCode) : null;
  const error = errorCode ? c.errors[errorCode] : null;

  return (
    <AuthShell
      title={c.title}
      subtitle={c.subtitle}
      footer={
        <>
          {c.alreadyHavePre}{' '}
          <Link href="/login" style={{ color: T.tealMid, fontWeight: 600, textDecoration: 'none' }}>
            {c.logIn}
          </Link>
        </>
      }
    >
      <div style={{ marginBottom: 20, padding: '14px 16px', borderRadius: 12, background: T.surface1, border: `1px solid ${T.border1}`, display: 'flex', alignItems: 'flex-start', gap: 8 }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={T.tealLight} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: 2 }}>
          <polyline points="20 6 9 17 4 12" />
        </svg>
        <span style={{ fontSize: 13, color: T.ink, fontWeight: 500, lineHeight: 1.45 }}>
          {c.csvBullet}
        </span>
      </div>

      <form action={action} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <input type="hidden" name="locale" value={locale} />
        <AuthField label={c.emailLabel} id="email" name="email" type="email" required autoComplete="email" />
        <AuthField
          label={c.passwordLabel}
          id="password"
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          hint={c.passwordHint}
        />

        <label htmlFor="reminders" style={{ display: 'flex', alignItems: 'flex-start', gap: 10, cursor: 'pointer' }}>
          <input id="reminders" name="reminders" type="checkbox" defaultChecked style={{ marginTop: 3, accentColor: T.tealMid, width: 16, height: 16, flexShrink: 0 }} />
          <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <span style={{ fontSize: 13.5, color: T.ink, fontWeight: 500, lineHeight: 1.4 }}>{c.remindersLabel}</span>
            <span style={{ fontSize: 12, color: T.inkMute, lineHeight: 1.45 }}>{c.remindersHint}</span>
          </span>
        </label>

        {error && <AuthError>{error}</AuthError>}

        <AuthButton pending={pending}>{pending ? c.creatingAccount : c.createAccount}</AuthButton>
      </form>
    </AuthShell>
  );
}
