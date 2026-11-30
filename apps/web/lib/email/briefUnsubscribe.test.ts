import { describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));
vi.mock('@/lib/db/index', () => ({ db: {} }));

const { briefUnsubscribeToken, verifyBriefToken } = await import('./briefUnsubscribe');
const { briefEmail } = await import('./proAiTemplates');

const ID = '3f2b8c1e-9a4d-4e7b-8c2a-1d5e6f7a8b9c';
const SECRET = 'test-secret';

describe('brief unsubscribe token', () => {
  it('round-trips the member id', () => {
    const t = briefUnsubscribeToken(ID, SECRET);
    expect(t).toMatch(/^b1\./);
    expect(verifyBriefToken(t ?? '', SECRET)).toBe(ID);
  });

  it('rejects a tampered id, a wrong secret and junk', () => {
    const t = briefUnsubscribeToken(ID, SECRET) ?? '';
    const other = '00000000-0000-4000-8000-000000000000';
    expect(verifyBriefToken(t.replace(ID, other), SECRET)).toBeNull();
    expect(verifyBriefToken(t, 'other-secret')).toBeNull();
    expect(verifyBriefToken('b1.not-a-uuid.abc', SECRET)).toBeNull();
    expect(verifyBriefToken('', SECRET)).toBeNull();
  });

  it('gives no token without a secret', () => {
    expect(briefUnsubscribeToken(ID, undefined)).toBeNull();
    expect(verifyBriefToken('b1.x.y', undefined)).toBeNull();
  });
});

describe('brief email', () => {
  it('tags the button with UTMs and adds unsubscribe link + one-click headers', () => {
    const token = briefUnsubscribeToken(ID, SECRET);
    const e = briefEmail({ date: '2026-11-23', locale: 'en', token });
    expect(e.html).toContain('?utm_source=brief&utm_medium=email&utm_campaign=brief-2026-11-23');
    expect(e.html).toContain('/unsubscribe?t=');
    expect(e.html).toContain('k=brief');
    expect(e.text).toContain('Stop the weekly brief: ');
    expect(e.headers?.['List-Unsubscribe']).toMatch(/^<https:\/\/.+\/api\/reminders\/unsubscribe\?t=b1\./);
    expect(e.headers?.['List-Unsubscribe-Post']).toBe('List-Unsubscribe=One-Click');
  });

  it('uses the localized unsubscribe page', () => {
    const e = briefEmail({ date: '2026-11-23', locale: 'es', token: briefUnsubscribeToken(ID, SECRET) });
    expect(e.html).toContain('/es/unsubscribe?t=');
    expect(e.html).toContain('Dejar el resumen semanal');
  });
});
