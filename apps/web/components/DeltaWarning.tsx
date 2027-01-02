'use client';

import { useState } from 'react';
import { AlertTriangle, ArrowRight, Info } from 'lucide-react';
import type { DeltaReason } from '@ig-tracker/core';
import { REPLAY_MASK } from '@/lib/replayPrivacy';
import '@/styles/reveal.css';
import type { DeltaWarningContent } from './deltaWarning.content';

const INSTAGRAM_EXPORT_URL = 'https://accountscenter.instagram.com/info_and_permissions/dyi/';

interface Props {
  reasons: DeltaReason[];
  followerCount: number;
  followingCount: number;
  onReExport: () => void;
  onNewAccount: () => void;
  onProceedAnyway: () => void;
  // Opens the sample account (a partial export can't be shown honestly).
  onSample?: () => void;
  content: DeltaWarningContent;
}

function reasonText(reason: DeltaReason, followerCount: number, followingCount: number, c: DeltaWarningContent): string {
  switch (reason) {
    case 'small_counts':
      return (followerCount === 1 ? c.reasons.smallCountsOne : c.reasons.smallCounts)
        .replace('{followers}', String(followerCount))
        .replace('{following}', String(followingCount));
    case 'all_recent_timestamps':
      return c.reasons.allRecent;
    case 'massive_count_drop':
      return c.reasons.massiveDrop;
    case 'limited_date_range':
      return c.reasons.limitedDateRange.replace('{followers}', followerCount.toLocaleString());
  }
}

// Renders an alternating [plain, bold, plain, bold, ...] copy array.
function Rich({ parts }: { parts: string[] }) {
  return <>{parts.map((part, i) => (i % 2 === 1 ? <strong key={i}>{part}</strong> : <span key={i}>{part}</span>))}</>;
}

export function DeltaWarning({ reasons, followerCount, followingCount, onReExport, onNewAccount, onProceedAnyway, onSample, content }: Props) {
  // A short date range is a different mistake from an incremental export, so
  // it gets its own heading and explanation (unless an incremental signal
  // also fired, which is the stronger explanation).
  const dateRangeOnly = reasons.includes('limited_date_range')
    && !reasons.includes('small_counts') && !reasons.includes('all_recent_timestamps');
  const c: DeltaWarningContent = dateRangeOnly ? { ...content, ...content.dateRange } : content;
  const [showDismissOptions, setShowDismissOptions] = useState(false);
  const [showTip, setShowTip] = useState(false);

  return (
    <div className="rv-dlg" role="dialog" aria-modal="true" aria-labelledby="delta-title">
      <div className="rv-scrim" aria-hidden="true" />
      <div className="rv-card" style={{ maxWidth: 500 }}>
        <div className="rv">
          <div className="rv-head">
            <span className="rv-badge warn"><AlertTriangle size={12} aria-hidden="true" />{c.topLabel}</span>
            <h2 id="delta-title" className="rv-title">
              {c.headingPrefix} <span className="rv-hl">{c.headingHighlight}</span>
              <button type="button" className="rv-info" aria-expanded={showTip} aria-label={c.headingHighlight} onClick={() => setShowTip((v) => !v)}><Info size={15} /></button>
            </h2>
            {showTip && <p className="rv-tip"><Rich parts={c.tip} /><strong>{c.allTime}</strong>{c.tipAfter}</p>}
            <p className="rv-body"><Rich parts={c.body} /></p>
          </div>

          <div className="rv-box warn">
            <span className="rv-lab">{c.whyLabel}</span>
            {reasons.map((r) => <span key={r} className={`rv-txt ${REPLAY_MASK}`}>{reasonText(r, followerCount, followingCount, c)}</span>)}
          </div>

          <div className="rv-box">
            <span className="rv-lab">{c.whatLabel}</span>
            <ol className="rv-steps">
              <li><Rich parts={c.step1} /></li>
              <li>{c.step2} <span className="rv-pill">{c.allTime}</span></li>
              <li>{c.step3}</li>
            </ol>
            {dateRangeOnly && <p className="rv-txt" style={{ margin: '6px 0 0' }}><Rich parts={content.dateRange.fast} /></p>}
          </div>

          <div className="rv-cta">
            <button type="button" className="rv-buy" onClick={() => { window.open(INSTAGRAM_EXPORT_URL, '_blank', 'noopener,noreferrer'); onReExport(); }}>
              <ArrowRight size={15} aria-hidden="true" />{c.cta} <span className="rv-pill on">{c.allTime}</span>
            </button>
            {dateRangeOnly && onSample && <button type="button" className="rv-opt" style={{ justifyContent: 'center' }} onClick={onSample}>{content.dateRange.sample}</button>}
            {!showDismissOptions ? (
              <button type="button" className="rv-alt" onClick={() => setShowDismissOptions(true)}>{c.notIncremental}</button>
            ) : (
              <div className="rv-box">
                <span className="rv-lab">{c.chooseWhy}</span>
                <button type="button" className="rv-opt" onClick={onNewAccount}>{c.newAccount}</button>
                <button type="button" className="rv-opt" onClick={onProceedAnyway}>{c.proceedAnyway}</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
