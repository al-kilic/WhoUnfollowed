'use client';

import { Sparkles } from 'lucide-react';
import { Link, usePathname } from '@/i18n/navigation';
import { useAuth } from '@/components/AuthProvider';
import { getStudioCoachContent } from './coach/studioCoach.content';
import { getYouContent } from './you/you.content';
import { useStudio } from './StudioContext';
import { showsEarlyOffer } from './earlyOfferPages';

// For people on the old Pro (one-time unlock): they keep what they bought and
// a small gift of coach use; this is the one place that offers Pro AI.
// Opens the upgrade sheet, never on its own. Early Lifetime members (Lifetime
// without the coach) see their own prices and go to their offers in billing.
export function UpgradeProCard({ compact = false }: { compact?: boolean }) {
  const { c, tier, locale, openUpgrade, earlyPrices } = useStudio();
  const { isInsider } = useAuth();
  const path = usePathname();
  if (tier !== 'pro') return null;
  const wrap = compact ? 's-cr' : 's-card s-pad s-row';
  const style = compact ? undefined : { justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 } as const;
  if (isInsider) {
    const u = getStudioCoachContent(locale).usage;
    const p = earlyPrices;
    // No early coupons set yet: no card (the old-Pro text would be wrong here).
    // Today and Settings only, like the note above each page.
    if (!p || !showsEarlyOffer(path)) return null;
    return (
      <div className={wrap} style={style}>
        <span className="s-col" style={{ gap: 2 }}>
          <b style={{ fontWeight: 600, fontSize: 13.5 }}>{u.insiderTitle}</b>
          <span className="s-sub-t" style={{ fontSize: 12.5 }}>{u.insiderBody(`$${p.monthly}`, `$${p.yearly}`)}</span>
        </span>
        <Link href="/app/you#billing" className={`s-btn acc ${compact ? 'xs' : ''}`}><Sparkles size={13} />{u.insiderCta}</Link>
      </div>
    );
  }
  return (
    <div className={compact ? 's-cr' : 's-card s-pad s-row'} style={compact ? undefined : { justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
      <span className="s-col" style={{ gap: 2 }}>
        <b style={{ fontWeight: 600, fontSize: 13.5 }}>{c.upgradePro.title}</b>
        <span className="s-sub-t" style={{ fontSize: 12.5 }}>{getYouContent(locale).upgradeProBody}</span>
      </span>
      <button type="button" className={`s-btn acc ${compact ? 'xs' : ''}`} onClick={() => openUpgrade('coach')}><Sparkles size={13} />{c.upgradePro.cta}</button>
    </div>
  );
}
