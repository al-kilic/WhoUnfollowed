import { describe, expect, it } from 'vitest';
import { headingId } from './headingId';

// Redirects in next.config.js point merged posts at these ids, so they must stay stable.
describe('headingId', () => {
  it('turns a heading into a stable anchor id', () => {
    expect(headingId('Do "who unfollowed me" apps actually work?')).toBe('do-who-unfollowed-me-apps-actually-work');
    expect(headingId('What Is a Good Follower-to-Following Ratio?')).toBe('what-is-a-good-follower-to-following-ratio');
    expect(headingId('Quick Answers')).toBe('quick-answers');
  });
});
