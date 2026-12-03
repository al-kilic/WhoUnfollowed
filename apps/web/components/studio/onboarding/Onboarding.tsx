'use client';

import '@/styles/onboarding.css';
import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useRouter } from '@/i18n/navigation';
import { useAuth } from '@/components/AuthProvider';
import { holdPendingUpload } from '@/lib/pendingUpload';
import { track } from '@/lib/analytics';
import { useStudio } from '../StudioContext';
import { getOnboardingContent, type CardKey } from './onboarding.content';
import { OnboardingHero } from './OnboardingHero';
import { StepAbout, StepExport, StepWelcome } from './StepsIntro';
import { StepDone, StepFeedback, StepRhythm, StepStart } from './StepsOutro';
import { aboutMissing, CARD_HREF, startCards, toInput, useOnboardingState } from './useOnboarding';

// Studio setup (/app/welcome): a short first-run flow after signing up or
// buying Pro AI. Answers are saved when the member finishes (or picks a start
// page); "Skip for now" saves only the skip. Full screen, over Studio.
export function Onboarding() {
  const { locale, memberProAi } = useStudio();
  const { displayName } = useAuth();
  const router = useRouter();
  const c = getOnboardingContent(locale);
  const [s, set] = useOnboardingState(displayName ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  // Right after checkout the webhook may still be on its way: ?welcome=1
  // means they just bought Pro AI.
  const [justPaid, setJustPaid] = useState(false);
  useEffect(() => { setJustPaid(new URLSearchParams(window.location.search).get('welcome') === '1'); }, []);
  const isPro = memberProAi || justPaid;

  // The page under the overlay stays put.
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, []);

  const post = async (body: unknown) => {
    setBusy(true);
    setError(false);
    const res = await fetch('/api/onboarding', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }).catch(() => null);
    setBusy(false);
    if (!res?.ok) setError(true);
    return !!res?.ok;
  };

  // Leaves setup: a held export opens in the upload box, otherwise the page.
  const leave = (href: string) => {
    if (s.files?.length) {
      holdPendingUpload(s.files);
      router.push('/');
    } else {
      router.replace(href);
    }
    router.refresh();
  };

  const save = async () => {
    const input = toInput(s, locale);
    if (!input) return false;
    const ok = await post(input);
    if (ok) track('onboarding-done', { goal: input.goal, freq: input.freq, export: input.hasExport, pro: isPro });
    return ok;
  };

  const skip = async () => {
    if (busy) return;
    if (await post({ skip: true, locale })) {
      track('onboarding-skip', { step: s.step });
      leave('/app/today');
    }
  };

  const open = async (k: CardKey) => {
    if (busy) return;
    if (await save()) leave(CARD_HREF[k]);
  };

  const first = startCards(isPro, s.goal)[0]!;
  const blocked = (s.step === 1 && aboutMissing(s) > 0) || (s.step === 2 && !s.hasExport);
  const primary = async () => {
    if (blocked || busy) return;
    if (s.step === 5) { if (await save()) set({ step: 6 }); return; }
    if (s.step === 6) { leave(CARD_HREF[first]); return; }
    set({ step: s.step + 1 });
  };
  const label = s.step === 0 ? c.go : s.step === 5 ? c.finish
    : s.step === 6 ? (s.files?.length ? c.seeResults : c.goTo(c.start.cards[first].page)) : c.next;

  const props = { c, s, set, isPro };
  return (
    <div className="ob">
      <div className="ob-bg" aria-hidden="true">
        <span className="ob-blob" style={{ width: 260, height: 260, background: 'var(--ob-b1)', top: -100, right: '8%' }} />
        <span className="ob-blob" style={{ width: 230, height: 230, background: 'var(--ob-b2)', top: 40, left: '-4%', opacity: 0.75 }} />
        <span className="ob-blob" style={{ width: 180, height: 180, background: 'var(--ob-b3)', top: 100, right: '30%', opacity: 0.55 }} />
        <span className="ob-blob" style={{ width: 320, height: 320, background: 'var(--ob-b2)', bottom: -120, right: '-6%', opacity: 0.45 }} />
        <span className="ob-blob" style={{ width: 260, height: 260, background: 'var(--ob-b1)', bottom: '18%', left: '-8%', opacity: 0.35 }} />
      </div>
      <div className="ob-col">
        <OnboardingHero c={c} step={s.step} name={s.name} isPro={isPro} onSkip={s.step < 6 ? skip : null} />
        <div className="ob-body">
          {s.step === 0 && <StepWelcome {...props} />}
          {s.step === 1 && <StepAbout {...props} />}
          {s.step === 2 && <StepExport {...props} />}
          {s.step === 3 && <StepRhythm {...props} />}
          {s.step === 4 && <StepStart {...props} onOpen={open} />}
          {s.step === 5 && <StepFeedback {...props} locale={locale} />}
          {s.step === 6 && <StepDone {...props} />}
        </div>
        {error && <p className="ob-err" role="alert">{c.saveFailed}</p>}
        <div className="ob-foot">
          {s.step >= 2 && s.step <= 5 && <button type="button" className="ob-ghost" onClick={() => set({ step: s.step - 1 })}>{c.back}</button>}
          <button type="button" className="ob-btn main" disabled={blocked || busy} onClick={primary}>
            {label}<ArrowRight size={16} strokeWidth={2.2} />
          </button>
        </div>
      </div>
    </div>
  );
}
