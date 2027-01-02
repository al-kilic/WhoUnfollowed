import { describe, expect, it } from 'vitest';
import { isPrivatePath } from './replayPrivacy';

describe('isPrivatePath', () => {
  it('covers Studio, results and the other member pages in every locale', () => {
    for (const p of ['/app', '/app/you', '/es/app/ask', '/pt/results', '/results', '/diff', '/welcome', '/account', '/coach/memory', '/dashboard', '/history', '/settings', '/verify-email', '/es/verify-email']) {
      expect(isPrivatePath(p)).toBe(true);
    }
  });

  it('leaves public pages alone', () => {
    for (const p of ['/', '/es', '/pricing', '/blog/who-unfollowed-me', '/applications', '/es/pricing', '/privacy', '/threads', '/results-guide']) {
      expect(isPrivatePath(p)).toBe(false);
    }
  });
});
