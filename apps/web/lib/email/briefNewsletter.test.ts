import { describe, expect, it } from 'vitest';
import { readFileSync } from 'fs';
import path from 'path';
import { briefEmail } from './proAiTemplates';
import { inlineHtml } from './briefNewsletter';

const md = readFileSync(path.join(__dirname, '../../content/briefs/2026-12-07/photo-video.en.md'), 'utf8');

describe('brief newsletter email', () => {
  it('puts the whole edition in the email', () => {
    const e = briefEmail({ date: '2026-12-07', locale: 'en', token: 't', edition: { id: 'photo-video', name: 'Photography and video', markdown: md, images: { hero: ['/briefs/2026-12-07/photo-hero-0.jpg'], news: ['/briefs/2026-12-07/photo-ai-labels.jpg'] } } });
    expect(e.subject).toMatch(/^Weekly brief: AI labels reach photos/);
    expect(e.html).toContain('Why it matters:');
    expect(e.html).toContain('Photography and video');
    expect(e.html).toContain('Raw to final, nothing generated');
    expect(e.html).toContain('https://creators.instagram.com/blog/evolving-our-approach-to-labeling-ai-generated-content');
    expect(e.html).toContain('k=brief');
    expect(e.headers?.['List-Unsubscribe']).toBeTruthy();
    expect(e.text).toContain('Do this:');
    expect(e.html).toContain('/briefs/2026-12-07/photo-hero-0.jpg');
    expect(e.html).toContain('/briefs/2026-12-07/photo-ai-labels.jpg');
    expect(e.html).toMatch(/https:\/\/[^"]+\/home\/post\/ph\d\d\.jpg/); // the rest fall back to the bundled photos
  });

  it('falls back to the short notice without an edition', () => {
    const e = briefEmail({ date: '2026-12-07', locale: 'en' });
    expect(e.html).toContain("This week's brief is out");
  });

  it('escapes text and keeps only https links', () => {
    expect(inlineHtml('<b>x</b> **y** [s](https://a.b/c)')).toBe('&lt;b&gt;x&lt;/b&gt; <strong style="color:#f3f3f5;">y</strong> <a href="https://a.b/c" style="color:#4cc3c8;text-decoration:underline;">s</a>');
    expect(inlineHtml('[s](javascript:alert(1))')).not.toContain('<a');
  });
});
