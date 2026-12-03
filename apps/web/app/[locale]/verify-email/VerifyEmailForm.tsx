'use client';

import { track } from '@/lib/analytics';
import { useActionState, useRef, useState, useTransition } from 'react';
import { localizedPathname } from '@/i18n/localizedPathname';
import { verifyEmailAction, resendVerificationAction } from './actions';
import { AuthShell, AuthField, AuthError, AuthButton } from '@/components/auth/AuthShell';
import { T } from '@/components/landing/tokens';
import { getVerifyEmailContent, type VerifyEmailErrorCode } from './content';
import type { AppLocale } from '@/i18n/routing';

export function VerifyEmailForm({ email, locale }: { email: string; locale: AppLocale }) {
  const c = getVerifyEmailContent(locale);
  const [resendMsg, setResendMsg] = useState<string | null>(null);
  const [resending, startResend] = useTransition();
  const [code, setCode] = useState('');
  const formRef = useRef<HTMLFormElement>(null);

  const [state, action, pending] = useActionState(
    async (_prev: unknown, formData: FormData) => {
      const res = await verifyEmailAction(formData);
      if (res && 'ok' in res && res.ok) {
        // Signup completes here: count it, then into Studio.
        track('signup');
        // A full load, not a client navigation: nothing cached from before
        // verification can send the visitor back here (see actions.ts).
        window.location.replace(localizedPathname('/app/welcome', locale));
      }
      return res;
    },
    null,
  );

  const errorCode = state && 'error' in state ? (state.error as VerifyEmailErrorCode) : null;
  const error = errorCode ? c.errors[errorCode] : null;

  function handleResend() {
    setResendMsg(null);
    startResend(async () => {
      const res = await resendVerificationAction(locale);
      setResendMsg(
        res && 'ok' in res && res.ok
          ? c.resendSuccess
          : (res && 'error' in res ? c.errors[res.error as VerifyEmailErrorCode] : c.errors.send_failed),
      );
    });
  }

  return (
    <AuthShell
      title={c.title}
      subtitle={c.subtitleTemplate(email)}
    >
      <form ref={formRef} action={action} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* No maxLength: a pasted " 123456" (email apps often add a space)
            would be cut to " 12345" before it could be cleaned. Keep digits
            only, and send the form once all 6 are there. */}
        <AuthField
          label={c.codeLabel}
          id="code"
          name="code"
          inputMode="numeric"
          autoComplete="one-time-code"
          required
          placeholder="000000"
          hint={c.codeHint}
          value={code}
          onChange={(e) => {
            const digits = e.target.value.replace(/\D/g, '').slice(0, 6);
            setCode(digits);
            if (digits.length === 6 && digits !== code && !pending) queueMicrotask(() => formRef.current?.requestSubmit());
          }}
        />

        {error && <AuthError>{error}</AuthError>}

        <AuthButton pending={pending}>{pending ? c.verifying : c.verifyEmail}</AuthButton>
      </form>

      <p className="a-spam">{c.spamHint}</p>

      <div style={{ marginTop: 14, textAlign: 'center', fontSize: 13, color: T.inkDim }}>
        {c.didntGetIt}{' '}
        <button
          type="button"
          onClick={handleResend}
          disabled={resending}
          style={{
            background: 'none',
            border: 'none',
            padding: 0,
            color: T.tealMid,
            fontWeight: 600,
            cursor: resending ? 'default' : 'pointer',
            opacity: resending ? 0.6 : 1,
          }}
        >
          {resending ? c.resending : c.resendCode}
        </button>
        {resendMsg && <div style={{ marginTop: 8, color: T.inkMute }}>{resendMsg}</div>}
      </div>
    </AuthShell>
  );
}
