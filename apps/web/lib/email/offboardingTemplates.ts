import 'server-only';
import type { AppLocale } from '@/i18n/routing';
import { localizedPathname } from '@/i18n/localizedPathname';
import { C, emailLayout, escapeHtml, formatDate, type EmailResult } from './templates';
import { getOffboardingEmailContent } from './offboardingContent';

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? 'https://whounfollowed.co';

const p = (text: string, extra = '') => `<p style="margin:0 0 14px;font-size:14.5px;line-height:1.65;color:${C.dim};${extra}">${text}</p>`;
const button = (href: string, label: string) =>
  `<a href="${href}" style="display:inline-block;background:${C.teal};color:#ffffff;text-decoration:none;font-size:14px;font-weight:600;padding:11px 22px;border-radius:10px;">${label}</a>`;

function note(opts: { locale: AppLocale; name: string | null; preview: string; paras: string[]; href: string; label: string }): { html: string; text: string } {
  const c = getOffboardingEmailContent(opts.locale);
  const hi = c.hi(opts.name ? escapeHtml(opts.name) : null);
  const content = `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      <tr><td style="padding:30px 30px 0;">
        ${p(hi, `color:${C.ink};font-weight:600;`)}
        ${opts.paras.map((x) => p(x)).join('')}
      </td></tr>
      <tr><td style="padding:6px 30px 0;">${button(opts.href, opts.label)}</td></tr>
      <tr><td style="padding:24px 30px 28px;">
        <p style="margin:0;font-size:14.5px;line-height:1.5;color:${C.ink};font-weight:600;">${c.sign}</p>
        <p style="margin:0;font-size:13px;line-height:1.5;color:${C.mute};">${c.role}</p>
      </td></tr>
    </table>`;
  const text = `${c.hi(opts.name)}\n\n${opts.paras.join('\n\n')}\n\n${opts.label}: ${opts.href}\n\n${c.sign}\n${c.role}`;
  return { html: emailLayout({ locale: opts.locale, preview: opts.preview, contentHtml: content }), text };
}

// Right after a Pro AI member cancels (access runs to the end of the period).
export function cancelConfirmEmail(opts: { locale: AppLocale; name: string | null; until: Date | null }): EmailResult {
  const c = getOffboardingEmailContent(opts.locale);
  const d = opts.until ? formatDate(opts.until, opts.locale) : '';
  const paras = opts.until ? [c.cancel.done(d), c.cancel.free, c.cancel.ask, c.cancel.undo(d)] : [c.cancel.free, c.cancel.ask];
  const studio = `${APP_URL}${localizedPathname('/app/you', opts.locale)}#billing`;
  return { subject: c.cancel.subject, ...note({ locale: opts.locale, name: opts.name, preview: opts.until ? c.cancel.preview(d) : c.cancel.subject, paras, href: studio, label: c.button }) };
}

// The day Pro AI actually stops.
export function accessEndedEmail(opts: { locale: AppLocale; name: string | null }): EmailResult {
  const c = getOffboardingEmailContent(opts.locale);
  const pricing = `${APP_URL}${localizedPathname('/pricing', opts.locale)}`;
  return { subject: c.ended.subject, ...note({ locale: opts.locale, name: opts.name, preview: c.ended.preview, paras: [c.ended.done, c.ended.kept, c.ended.free, c.ended.ask], href: pricing, label: c.ended.back }) };
}
