// @vitest-environment node
import { describe, it, expect, vi } from 'vitest';
vi.mock('server-only', () => ({}));
import { accessEndedEmail, cancelConfirmEmail } from './offboardingTemplates';
import { deletedAlertText } from '@/lib/accountDeleted';

const LOCALES = ['en', 'es', 'pt'] as const;
const all = (m: { subject: string; html: string; text: string }) => `${m.subject} ${m.html} ${m.text}`;

describe('offboarding emails', () => {
  it('cancel note: access date, the way back, escaped name, no em dashes', () => {
    for (const locale of LOCALES) {
      const m = cancelConfirmEmail({ locale, name: 'Jo <i>', until: new Date('2027-01-03T00:00:00Z') });
      expect(m.html).toContain('Jo &lt;i&gt;');
      expect(m.html).toContain('/app/you');
      expect(m.text).toMatch(/2027|3/);
      expect(all(m)).not.toContain('—');
    }
  });
  it('access ended: links to pricing, no em dashes', () => {
    for (const locale of LOCALES) {
      const m = accessEndedEmail({ locale, name: null });
      expect(m.html).toContain('pricing');
      expect(all(m)).not.toContain('—');
    }
  });
});

describe('account deleted alert', () => {
  it('adds the reason and usage, never an email', () => {
    const t = deletedAlertText('pro_ai', 3, { reason: 'too_expensive', note: 'Pricey', setup: 'done', aiActions: 4 }, (s) => s);
    expect(t).toContain('Reason: Too expensive');
    expect(t).toContain('Pricey');
    expect(t).toContain('AI used: 4 times');
    expect(t).not.toContain('@');
  });
  it('stays the short line without extra', () => {
    expect(deletedAlertText('free', null, null, (s) => s)).toBe('🗑 Account deleted · Free · age unknown');
  });
});
