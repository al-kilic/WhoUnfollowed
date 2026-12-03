'use client';

import { useState } from 'react';
import { CalendarDays, CalendarRange, Check, ChevronRight, Mail, Radar, Sparkles, TrendingUp, UserX } from 'lucide-react';
import type { OnboardingFreq } from '@ig-tracker/core';
import { useAuth } from '@/components/AuthProvider';
import type { AppLocale } from '@/i18n/routing';
import type { CardKey, OnboardingContent } from './onboarding.content';
import { startCards, type ObState } from './useOnboarding';

type Props = { c: OnboardingContent; s: ObState; set: (p: Partial<ObState>) => void; isPro: boolean };

// "every other Monday", or null when reminders are off.
export function reminderWhen(c: OnboardingContent, s: ObState): string | null {
  return s.freq === 'off' ? null : c.rhythm.when(s.freq, c.rhythm.days[s.weekday]![1]);
}

export function StepRhythm({ c, s, set }: Props) {
  const r = c.rhythm;
  const when = reminderWhen(c, s);
  return (
    <div className="ob-stack wide">
      <p className="ob-p">{r.intro}</p>
      <fieldset style={{ border: 0, margin: 0, padding: 0 }}>
        <legend className="ob-lab">{r.often}</legend>
        <div className="ob-chips">
          {(Object.keys(r.freqs) as OnboardingFreq[]).map((f) => (
            <button key={f} type="button" className={`ob-chip${s.freq === f ? ' on' : ''}`} aria-pressed={s.freq === f} onClick={() => set({ freq: f })}>
              {s.freq === f && <Check size={14} strokeWidth={3} />}{r.freqs[f]}
            </button>
          ))}
        </div>
      </fieldset>
      {when && (
        <fieldset style={{ border: 0, margin: 0, padding: 0 }}>
          <legend className="ob-lab">{r.which}</legend>
          <div className="ob-days">
            {r.days.map(([short, long], i) => (
              <button key={long} type="button" className={`ob-day${s.weekday === i ? ' on' : ''}`} aria-pressed={s.weekday === i} aria-label={long} onClick={() => set({ weekday: i })}>{short}</button>
            ))}
          </div>
        </fieldset>
      )}
      <div className="ob-row dark"><span className="ob-tile glass"><Mail size={20} /></span><span>{when ? r.line(when) : r.off}</span></div>
      <p className="ob-small">{r.stop}</p>
    </div>
  );
}

const LOOK: Record<CardKey, { icon: typeof TrendingUp; tone: string }> = {
  left: { icon: UserX, tone: 'teal' }, history: { icon: TrendingUp, tone: 'amber' }, radar: { icon: Radar, tone: 'lilac' },
  read: { icon: Sparkles, tone: 'teal' }, people: { icon: UserX, tone: 'amber' }, plan: { icon: CalendarRange, tone: 'lilac' },
};

export function StepStart({ c, s, isPro, onOpen }: Props & { onOpen: (k: CardKey) => void }) {
  const t = c.start;
  return (
    <div className="ob-stack" style={{ gap: 10 }}>
      <p className="ob-p" style={{ marginBottom: 4 }}>{s.goal ? t.hint(c.about.goals[s.goal]) : t.hintNone}</p>
      {startCards(isPro, s.goal).map((k, i) => {
        const { icon: Icon, tone } = LOOK[k];
        return (
          <button key={k} type="button" className={`ob-srow${i === 0 ? ' first' : ''}`} onClick={() => onOpen(k)}>
            <span className={`ob-tile ${tone}`}><Icon size={22} /></span>
            <span style={{ flex: 1, minWidth: 0 }}>
              <span className="ob-srow-t">{t.cards[k].title}{i === 0 && <span className="ob-here">{t.badge}</span>}</span>
              <small>{t.cards[k].body}</small>
            </span>
            <ChevronRight size={18} />
          </button>
        );
      })}
      {!isPro && <p className="ob-small" style={{ marginTop: 4 }}>{t.tease}</p>}
    </div>
  );
}

export function StepFeedback({ c, s, locale }: Props & { locale: AppLocale }) {
  const f = c.feedback;
  const { userEmail } = useAuth();
  const [text, setText] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle');
  const send = async () => {
    if (!text.trim() || state === 'sending') return;
    setState('sending');
    const res = await fetch('/api/site-feedback', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ type: 'idea', message: text.trim(), where: 'Studio setup', locale, ...(userEmail ? { email: userEmail } : {}) }),
    }).catch(() => null);
    setState(res?.ok ? 'sent' : 'failed');
  };
  return (
    <div className="ob-stack" style={{ gap: 16 }}>
      <p className="ob-p">{f.intro}</p>
      <div className="ob-row"><span className="ob-avatar">A</span><span><b style={{ fontSize: 14 }}>{f.who}</b><small>{f.whoSub}</small></span></div>
      {state === 'sent' ? (
        <div className="ob-row ok" role="status"><span className="ob-tile solid"><Check size={20} strokeWidth={2.6} /></span><span>{f.thanks(s.name.trim())}</span></div>
      ) : (
        <div className="ob-stack" style={{ gap: 10 }}>
          <label htmlFor="ob-fb" className="ob-lab" style={{ margin: 0 }}>{f.label}</label>
          <textarea id="ob-fb" className="ob-area" placeholder={f.ph} value={text} maxLength={2000} onChange={(e) => setText(e.target.value)} />
          <button type="button" className="ob-btn sec" disabled={!text.trim() || state === 'sending'} onClick={send}>{state === 'sending' ? f.sending : f.send}</button>
          {state === 'failed' && <p className="ob-small" role="alert" style={{ color: 'var(--bad)' }}>{f.failed}</p>}
        </div>
      )}
      <p className="ob-small">{f.later}</p>
    </div>
  );
}

export function StepDone({ c, s }: Props) {
  const d = c.done;
  const when = reminderWhen(c, s);
  const story = s.files?.length ? d.storyPicked : s.hasExport === 'no' && s.remindTomorrow ? d.storyTomorrow : d.storyLater;
  return (
    <div className="ob-stack" style={{ gap: 12 }}>
      <div className="ob-row"><span className="ob-tile amber"><TrendingUp size={20} /></span><span><b>{d.story}</b><small>{story}</small></span></div>
      <div className="ob-row"><span className="ob-tile lilac"><CalendarDays size={20} /></span><span><b>{d.checkins}</b><small>{when ? d.checkinsOn(when) : d.checkinsOff}</small></span></div>
      <div className="ob-row"><span className="ob-tile teal"><Mail size={20} /></span><span><b>{d.note}</b><small>{d.noteSub}</small></span></div>
    </div>
  );
}
