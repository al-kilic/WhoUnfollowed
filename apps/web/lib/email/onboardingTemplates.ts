import 'server-only';
import type { AppLocale } from '@/i18n/routing';
import { localizedPathname } from '@/i18n/localizedPathname';
import { C, emailLayout, escapeHtml, type EmailResult } from './templates';
import { getOnboardingEmailContent } from './onboardingContent';

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? 'https://whounfollowed.co';

const p = (text: string, extra = '') => `<p style="margin:0 0 14px;font-size:14.5px;line-height:1.65;color:${C.dim};${extra}">${text}</p>`;
const button = (href: string, label: string) =>
  `<a href="${href}" style="display:inline-block;background:${C.teal};color:#ffffff;text-decoration:none;font-size:14px;font-weight:600;padding:11px 22px;border-radius:10px;">${label}</a>`;

// The welcome note from Alan, once per account, when setup is finished or
// skipped. Written as a personal note: replies go straight to Alan.
export function welcomeEmail(opts: { name: string | null; proAi: boolean; locale: AppLocale }): EmailResult {
  const c = getOnboardingEmailContent(opts.locale).welcome;
  const studio = `${APP_URL}${localizedPathname('/app/today', opts.locale)}`;
  const hi = c.hi(opts.name ? escapeHtml(opts.name) : null);
  const plan = opts.proAi ? c.pro : c.free;
  const content = `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      <tr><td style="padding:30px 30px 0;">
        ${p(hi, `color:${C.ink};font-weight:600;`)}
        ${p(c.intro)}
        ${p(plan)}
        ${p(c.reply)}
      </td></tr>
      <tr><td style="padding:6px 30px 0;">${button(studio, c.button)}</td></tr>
      <tr><td style="padding:24px 30px 28px;">
        <p style="margin:0;font-size:14.5px;line-height:1.5;color:${C.ink};font-weight:600;">${c.sign}</p>
        <p style="margin:0;font-size:13px;line-height:1.5;color:${C.mute};">${c.role}</p>
      </td></tr>
    </table>`;
  const text = `${c.hi(opts.name)}\n\n${c.intro}\n\n${plan}\n\n${c.reply}\n\n${c.button}: ${studio}\n\n${c.sign}\n${c.role}`;
  return { subject: c.subject, html: emailLayout({ locale: opts.locale, preview: c.preview, contentHtml: content }), text };
}

// The one "did Instagram send your export?" email, the day after setup.
export function exportNudgeEmail(opts: { locale: AppLocale }): EmailResult {
  const c = getOnboardingEmailContent(opts.locale).nudge;
  const add = `${APP_URL}${localizedPathname('/', opts.locale)}#drop`;
  const guide = `${APP_URL}${localizedPathname('/how-to-export', opts.locale)}`;
  const steps = c.steps
    .map((s, n) => `<tr><td style="padding:0 0 8px;font-size:14px;line-height:1.55;color:${C.dim};"><strong style="color:${C.teal};">${n + 1}.</strong> ${s}</td></tr>`)
    .join('');
  const content = `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      <tr><td style="padding:30px 30px 0;">
        <h1 style="margin:0 0 8px;font-size:21px;font-weight:600;color:${C.ink};">${c.title}</h1>
        ${p(c.body)}
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${steps}</table>
      </td></tr>
      <tr><td style="padding:10px 30px 0;">${button(add, c.button)}</td></tr>
      <tr><td style="padding:20px 30px 0;">${p(`${c.waiting} <a href="${guide}" style="color:${C.teal};">${c.guide}</a>`, 'font-size:13px;')}</td></tr>
      <tr><td style="padding:0 30px 26px;"><p style="margin:0;font-size:11.5px;line-height:1.6;color:${C.mute};">${c.footer}</p></td></tr>
    </table>`;
  const text = `${c.title}\n\n${c.body}\n\n${c.steps.map((s, n) => `${n + 1}. ${s}`).join('\n')}\n\n${c.button}: ${add}\n\n${c.waiting} ${c.guide}: ${guide}\n\n${c.footer}`;
  return { subject: c.subject, html: emailLayout({ locale: opts.locale, preview: c.preview, contentHtml: content }), text };
}
