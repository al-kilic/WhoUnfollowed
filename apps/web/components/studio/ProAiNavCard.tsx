'use client';

import { ArrowRight, Sparkles } from 'lucide-react';
import { useStudio } from './StudioContext';

// Sidebar card for visitors and free accounts: what Pro AI adds, in one
// line. The sheet opens only on click. Old Pro and early Lifetime members get
// UpgradeProCard instead; Pro AI members see neither.
export function ProAiNavCard({ onNavigate }: { onNavigate?: (() => void) | undefined }) {
  const { c, tier, hasProAi, openUpgrade } = useStudio();
  if (hasProAi || (tier !== 'anon' && tier !== 'free')) return null;
  return (
    <button type="button" className="s-cr s-procard" onClick={() => { onNavigate?.(); openUpgrade('coach'); }}>
      <b className="s-row" style={{ gap: 6, fontSize: 13 }}><Sparkles size={13} />{c.proCard.title}<ArrowRight size={13} className="s-procard-go" /></b>
      <span className="s-sub-t" style={{ fontSize: 12.5 }}>{c.proCard.body}</span>
    </button>
  );
}
