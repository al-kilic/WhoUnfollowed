'use client';

import { useState } from 'react';
import { AVATARS } from '@/components/home/fx/data';
import { cv } from '@/components/home/cssVars';
import type { FeatureKind, PricingContent } from '@/app/[locale]/pricing/content';

// The Pro AI examples from a made-up account, shown on /pricing and
// /instagram-coach. Styles: the .pu-view rules in styles/pricing.css.
type Sample = PricingContent['sample'];
const FACES = [36, 44, 28, 33];
const POSTS = ['07', '06', '10', '05', '01', '03'];

function Left({ s }: { s: Sample }) {
  return (
    <>
      <p className="pu-count">{s.leftTitle}</p>
      <ul className="pu-left">
        {s.left.map((p, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <li key={p.handle}><img src={AVATARS[FACES[i]! - 1]} alt="" width={44} height={44} loading="lazy" decoding="async" /><span><b>{p.handle}</b>{p.since}</span><em>{s.leftTag}</em></li>
        ))}
      </ul>
    </>
  );
}

// Radar: the follower line with its summer drop, then the ranked fixes.
function Radar({ s }: { s: Sample }) {
  return (
    <>
      <svg className="pu-line-chart" viewBox="0 0 560 110" preserveAspectRatio="none" aria-hidden="true">
        <path className="area" d="M0 78 70 66 140 58 210 50 260 82 330 88 400 70 480 40 560 16V110H0Z" />
        <path className="line" d="M0 78 70 66 140 58 210 50 260 82 330 88 400 70 480 40 560 16" />
      </svg>
      <p className="pu-count">{s.radarTitle}</p>
      <ol className="pu-fixes">{s.fixes.map((f, i) => <li key={f.h}><b>{i + 1}</b><span><strong>{f.h}</strong>{f.p}</span></li>)}</ol>
    </>
  );
}

function Coach({ s }: { s: Sample }) {
  const [n, setN] = useState(0);
  return (
    <>
      <div className="pu-ask">{s.ask.map((a, i) => <button key={a.q} type="button" aria-pressed={i === n} onClick={() => setN(i)}>{a.q}</button>)}</div>
      <div className="pu-answer" aria-live="polite">{s.ask[n]!.a.map((t, i) => <p key={t} style={cv({ '--i': i })}>{t}</p>)}</div>
    </>
  );
}

function Check({ s }: { s: Sample }) {
  return (
    <div className="pu-check">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <div className="pu-photo"><img src="/home/post/ph06.jpg" alt="" loading="lazy" decoding="async" /><span>58</span></div>
      <div className="pu-lines"><small>{s.draftLabel}</small><del>{s.draft}</del><small>{s.betterLabel}</small><b>{s.better}</b></div>
    </div>
  );
}

function Plan({ s }: { s: Sample }) {
  const [n, setN] = useState(0);
  const d = s.plan[n]!;
  return (
    <>
      <div className="pu-days">
        {s.plan.map((p, i) => (
          <button key={p.idea} type="button" aria-pressed={i === n} aria-label={p.kind} onClick={() => setN(i)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/home/post/ph${POSTS[i]}.jpg`} alt="" loading="lazy" decoding="async" /><span>{p.day}</span>
          </button>
        ))}
      </div>
      <div className="pu-idea" aria-live="polite"><small>{d.kind}</small><b>{d.idea}</b></div>
    </>
  );
}

const VIEW: Record<FeatureKind, typeof Left> = { left: Left, radar: Radar, coach: Coach, check: Check, plan: Plan };

export function SampleView({ kind, s }: { kind: FeatureKind; s: Sample }) {
  const View = VIEW[kind];
  return <div className="pu-view"><View s={s} /></div>;
}
