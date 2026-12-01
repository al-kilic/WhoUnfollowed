'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { usePathname } from 'next/navigation';
import { X } from 'lucide-react';
import { feedbackSchema, type FeedbackSentiment } from '@ig-tracker/core';
import { getFeedbackWidgetContent } from '@/components/feedbackWidget.content';
import { useSampleStore } from '@/lib/sample/sampleMode';
import { useStudio } from '../StudioContext';

// The feedback box on Results (founder, 2026-11-29 and 2026-12-01): a glass
// pill in the corner and a glass panel that opens by itself once per export
// per day (30 seconds on Results or the third profile opened, whichever comes
// first). A mood and one quick reply are required (they are what we can
// count); the note is optional. Same /api/feedback (DB + Telegram). Never in
// sample mode; once sent, gone for that export (a new export brings it back).
// Rendered into the .studio root through a portal: inside the side column a
// transformed or sticky ancestor trapped the fixed position and clipped it.
const STORE_KEY = 'wu_results_feedback';
const AUTO_OPEN_MS = 30_000;
const AUTO_OPEN_VISITS = 3;
const KEEP = 30; // exports remembered per browser

type Seen = { auto: Record<string, string>; sent: Record<string, true> };
const today = () => new Date().toLocaleDateString('en-CA'); // local YYYY-MM-DD
// null = storage blocked: then we never show it, since we couldn't keep it from nagging.
const load = (): Seen | null => {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(STORE_KEY) ?? '{}');
    const o = (v && typeof v === 'object' ? v : {}) as Partial<Seen>;
    return { auto: o.auto ?? {}, sent: o.sent ?? {} };
  } catch { return null; }
};
const save = (fn: (s: Seen) => void) => {
  const s = load();
  if (!s) return;
  fn(s);
  for (const k of ['auto', 'sent'] as const) {
    const keys = Object.keys(s[k]);
    for (const old of keys.slice(0, Math.max(0, keys.length - KEEP))) delete s[k][old];
  }
  try { localStorage.setItem(STORE_KEY, JSON.stringify(s)); } catch { /* storage blocked */ }
};

export function ResultsFeedback({ exportKey }: { exportKey: string }) {
  const { locale } = useStudio();
  const c = getFeedbackWidgetContent(locale);
  const sample = useSampleStore((s) => s.on);
  const page = usePathname();
  const [host, setHost] = useState<HTMLElement | null>(null);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [mood, setMood] = useState<FeedbackSentiment | null>(null);
  const [reason, setReason] = useState<string | null>(null);
  const [comment, setComment] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const pill = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setHost(document.querySelector<HTMLElement>('.studio') ?? document.body);
    const seen = load();
    if (seen && !seen.sent[exportKey]) setReady(true);
  }, [exportKey]);

  // Opens by itself once per export per day, never over another dialog or the tour.
  useEffect(() => {
    if (!ready || sample || load()?.auto[exportKey] === today()) return;
    let timer: ReturnType<typeof setTimeout>;
    const tryOpen = () => {
      const busy = document.body.classList.contains('tutorial-active') || document.querySelector('[role="dialog"]:not(.s-fbp), [aria-modal="true"]');
      if (busy) { timer = setTimeout(tryOpen, 2000); return; }
      save((x) => { x.auto[exportKey] = today(); });
      setOpen(true);
    };
    // Whichever comes first: 30 seconds on Results, or the third profile opened.
    let visits = 0;
    const onClick = (e: MouseEvent) => {
      if (!(e.target instanceof Element) || !e.target.closest('a.s-ulink')) return;
      visits += 1;
      if (visits >= AUTO_OPEN_VISITS) { clearTimeout(timer); timer = setTimeout(tryOpen, 800); }
    };
    document.addEventListener('click', onClick, true);
    timer = setTimeout(tryOpen, AUTO_OPEN_MS);
    return () => { clearTimeout(timer); document.removeEventListener('click', onClick, true); };
  }, [ready, sample, exportKey]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); pill.current?.focus(); } };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  if (!ready || sample || !host) return null;

  const meta = mood ? c.sentiments.find((s) => s.value === mood) : null;
  const canSend = mood !== null && reason !== null && status !== 'sending';
  const send = async () => {
    const body = feedbackSchema.safeParse({ sentiment: mood, reason: reason ?? undefined, comment: comment.trim() || undefined, page });
    if (!body.success) { setStatus('error'); return; }
    setStatus('sending');
    try {
      const r = await fetch('/api/feedback', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body.data) });
      if (!r.ok) throw new Error('failed');
      setStatus('sent');
      save((x) => { x.sent[exportKey] = true; });
      setTimeout(() => { setOpen(false); setReady(false); }, 2200);
    } catch { setStatus('error'); }
  };
  const toggle = () => { save((x) => { x.auto[exportKey] = today(); }); setOpen((o) => !o); };

  return createPortal(
    <>
      <button ref={pill} type="button" className={`s-fbl${open ? ' on' : ''}`} onClick={toggle} aria-expanded={open} aria-label={open ? c.ariaToggleClose : c.ariaToggleOpen}>
        <span aria-hidden="true">{open ? <X size={16} /> : '💬'}</span>{c.pill}
      </button>
      {open && (
        <div className="s-fbp" role="dialog" aria-label={c.dialogAriaLabel}>
          {status === 'sent' ? <p className="s-fb-ok" role="status"><span aria-hidden="true">🙏</span>{c.thanks}</p> : (
            <>
              <div className="s-fb-h">
                <b>{c.howsItGoing}</b>
                <button type="button" className="s-fb-x" onClick={() => setOpen(false)} aria-label={c.ariaToggleClose}><X size={14} /></button>
              </div>
              <div className="s-fb-body">
                <div className="s-fb-moods" role="radiogroup" aria-label={c.radioGroupAriaLabel}>
                  {c.sentiments.map((s) => (
                    <button key={s.value} type="button" role="radio" aria-checked={mood === s.value} title={s.label}
                      className={mood === s.value ? 'on' : undefined} onClick={() => { setMood(s.value); setReason(null); }}>
                      <span aria-hidden="true">{s.emoji}</span><small>{s.label}</small>
                    </button>
                  ))}
                </div>
                {meta && (
                  <div className="s-fb-more" key={meta.value}>
                    <span className="s-fb-l">{c.pickReason}</span>
                    <div className="s-fb-reasons">
                      {meta.reasons.map((r) => (
                        <button key={r} type="button" className={reason === r ? 'on' : undefined} aria-pressed={reason === r} onClick={() => setReason(reason === r ? null : r)}>{r}</button>
                      ))}
                    </div>
                    <textarea className="s-fb-c" rows={2} maxLength={1000} value={comment} onChange={(e) => setComment(e.target.value)} placeholder={c.commentPlaceholder} aria-label={c.commentPlaceholder} />
                  </div>
                )}
                {status === 'error' && <span className="s-fb-err" role="alert">{c.errorMessage}</span>}
              </div>
              <button type="button" className="s-fb-send" onClick={() => void send()} disabled={!canSend}>{status === 'sending' ? c.sending : c.sendFeedback}</button>
            </>
          )}
        </div>
      )}
    </>,
    host,
  );
}
