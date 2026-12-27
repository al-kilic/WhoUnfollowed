'use client';

import { useEffect, useMemo, useState } from 'react';
import { LEFT_CLUES, whyTheyLeft, type LeftClue } from '@ig-tracker/core';
import { Link } from '@/i18n/navigation';
import { useSnapshotList } from '@/hooks/useSnapshots';
import { useStars } from '@/hooks/useStars';
import { useTriage } from '@/hooks/useTriage';
import { snapshotPlatform, triageKeyOf } from '@/lib/platform';
import { useSampleOn } from '@/lib/sample/sampleMode';
import { track, Events } from '@/lib/analytics';
import { useStudio } from '../StudioContext';
import { LockBar } from '../Lock';
import type { RadarData } from './RadarGate';
import { getWhyLeftContent } from './whyLeft.content';
import { WhyLeftRows } from './WhyLeftRows';

export function StudioWhyLeft({ d }: { d: RadarData }) {
  const { locale, hasPro, userId } = useStudio();
  const t = getWhyLeftContent(locale);
  const sample = useSampleOn();
  const saved = useSnapshotList(userId);
  const [clue, setClue] = useState<LeftClue | 'all'>('all');
  const { stars } = useStars(userId, d.platform);
  const { triage, setTriageState } = useTriage(triageKeyOf(d.snapshot));
  const result = useMemo(() => {
    if (!d.previousSnapshot) return null;
    // Exports newer than the one on screen can prove someone never left.
    const later = sample ? [] : saved.map((s) => s.data).filter((s) => snapshotPlatform(s) === d.platform && s.exportedAt > d.snapshot.exportedAt);
    return whyTheyLeft(d.previousSnapshot, d.snapshot, later);
  }, [d.previousSnapshot, d.snapshot, d.platform, saved, sample]);

  useEffect(() => {
    track(Events.whyLeftView, { platform: d.platform, pro: hasPro ? 'yes' : 'no', has_previous: d.previousSnapshot ? 'yes' : 'no' });
  }, [d.platform, hasPro, d.previousSnapshot]);

  if (!result || !d.previousSnapshot) {
    return (
      <section className="s-card s-pad s-col" style={{ gap: 10 }}>
        <h2 style={{ fontSize: 18, margin: 0 }}>{t.needTwoTitle}</h2>
        <p className="s-sub-t" style={{ margin: 0, fontSize: 14, maxWidth: '60ch' }}>{t.needTwoBody}</p>
        <div className="s-row s-why-acts">
          <Link href="/#upload" className="s-btn">{t.upload}</Link>
          <Link href="/how-to-export" className="s-btn sec">{t.howTo}</Link>
        </div>
      </section>
    );
  }

  const date = (s: number) => new Date(s * 1000).toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' });
  // A filter picked for another export or platform may match nobody here.
  const active = clue !== 'all' && result.counts[clue] === 0 ? 'all' : clue;
  const shown = result.left
    .filter((x) => active === 'all' || x.clue === active)
    // Starred people first.
    .sort((a, b) => Number(stars.has(b.account.username)) - Number(stars.has(a.account.username)));

  return (
    <div className="s-col" style={{ gap: 16 }}>
      <section className="s-card s-pad s-col" style={{ gap: 6 }}>
        <span className="s-sub-t">{t.window(date(d.previousSnapshot.exportedAt), date(d.snapshot.exportedAt))}</span>
        <h2 style={{ fontSize: 22, letterSpacing: '-.02em', margin: 0 }}>{result.left.length ? t.total(result.left.length) : t.none}</h2>
        <p className="s-sub-t" style={{ margin: 0, fontSize: 13, maxWidth: '68ch' }}>{t.limits}</p>
        {result.cameBack > 0 && <p className="s-sub-t" style={{ margin: 0, fontSize: 13 }}>{t.cameBack(result.cameBack)}</p>}
      </section>

      {result.left.length > 0 && (
        <>
          <div className="s-why-grid" role="group" aria-label={t.all}>
            {(['all', ...LEFT_CLUES] as const).filter((k) => k === 'all' || result.counts[k] > 0).map((k) => (
              <button key={k} type="button" className="s-card s-why-tile" aria-pressed={active === k} onClick={() => setClue(k)}>
                <b>{(k === 'all' ? result.left.length : result.counts[k]).toLocaleString(locale)}</b>
                <span>{k === 'all' ? t.all : t.clues[k].label}</span>
              </button>
            ))}
          </div>
          {!hasPro && <LockBar feature="history" text={t.lock} count={result.left.length} />}
          <WhyLeftRows key={active} rows={shown} platform={d.platform} locked={!hasPro} stars={stars} triage={triage} onMark={setTriageState} t={t} locale={locale} />
        </>
      )}
    </div>
  );
}
