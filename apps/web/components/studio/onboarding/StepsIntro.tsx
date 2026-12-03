'use client';

import { useRef, useState, type DragEvent } from 'react';
import { CalendarDays, Check, Clock, FileArchive, ShieldCheck, TrendingUp, Upload, UserRound } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import type { OnboardingInput } from '@ig-tracker/core';
import type { OnboardingContent } from './onboarding.content';
import { aboutMissing, type ObState } from './useOnboarding';

type Props = { c: OnboardingContent; s: ObState; set: (p: Partial<ObState>) => void; isPro: boolean };

export function StepWelcome({ c, isPro }: Props) {
  const icons = [<UserRound key="u" size={20} />, <TrendingUp key="t" size={20} />, <CalendarDays key="c" size={20} />];
  const tones = ['teal', 'amber', 'lilac'];
  return (
    <div className="ob-stack">
      <p className="ob-p lg">{isPro ? c.welcome.bodyPro : c.welcome.bodyFree}</p>
      {c.welcome.rows.map(([t, sub], i) => (
        <div key={t} className="ob-row"><span className={`ob-tile ${tones[i]}`}>{icons[i]}</span><span><b>{t}</b><small>{sub}</small></span></div>
      ))}
      <p className="ob-privacy"><ShieldCheck size={18} /><span>{c.welcome.privacy}</span></p>
    </div>
  );
}

function Chips<K extends string>({ label, options, value, onPick }: { label: string; options: Record<K, string>; value: K | null; onPick: (k: K) => void }) {
  return (
    <fieldset style={{ border: 0, margin: 0, padding: 0 }}>
      <legend className="ob-lab">{label}</legend>
      <div className="ob-chips">
        {(Object.keys(options) as K[]).map((k) => (
          <button key={k} type="button" className={`ob-chip${value === k ? ' on' : ''}`} aria-pressed={value === k} onClick={() => onPick(k)}>
            {value === k && <Check size={14} strokeWidth={3} />}{options[k]}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function StepAbout({ c, s, set, isPro }: Props) {
  const a = c.about;
  const missing = aboutMissing(s);
  return (
    <div className="ob-stack wide">
      <p className="ob-p">{isPro ? a.hintPro : a.hintFree}</p>
      <div>
        <label htmlFor="ob-name" className="ob-lab">{a.name} <span>{a.optional}</span></label>
        <input id="ob-name" className="ob-input" placeholder={a.namePh} value={s.name} maxLength={40} autoComplete="given-name" onChange={(e) => set({ name: e.target.value })} />
      </div>
      <Chips<OnboardingInput['kind']> label={a.kind} options={a.kinds} value={s.kind} onPick={(kind) => set({ kind })} />
      <Chips<OnboardingInput['niche']> label={a.niche} options={a.niches} value={s.niche} onPick={(niche) => set({ niche })} />
      <Chips<OnboardingInput['size']> label={a.size} options={a.sizes} value={s.size} onPick={(size) => set({ size })} />
      <Chips<OnboardingInput['goal']> label={a.goal} options={a.goals} value={s.goal} onPick={(goal) => set({ goal })} />
      {missing > 0 && <p className="ob-small ob-center" aria-live="polite">{missing === 1 ? a.oneLeft : a.left(4 - missing)}</p>}
    </div>
  );
}

export function StepExport({ c, s, set }: Props) {
  const t = c.story;
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setOver(false);
    const files = [...e.dataTransfer.files];
    if (files.length) set({ files });
  };
  const fileLabel = s.files?.length ? (s.files.length === 1 ? s.files[0]!.name : `${s.files.length} files`) : null;
  return (
    <div className="ob-stack">
      <p className="ob-p">{t.intro}</p>
      <button type="button" className={`ob-opt${s.hasExport === 'yes' ? ' on' : ''}`} aria-pressed={s.hasExport === 'yes'} onClick={() => set({ hasExport: 'yes' })}>
        <span className="ob-tile teal"><Upload size={20} /></span><span><b>{t.yes}</b><small>{t.yesSub}</small></span><span className="ob-radio" />
      </button>
      <button type="button" className={`ob-opt${s.hasExport === 'no' ? ' on' : ''}`} aria-pressed={s.hasExport === 'no'} onClick={() => set({ hasExport: 'no' })}>
        <span className="ob-tile amber"><Clock size={20} /></span><span><b>{t.no}</b><small>{t.noSub}</small></span><span className="ob-radio" />
      </button>
      {s.hasExport === 'yes' && (
        <div className={`ob-drop${over ? ' over' : ''}`} onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={onDrop}>
          <FileArchive size={30} />
          {fileLabel ? <span className="ob-file"><Check size={16} />{fileLabel}</span> : <b>{t.drop}</b>}
          {fileLabel && <span className="ob-small">{t.picked}</span>}
          <button type="button" className="ob-btn sec sm" onClick={() => input.current?.click()}>{fileLabel ? t.change : t.choose}</button>
          <input ref={input} type="file" hidden multiple accept=".zip,application/zip,application/x-zip-compressed,.json,application/json"
            onChange={(e) => { const files = [...(e.target.files ?? [])]; e.target.value = ''; if (files.length) set({ files }); }} />
        </div>
      )}
      {s.hasExport === 'no' && (
        <>
          <div className="ob-steps">
            <ol>{t.steps.map((step, i) => <li key={step}><span className="ob-num">{i + 1}</span><span>{step}</span></li>)}</ol>
            <Link href="/how-to-export" target="_blank">{t.guide}</Link>
          </div>
          <button type="button" className="ob-tog" role="switch" aria-checked={s.remindTomorrow} onClick={() => set({ remindTomorrow: !s.remindTomorrow })}>
            <span><b>{t.remind}</b><small>{t.remindSub}</small></span>
            <span className={`ob-sw${s.remindTomorrow ? ' on' : ''}`}><i /></span>
          </button>
        </>
      )}
      {!s.hasExport && <p className="ob-small ob-center">{t.pick}</p>}
    </div>
  );
}
