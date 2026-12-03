import { describe, it, expect } from 'vitest';
import { exportNudgeEmail, welcomeEmail } from './onboardingTemplates';

const LOCALES = ['en', 'es', 'pt'] as const;

describe('Studio setup emails', () => {
  it('welcome: greets by name (escaped), Pro AI and Free differ, no em dashes', () => {
    for (const locale of LOCALES) {
      const pro = welcomeEmail({ name: 'Ana <b>', proAi: true, locale });
      const free = welcomeEmail({ name: null, proAi: false, locale });
      expect(pro.html).toContain('Ana &lt;b&gt;');
      expect(pro.html).not.toContain('<b>,');
      expect(pro.text).not.toEqual(free.text);
      for (const m of [pro, free]) {
        expect(m.subject + m.html + m.text).not.toContain('—');
        expect(m.html).toContain('/app/today');
      }
    }
  });

  it('export nudge: links to the upload box and the guide, no em dashes', () => {
    for (const locale of LOCALES) {
      const m = exportNudgeEmail({ locale });
      expect(m.html).toContain('#drop');
      expect(m.html).toContain('how-to-export');
      expect(m.subject + m.html + m.text).not.toContain('—');
    }
  });
});
