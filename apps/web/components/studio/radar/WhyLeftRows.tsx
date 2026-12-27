'use client';

import { useState } from 'react';
import { ExternalLink, Star, UserX } from 'lucide-react';
import type { LeftAccount } from '@ig-tracker/core';
import type { TriageState } from '@/hooks/useTriage';
import { profileHref, type Platform } from '@/lib/platform';
import { useSampleOn } from '@/lib/sample/sampleMode';
import type { AppLocale } from '@/i18n/routing';
import type { WhyLeftContent } from './whyLeft.content';

const PAGE = 30;

export function WhyLeftRows({ rows, platform, locked, stars, triage, onMark, t, locale }: {
  rows: LeftAccount[]; platform: Platform; locked: boolean; stars: Set<string>; triage: Map<string, TriageState>;
  onMark: (username: string, state: TriageState | null) => void; t: WhyLeftContent; locale: AppLocale;
}) {
  const sample = useSampleOn();
  const [shown, setShown] = useState(PAGE);
  const month = (s: number) => new Date(s * 1000).toLocaleDateString(locale, { month: 'short', year: 'numeric' });

  // Without the plan there are no names on the page, only the shape of a list.
  if (locked) {
    return (
      <section className="s-card s-why-list" aria-hidden="true">
        {rows.slice(0, 4).map((x, i) => (
          <div key={i} className="s-why-row">
            <span className="s-uav">·</span>
            <div className="s-col" style={{ gap: 6, flex: 1 }}><span className="s-why-blur" /><span className="s-sub-t">{t.clues[x.clue].line}</span></div>
          </div>
        ))}
      </section>
    );
  }

  return (
    <section className="s-card s-why-list">
      {rows.slice(0, shown).map(({ account, clue }) => {
        const dead = triage.get(account.username) === 'deactivated';
        return (
          <div key={account.username} className="s-why-row">
            <span className="s-uav" aria-hidden="true">{account.username.slice(0, 1).toUpperCase()}</span>
            <div className="s-col" style={{ gap: 2, flex: 1, minWidth: 0 }}>
              <span className="s-row" style={{ gap: 6, minWidth: 0 }}>
                {sample
                  ? <b>@{account.username}</b>
                  : <a className="s-ulink" href={profileHref(platform, account.username)} target="_blank" rel="noopener noreferrer"><b>@{account.username}</b><ExternalLink size={12} aria-hidden="true" className="s-ulink-ic" /></a>}
                {stars.has(account.username) && <Star size={13} fill="currentColor" aria-label={t.starred} />}
              </span>
              <span className="s-sub-t">{t.clues[clue].line}{account.followedAt ? ` ${t.followed(month(account.followedAt))}.` : ''}{dead ? ` ${t.deactivated}.` : ''}</span>
            </div>
            <button type="button" className={`s-why-mark${dead ? ' on' : ''}`} aria-pressed={dead} aria-label={`${t.markDeactivated}: @${account.username}`} title={t.markDeactivated}
              onClick={() => onMark(account.username, dead ? null : 'deactivated')}>
              <UserX size={16} aria-hidden="true" />
            </button>
          </div>
        );
      })}
      {rows.length > shown && <button type="button" className="s-btn sec" style={{ margin: 12, minHeight: 44 }} onClick={() => setShown((n) => n + PAGE)}>{t.more}</button>}
    </section>
  );
}
