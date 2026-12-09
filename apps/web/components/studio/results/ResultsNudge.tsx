'use client';

import { Lock, Sparkles } from 'lucide-react';
import { track, Events } from '@/lib/analytics';
import { useSeenOnce } from '@/hooks/useSeenOnce';
import { useStudio } from '../StudioContext';

// Phones and tablets only (CSS hides it on wide screens, where the side column
// with the same offer sits next to the list). On a phone that column comes
// after the whole list, so free members never reached the one thing Pro AI
// adds here: who left. Same look as a lock bar; the click opens the one
// upgrade sheet. Counted when it is on screen, so the hidden desktop copy
// never counts.
export function ResultsNudge({ text, cta, count }: { text: string; cta: string; count?: number | undefined }) {
  const { c, openUpgrade } = useStudio();
  const ref = useSeenOnce<HTMLDivElement>(() => track(Events.offerView, { placement: 'studio-results-top' }));
  return (
    <div ref={ref} className="s-lockbar s-rnudge">
      <Lock size={16} />
      <span style={{ flex: '1 1 200px' }}>{text}</span>
      <button type="button" className="s-btn xs acc" onClick={() => openUpgrade('history', count)}>
        <Sparkles size={14} />{cta}<span className="s-sr"> · {c.plan.proAi}</span>
      </button>
    </div>
  );
}
