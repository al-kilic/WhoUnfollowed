// Telegram has no data processing terms and keeps messages until they are
// deleted by hand, even after a member deletes their account. So notices to
// our Telegram chats carry as little as possible: emails are masked, member
// text stays on our EU server (we say where to read it), and location is a
// country, never a city or an IP address.

// Big mail providers: the domain says nothing about who it is.
const SHARED_DOMAINS = new Set([
  'gmail.com', 'googlemail.com', 'yahoo.com', 'ymail.com', 'outlook.com', 'hotmail.com', 'live.com', 'msn.com',
  'icloud.com', 'me.com', 'mac.com', 'aol.com', 'proton.me', 'protonmail.com', 'pm.me', 'gmx.com', 'gmx.de', 'gmx.net',
  'web.de', 'yandex.com', 'yandex.ru', 'mail.ru', 'qq.com', '163.com', 'naver.com', 'zoho.com', 'fastmail.com', 'tutanota.com',
]);

const dot = '•••';

// "alan@gmail.com" -> "a•••@gmail.com"; "alan@sonmez.co" -> "a•••@s•••.co",
// since a company domain alone can point at one person.
export function maskEmail(email: string): string {
  const at = email.lastIndexOf('@');
  if (at < 1) return dot;
  const local = email.slice(0, at);
  const domain = email.slice(at + 1).toLowerCase();
  const head = `${local[0]}${dot}`;
  if (SHARED_DOMAINS.has(domain)) return `${head}@${domain}`;
  const tld = domain.lastIndexOf('.');
  if (tld < 1) return `${head}@${dot}`;
  return `${head}@${domain[0]}${dot}${domain.slice(tld)}`;
}

// The domain is optional so that a long run without one is consumed once. With
// it required, the search restarts at every character (quadratic time).
const EMAIL_RE = /[A-Za-z0-9._%+-]+(@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,})?/g;

// Masks every email address in a message, so no caller can leak one.
export function redactEmails(text: string): string {
  return text.replace(EMAIL_RE, (m: string, domain?: string) => (domain ? maskEmail(m) : m));
}

// The first characters of an id, enough to find the row in the admin panel.
export function shortId(id: string | number | null | undefined): string {
  return id === null || id === undefined ? '' : `#${String(id).replace(/-/g, '').slice(0, 6)}`;
}

// "DE" -> "🇩🇪 Germany". null for anything that isn't a two-letter code.
export function countryLabel(code: string | null | undefined): string | null {
  const cc = code?.trim().toUpperCase();
  if (!cc || !/^[A-Z]{2}$/.test(cc)) return null;
  const flag = String.fromCodePoint(...[...cc].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));
  let name = cc;
  try { name = new Intl.DisplayNames(['en'], { type: 'region' }).of(cc) ?? cc; } catch { /* keep the code */ }
  return `${flag} ${name}`;
}

// Instead of member-written text: how long it was and where to read it.
export function textPointer(text: string | null | undefined, where: string): string | null {
  const t = text?.trim();
  return t ? `${t.length} characters, read it in ${where}` : null;
}
