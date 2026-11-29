'use client';

import { useEffect, useMemo, useState } from 'react';
import { detectDeltaExport, type ParsedSnapshot } from '@ig-tracker/core';
import { ChevronDown, Info, TriangleAlert, X } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { PLATFORM_NAME, snapshotPlatform } from '@/lib/platform';
import { useStudio } from '../StudioContext';
import { getResultsContent } from './results.content';

// Lives in the Results side column. The lists are the platform's own export,
// so deactivated accounts show up and a short range or scheduled export
// leaves people out. It slides in after a few seconds with one shine sweep,
// collapsed to a one-line title; the why opens on click. A partial export
// shows at once. Hidden for good for this one export once dismissed.
const keyOf = (s: ParsedSnapshot) => `wu-xnote:${snapshotPlatform(s)}:${s.exportedAt}`;
const DELAY_MS = 12_000;

export function ResultsExportNote({ snapshot, previous }: { snapshot: ParsedSnapshot; previous?: ParsedSnapshot | undefined }) {
  const { locale } = useStudio();
  const t = getResultsContent(locale).exportNote;
  const app = PLATFORM_NAME[snapshotPlatform(snapshot)];
  const partial = useMemo(() => detectDeltaExport(snapshot, previous).isDelta, [snapshot, previous]);
  const key = keyOf(snapshot);
  const [hidden, setHidden] = useState(true);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    setOpen(false);
    let dismissed = false;
    try { dismissed = localStorage.getItem(key) === '1'; } catch { /* show it */ }
    if (dismissed) { setHidden(true); return; }
    if (partial) { setHidden(false); return; }
    setHidden(true);
    const id = window.setTimeout(() => setHidden(false), DELAY_MS);
    return () => window.clearTimeout(id);
  }, [key, partial]);
  if (hidden) return null;
  const hide = () => { setHidden(true); try { localStorage.setItem(key, '1'); } catch { /* shown again next visit */ } };
  return (
    <section className={`s-xnote s-xnote-side${partial ? ' warn' : ''}`} aria-labelledby="xnote-h">
      <div className="s-xnote-head">
        <span className="s-xnote-ic" aria-hidden="true">{partial ? <TriangleAlert size={15} /> : <Info size={15} />}</span>
        <button type="button" className="s-xnote-tog" aria-expanded={open} aria-controls="xnote-b" onClick={() => setOpen((v) => !v)}>
          <span id="xnote-h" className="s-xnote-t">{partial ? t.partialTitle : t.title}</span>
          <span className="s-xnote-teaser">{t.teaser(app)}</span>
          <span className="s-xnote-more">{t.why}<ChevronDown size={14} aria-hidden="true" /></span>
        </button>
        <button type="button" className="s-xnote-x" aria-label={t.dismiss} title={t.dismiss} onClick={hide}><X size={14} /></button>
      </div>
      {open && (
        <div id="xnote-b" className="s-xnote-body">
          <p className="s-xnote-lead">{t.source(app)} {partial ? t.partial : t.info}</p>
          <ul className="s-xnote-why">
            {t.reasons.map((r) => <li key={r.label}><b>{r.label}</b><span>{r.detail(app)}</span></li>)}
          </ul>
          <div className="s-xnote-acts"><Link href="/how-to-export">{t.how}</Link></div>
        </div>
      )}
    </section>
  );
}
