import { describe, it, expect } from 'vitest';
import { churnAlertText, churnEventProps, type ChurnSnapshot } from './churnText';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const snap: ChurnSnapshot = {
  interval: 'month', daysSubscribed: 3, daysSinceSignup: 9, setup: 'done', goal: 'grow', kind: 'creator', size: '1k',
  coachSetUp: true, aiActions: 7, aiCostUsd: 0.0421, aiByAction: { chat: 5, read: 2 }, lastAiAt: '2026-12-02T10:00:00Z', remindersOn: true,
};

describe('churnAlertText', () => {
  it('a scheduled cancel shows who, why, how long and how they used it', () => {
    const t = churnAlertText({ kind: 'cancel_scheduled', email: 'a@b.co', snap, reason: 'too_expensive', comment: 'Too <much>', accessUntil: '2027-01-03', esc });
    expect(t).toContain('a@b.co');
    expect(t).toContain('Keeps access until 2027-01-03');
    expect(t).toContain('Reason: Too expensive');
    expect(t).toContain('Their words: 10 characters, read it in admin (subscription events)');
    expect(t).not.toContain('much');
    expect(t).toContain('monthly, subscribed 3 days, account 9 days old');
    expect(t).toContain('Setup: done (creator, 1k, goal grow). Coach set up: yes. Export reminders: on');
    expect(t).toContain('AI used: 7 times (chat 5, read 2), $0.0421 cost, last 2026-12-02');
    expect(t).not.toContain('—');
  });

  it('says plainly when nothing was used or said', () => {
    const t = churnAlertText({ kind: 'ended', email: null, snap: { ...snap, aiActions: 0, aiByAction: {}, setup: 'never' }, reason: null, comment: null, accessUntil: null, esc });
    expect(t).toContain('Reason: not given');
    expect(t).toContain('AI used: never');
    expect(t).toContain('Setup: never');
  });

  it('payment changes stay one line', () => {
    expect(churnAlertText({ kind: 'payment_failed', email: 'a@b.co', snap, reason: null, comment: null, accessUntil: null, esc }).split('\n')).toHaveLength(1);
  });
});

describe('churnEventProps', () => {
  it('uses coarse buckets only, no email or free text', () => {
    expect(churnEventProps('cancel_scheduled', snap, 'unused')).toEqual({ change: 'cancel_scheduled', interval: 'month', tenure: '2-7d', used_ai: '5-19', setup: 'done', coach: 'yes', reason: 'unused' });
  });
});

describe('cancel started (Before you go sheet)', () => {
  it('names the reason and their words, short', () => {
    const t = churnAlertText({ kind: 'cancel_started', email: 'a@b.co', snap, reason: 'missing_features', comment: 'Needs TikTok', accessUntil: null, esc });
    expect(t).toContain('cancel started');
    expect(t).toContain('Reason: Missing features');
    expect(t).toContain('Their words: 12 characters');
    expect(t).not.toContain('TikTok');
    expect(t.split('\n')).toHaveLength(3);
  });
});
