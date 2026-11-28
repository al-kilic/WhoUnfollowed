'use client';

import { useEffect } from 'react';
import type { SnapshotComparison } from '@ig-tracker/core';
import { X } from 'lucide-react';
import { UnfollowerReveal } from '@/components/UnfollowerReveal';
import { getUnfollowerRevealContent } from '@/components/unfollowerReveal.content';
import type { AppLocale } from '@/i18n/routing';

// Shown when a free user uploads a second export: the comparison with their
// last one, mostly blurred, instead of the old "delete or upgrade" dialog.
export function RevealDialog({ comparison, sinceLabel, locale, onContinueFree, onClose, onCheckoutStart }: {
  comparison: SnapshotComparison;
  sinceLabel: string;
  locale: AppLocale;
  onContinueFree: () => void;
  onClose: () => void;
  onCheckoutStart: () => void;
}) {
  const c = getUnfollowerRevealContent(locale);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [onClose]);

  const none = comparison.lostFollowers.length === 0;

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="unfollower-reveal-title" className="rv-dlg">
      <div aria-hidden="true" onClick={onClose} className="rv-scrim" />
      <div className="rv-card">
        <button type="button" onClick={onClose} aria-label={c.close} className="rv-x"><X size={15} /></button>
        <UnfollowerReveal
          lostFollowers={comparison.lostFollowers}
          newFollowersCount={comparison.newFollowers.length}
          sinceLabel={sinceLabel}
          locale={locale}
          placement="reveal"
          onCheckoutStart={onCheckoutStart}
        >
          <div className="rv-foot">
            <button type="button" onClick={onContinueFree} className={`rv-alt${none ? ' go' : ''}`}>{none ? c.noneCta : c.continueFree}</button>
            {!none && <span className="rv-note">{c.continueFreeNote}</span>}
          </div>
        </UnfollowerReveal>
      </div>
    </div>
  );
}
