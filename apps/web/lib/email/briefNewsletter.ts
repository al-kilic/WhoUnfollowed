import type { AppLocale } from '@/i18n/routing';
import { briefImage, type BriefCards, type BriefIdea, type BriefImages, type BriefNews } from '@/lib/briefCards';
import type { BriefEmailContent } from './proAiContent';
import { escapeHtml } from './templates';

// The weekly brief as a full newsletter in Studio's dark look: near-black page
// with a soft teal glow, frosted "glass" cards (translucent fill, light top
// edge), Geist where the client loads it. Inline-styled tables, with solid
// colors behind every gradient so Outlook and Gmail still read well.

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? 'https://whounfollowed.co';
const FONT = "Geist,-apple-system,BlinkMacSystemFont,'SF Pro Text','Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const D = { bg: '#0a0a0b', glass: '#141416', line: '#26262b', edge: 'rgba(255,255,255,0.16)', ink: '#f3f3f5', dim: '#c9c9d1', mute: '#9d9da8', faint: '#85858f', accent: '#4cc3c8', onAccent: '#06282a', accSoft: '#0f2a2c' };
const GLASS = `background-color:${D.glass};background-image:linear-gradient(180deg,rgba(255,255,255,0.07),rgba(255,255,255,0.015));border:1px solid rgba(255,255,255,0.09);border-top-color:${D.edge};box-shadow:inset 0 1px 0 rgba(255,255,255,0.06),0 18px 40px rgba(0,0,0,0.35);`;
const PLATFORM: Record<string, string> = { instagram: 'Instagram', threads: 'Threads', tiktok: 'TikTok', meta: 'Meta' };
const FORMAT: Record<BriefIdea['format'], [string, string]> = {
  reel: ['#33141f', '#f48fb8'], carousel: ['#142238', '#8ab4ff'], story: ['#221a38', '#b79cff'], photo: ['#2e2611', '#f2c95c'],
  threads: ['#1f1f23', '#e4e4ea'], tiktok: ['#1f1f23', '#e4e4ea'], post: ['#0f2a2c', '#4cc3c8'],
};

// **bold** and [label](https://url) inside escaped text.
export function inlineHtml(text: string): string {
  return escapeHtml(text)
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, (_m, label: string, url: string) => `<a href="${url}" style="color:${D.accent};text-decoration:underline;">${label}</a>`)
    .replace(/\*\*(.+?)\*\*/g, `<strong style="color:${D.ink};">$1</strong>`);
}

// The same photos as the brief page in Studio: this week's topic photos, else the bundled ones.
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const p = (html: string, style = '') => `<p style="margin:0;font-family:${FONT};font-size:15px;line-height:1.65;color:${D.dim};${style}">${html}</p>`;
const glassCard = (inner: string, pad = '20px 22px', extra = '') => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="${GLASS}border-radius:18px;${extra}"><tr><td style="padding:${pad};">${inner}</td></tr></table>`;
const pill = (text: string, bg: string, fg: string) => `<span style="display:inline-block;margin:0 6px 0 0;padding:3px 10px;border-radius:999px;background:${bg};border:1px solid rgba(255,255,255,0.08);font-family:${FONT};font-size:11px;font-weight:600;color:${fg};">${escapeHtml(text)}</span>`;

function sectionHead(n: number, title: string): string {
  return `<tr><td style="padding:36px 4px 12px;">
    <p style="margin:0;font-family:${FONT};font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:${D.accent};">${String(n).padStart(2, '0')}</p>
    <h2 style="margin:4px 0 0;font-family:${FONT};font-size:22px;font-weight:600;letter-spacing:-.02em;line-height:1.25;color:${D.ink};">${escapeHtml(title)}</h2>
  </td></tr>`;
}

function newsItem(item: BriefNews, c: BriefEmailContent, img: string): string {
  const chips = item.platforms.filter((pl) => pl !== 'meta' || item.platforms.length === 1).map((pl) => pill(PLATFORM[pl] ?? pl, 'rgba(255,255,255,0.05)', D.mute)).join('');
  const why = item.why ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:14px;background:${D.accSoft};background-image:linear-gradient(135deg,rgba(76,195,200,0.16),rgba(76,195,200,0.04));border:1px solid rgba(76,195,200,0.22);border-radius:12px;"><tr><td style="padding:12px 14px;">
      ${p(`<strong style="color:${D.accent};">${c.why}</strong> ${inlineHtml(item.why)}`, 'font-size:14px;')}</td></tr></table>` : '';
  const doThis = item.doThis ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:12px;"><tr>
      <td width="3" style="background:${D.accent};border-radius:2px;"></td>
      <td style="padding:2px 0 2px 12px;">${p(`<strong style="color:${D.ink};">${c.doThis}</strong> ${inlineHtml(item.doThis)}`, 'font-size:14px;')}</td></tr></table>` : '';
  const source = item.source ? p(`${c.source} <a href="${item.source.url}" style="color:${D.mute};text-decoration:underline;">${escapeHtml(item.source.label)}</a>`, `margin-top:12px;font-size:12px;color:${D.faint};`) : '';
  const head = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
      <td valign="top">${chips ? `<div style="margin:0 0 10px;">${chips}</div>` : ''}
        <h3 style="margin:0;font-family:${FONT};font-size:17px;font-weight:600;letter-spacing:-.01em;line-height:1.35;color:${D.ink};">${inlineHtml(item.title)}</h3></td>
      <td width="84" valign="top" style="padding-left:14px;"><img src="${img}" width="72" height="90" alt="" style="display:block;width:72px;height:90px;border-radius:12px;border:1px solid rgba(255,255,255,0.12);" /></td>
    </tr></table>`;
  return `<tr><td style="padding:0 0 12px;">${glassCard(`${head}${p(inlineHtml(item.body), 'margin-top:8px;')}${why}${doThis}${source}`)}</td></tr>`;
}

function ideaItem(idea: BriefIdea, c: BriefEmailContent): string {
  const [bg, fg] = FORMAT[idea.format];
  const hook = idea.hook ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:12px;background:rgba(0,0,0,0.25);border:1px solid ${D.line};border-radius:10px;"><tr><td style="padding:10px 12px;">
      <p style="margin:0 0 2px;font-family:${FONT};font-size:10px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:${D.faint};">${c.hook}</p>
      ${p(`&ldquo;${inlineHtml(idea.hook)}&rdquo;`, `font-size:15px;font-weight:500;color:${D.ink};`)}</td></tr></table>` : '';
  return `<tr><td style="padding:0 0 10px;">${glassCard(`${pill(idea.label, bg, fg)}
      ${idea.title ? `<h3 style="margin:10px 0 4px;font-family:${FONT};font-size:16px;font-weight:600;letter-spacing:-.01em;color:${D.ink};">${inlineHtml(cap(idea.title))}</h3>` : ''}
      ${p(inlineHtml(cap(idea.body)), 'font-size:14px;')}${hook}`, '18px 20px')}</td></tr>`;
}

export interface NewsletterOpts { c: BriefEmailContent; seed: string; images?: BriefImages | null | undefined; locale: AppLocale; edition: string; dateLabel: string; openUrl: string; unsubscribeUrl: string | null; preview: string }

// The whole HTML document (its own dark shell, not the light emailLayout).
export function briefNewsletterHtml(cards: BriefCards, o: NewsletterOpts): string {
  const { c } = o;
  const [newsTitle, ideasTitle] = cards.sections;
  const tryTitle = cards.sections.length >= 3 ? cards.sections[cards.sections.length - 1]! : '';
  const unsub = o.unsubscribeUrl ? ` <a href="${o.unsubscribeUrl}" style="color:${D.mute};text-decoration:underline;">${c.unsubscribe}</a>` : '';
  const tryBlock = cards.tryThis ? `<tr><td style="padding:26px 0 0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${D.accSoft};background-image:linear-gradient(135deg,rgba(76,195,200,0.30),rgba(76,195,200,0.06) 60%,rgba(255,255,255,0.03));border:1px solid rgba(76,195,200,0.35);border-radius:20px;box-shadow:inset 0 1px 0 rgba(255,255,255,0.10);"><tr><td style="padding:24px 24px;">
      <p style="margin:0 0 8px;font-family:${FONT};font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:${D.accent};">${escapeHtml(tryTitle)}</p>
      ${p(inlineHtml(cards.tryThis), `font-size:16px;color:${D.ink};`)}
    </td></tr></table></td></tr>` : '';
  return `<!DOCTYPE html>
<html lang="${o.locale}">
<head>
  <meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="color-scheme" content="dark" /><meta name="supported-color-schemes" content="dark" />
  <link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>:root{color-scheme:dark;supported-color-schemes:dark;} body{margin:0;padding:0;background:${D.bg};}</style>
</head>
<body style="margin:0;padding:0;background:${D.bg};">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">${escapeHtml(o.preview)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${D.bg}" style="background-color:${D.bg};background-image:radial-gradient(ellipse 80% 420px at 50% 0%,rgba(76,195,200,0.22),rgba(76,195,200,0) 70%),radial-gradient(ellipse 60% 360px at 100% 55%,rgba(134,173,255,0.08),rgba(0,0,0,0) 70%);background-repeat:no-repeat;">
    <tr><td align="center" style="padding:28px 14px 40px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">
        <tr><td style="padding:0 4px 22px;">
          <a href="${APP_URL}" style="text-decoration:none;display:inline-block;">
            <img src="${APP_URL}/logo.png" width="26" height="26" alt="" style="vertical-align:middle;border-radius:7px;" />
            <span style="vertical-align:middle;margin-left:9px;font-family:${FONT};font-size:16px;font-weight:600;letter-spacing:-.01em;color:${D.ink};">WhoUnfollowed</span>
          </a>
        </td></tr>
        <tr><td style="padding:0 0 4px;">${glassCard(`
          <p style="margin:0;font-family:${FONT};font-size:12px;font-weight:500;color:${D.mute};">${escapeHtml(c.kicker)} &middot; ${escapeHtml(o.dateLabel)}</p>
          <div style="margin:12px 0 0;">${pill(o.edition, D.accSoft, D.accent)}</div>
          <h1 style="margin:14px 0 0;font-family:${FONT};font-size:30px;font-weight:600;line-height:1.15;letter-spacing:-.03em;color:${D.ink};">${inlineHtml(cards.title)}</h1>
          ${cards.lead ? p(inlineHtml(cards.lead), `margin-top:12px;font-size:13px;color:${D.faint};`) : ''}
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:22px;"><tr>
            ${[0, 1, 2].map((i) => `<td width="33%" style="padding:0 ${i < 2 ? 5 : 0}px 0 ${i ? 5 : 0}px;"><img src="${APP_URL}${briefImage(o.images, 'hero', i, o.seed)}" width="172" alt="" style="display:block;width:100%;max-width:172px;height:auto;border-radius:14px;border:1px solid rgba(255,255,255,0.12);" /></td>`).join('')}
          </tr></table>`, '28px 26px', 'border-radius:22px;')}</td></tr>
        ${cards.news.length ? sectionHead(1, newsTitle ?? '') + cards.news.map((n, i) => newsItem(n, c, `${APP_URL}${briefImage(o.images, 'news', i, o.seed)}`)).join('') : ''}
        ${cards.ideas.length ? sectionHead(2, ideasTitle ?? '') + cards.ideas.map((idea) => ideaItem(idea, c)).join('') : ''}
        ${tryBlock}
        <tr><td align="center" style="padding:30px 0 0;">
          <a href="${o.openUrl}" style="display:inline-block;background:${D.accent};color:${D.onAccent};text-decoration:none;font-family:${FONT};font-size:14px;font-weight:600;padding:13px 26px;border-radius:12px;">${c.openStudio}</a>
          ${p(escapeHtml(c.otherEditions), `margin-top:10px;font-size:12px;color:${D.faint};`)}
        </td></tr>
        <tr><td style="padding:30px 4px 0;"><p style="margin:0;padding-top:18px;border-top:1px solid ${D.line};font-family:${FONT};font-size:12px;line-height:1.6;color:${D.faint};">${c.footer}${unsub}</p>
          <p style="margin:10px 0 0;font-family:${FONT};font-size:11px;line-height:1.6;color:#5f5f69;">WhoUnfollowed. Your data stays in your browser. Not affiliated with Instagram, Threads, or Meta.</p></td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

// Plain-text version for clients that don't show HTML.
export function briefNewsletterText(cards: BriefCards, c: BriefEmailContent, openUrl: string): string {
  const strip = (s: string) => s.replace(/\*\*(.+?)\*\*/g, '$1').replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '$1 ($2)');
  const news = cards.news.map((n) => [`* ${n.title}`, strip(n.body), n.why ? `${c.why} ${strip(n.why)}` : '', n.doThis ? `${c.doThis} ${strip(n.doThis)}` : '', n.source ? `${c.source} ${n.source.url}` : ''].filter(Boolean).join('\n'));
  const ideas = cards.ideas.map((i) => `* ${i.label}${i.title ? `, ${i.title}` : ''}: ${strip(i.body)}${i.hook ? `\n  ${c.hook} "${i.hook}"` : ''}`);
  const [newsTitle, ideasTitle] = cards.sections;
  const tryTitle = cards.sections.length >= 3 ? cards.sections[cards.sections.length - 1] : '';
  return [cards.title, cards.lead ?? '', `${newsTitle}\n\n${news.join('\n\n')}`, `${ideasTitle}\n\n${ideas.join('\n')}`, cards.tryThis ? `${tryTitle}\n\n${strip(cards.tryThis)}` : '', `${c.openStudio}: ${openUrl}`].filter(Boolean).join('\n\n');
}
