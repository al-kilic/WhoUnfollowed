'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import { Bell, Check, Compass, FileArchive, MessageCircle, Sparkles } from 'lucide-react';
import type { OnboardingContent } from './onboarding.content';

// The liquid-glass header: brand pill and skip, then a frosted card with the
// step's title, one icon in a glass orb, and the progress bar.
export function OnboardingHero({ c, step, name, isPro, onSkip }: {
  c: OnboardingContent; step: number; name: string; isPro: boolean; onSkip: (() => void) | null;
}) {
  const n = name.trim();
  const h = c.hero;
  const [eyebrow, title] = ({
    0: isPro ? h.welcomePro : h.welcomeFree,
    1: [c.stepOf(1), h.about],
    2: [c.stepOf(2), n ? h.story(n) : h.storyNoName],
    3: [c.stepOf(3), h.rhythm],
    4: [c.stepOf(4), n ? h.start(n) : h.startNoName],
    5: [c.stepOf(5), h.first],
    6: [h.doneEyebrow, n ? h.done(n) : h.doneNoName],
  } as Record<number, [string, string]>)[step] ?? ['', ''];
  // Screen readers and keyboards land on the new title at every step.
  const titleRef = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    titleRef.current?.focus();
  }, [step]);

  const orb = step === 1 ? (n ? n[0]!.toUpperCase() : '?')
    : step === 2 ? <FileArchive size={26} /> : step === 3 ? <Bell size={26} /> : step === 4 ? <Compass size={26} />
    : step === 5 ? <MessageCircle size={26} /> : step === 6 ? <Check size={28} strokeWidth={2.4} /> : <Sparkles size={26} />;

  return (
    <header className="ob-hero">
      <div className="ob-top">
        <div className="ob-pill ob-brand">
          <Image src="/logo.png" alt="" width={26} height={26} />
          <span>{c.studio}</span>
          {isPro && <span className="ob-badge">{c.proAi}</span>}
        </div>
        {onSkip && <button type="button" className="ob-pill ob-skip" onClick={onSkip}>{c.skip}</button>}
      </div>
      <div className="ob-glass">
        <div className="ob-glass-row">
          <div style={{ flex: 1, minWidth: 0 }}>
            <span className="ob-eyebrow">{eyebrow}</span>
            <h1 ref={titleRef} tabIndex={-1} className="ob-title">{title}</h1>
          </div>
          <div className="ob-orb" aria-hidden="true">{orb}</div>
        </div>
        {step >= 1 && step <= 5 && (
          <div className="ob-segs" aria-hidden="true">
            {[1, 2, 3, 4, 5].map((i) => <span key={i} className={`ob-seg${i <= step ? ' on' : ''}`} />)}
          </div>
        )}
      </div>
    </header>
  );
}
