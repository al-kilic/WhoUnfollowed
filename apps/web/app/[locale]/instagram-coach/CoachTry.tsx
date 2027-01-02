'use client';

import { useState, type ReactNode } from 'react';
import { Ic } from '@/components/home/icons';
import { SampleView } from '@/components/pro/SampleView';
import type { PricingContent } from '../pricing/content';
import type { CoachTryContent } from './coachTry.content';

type Tab = keyof CoachTryContent['tabs'];
const TABS: Tab[] = ['ask', 'create', 'remind'];

// Ask, create, reminders: the coach is more than a chat, so the first thing
// people can try shows all three (founder, 2027-01-02).
export function CoachTry({ t, sample }: { t: CoachTryContent; sample: PricingContent['sample'] }) {
  const [tab, setTab] = useState<Tab>('ask');
  const [hook, setHook] = useState(0);
  const pane = (k: Tab, view: ReactNode) => <div className={k === tab ? 'on' : undefined}><p className="cp-try">{t.titles[k]}</p>{view}</div>;
  return (
    <div className="cp-panel pu-coach-c cp-box">
      <div className="cp-tabs">
        {TABS.map((k) => <button key={k} type="button" aria-pressed={k === tab} onClick={() => setTab(k)}>{t.tabs[k]}</button>)}
      </div>
      {/* All three share one grid cell, so the box keeps its height. */}
      <div className="cp-panes">
      {pane('ask', <SampleView kind="coach" s={sample} />)}
      {pane('create', (
        <div className="cp-create">
          <div className="cp-hooks">
            {t.hooks.map((h, i) => <button key={h} type="button" aria-pressed={i === hook} onClick={() => setHook(i)}>{h}</button>)}
          </div>
          <div className="cp-post" aria-live="polite">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/home/post/ph06.jpg" alt="" width={96} height={120} decoding="async" />
            <p><b>{t.hooks[hook]}</b> {t.caption}</p>
          </div>
        </div>
      ))}
      {pane('remind', (
        <ul className="cp-rem">
          {t.reminders.map((r) => <li key={r.t}><span><Ic n={r.icon} s={19} /></span><div><b>{r.t}</b>{r.b}</div><em>{r.when}</em></li>)}
        </ul>
      ))}
      </div>
    </div>
  );
}
