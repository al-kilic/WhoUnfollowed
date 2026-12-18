'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { usePathname } from 'next/navigation';
import { X } from 'lucide-react';
import { feedbackSchema, type FeedbackSentiment } from '@ig-tracker/core';
import { getFeedbackWidgetContent } from '@/components/feedbackWidget.content';
import { useSampleStore } from '@/lib/sample/sampleMode';
import { useStudio } from '../StudioContext';
import { NEW_ASK, answered, closed, nextAsk, shown, type Ask } from './feedbackAsk';

// The feedback box on Results (founder, 2026-11-29 and 2026-12-01): a glass
// pill in the corner and a glass panel that opens by itself at most twice, see
// feedbackAsk.ts. A mood and one quick reply are required (they are what we can
// count); the note is optional. Same /api/feedback (DB + Telegram). Never in
// sample mode; once sent, gone for that export (a new export brings the pill
// back, but it no longer opens by itself).
// Rendered into the .studio root through a portal: inside the side column a
// transformed or sticky ancestor trapped the fixed position and clipped it.
const STORE_KEY = 'wu_results_feedback';
const KEEP = 30; // exports remembered per browser

// `auto` is the old once-a-day record: anyone in it has already been asked once.
type Seen = { ask: Ask; sent: Record<string, true>; auto?: Record<string, string> };
// null = storage blocked: then we never show it, since we couldn't keep it from nagging.
const load = (): Seen | null => {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(STORE_KEY) ?? '{}');
    const o = (v && typeof v === 'object' ? v : {}) as Partial<Seen>;
    const asked = o.auto && Object.keys(o.auto).length > 0;
    return { ask: o.ask ?? (asked ? closed(NEW_ASK, 0) : NEW_ASK), sent: o.sent ?? {} };
  } catch { return null; }
};
const save = (fn: (s: Seen) => void) => {
  const s = load();
  if (!s) return;
  fn(s);
  const keys = Object.keys(s.sent);
  for (const old of keys.slice(0, Math.max(0, keys.length - KEEP))) delete s.sent[old];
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

  // Opens by itself when feedbackAsk says so, never over another dialog or the tour.
  useEffect(() => {
    if (!ready || sample || open) return;
    const ask = load()?.ask;
    const next = ask && nextAsk(ask, Date.now());
    if (!next) return;
    let timer: ReturnType<typeof setTimeout>;
    const tryOpen = () => {
      const busy = document.body.classList.contains('tutorial-active') || document.querySelector('[role="dialog"]:not(.s-fbp), [aria-modal="true"]');
      if (busy) { timer = setTimeout(tryOpen, 2000); return; }
      save((x) => { x.ask = shown(x.ask, Date.now()); });
      setOpen(true);
    };
    // Whichever comes first: the wait, or enough profiles opened.
    let visits = 0;
    const onClick = (e: MouseEvent) => {
      if (!(e.target instanceof Element) || !e.target.closest('a.s-ulink')) return;
      visits += 1;
      save((x) => { x.ask = { ...x.ask, clicks: x.ask.clicks + 1 }; });
      if (visits >= next.clicks) { clearTimeout(timer); timer = setTimeout(tryOpen, 800); }
    };
    document.addEventListener('click', onClick, true);
    timer = setTimeout(tryOpen, next.ms);
    return () => { clearTimeout(timer); document.removeEventListener('click', onClick, true); };
  }, [ready, sample, open]);

  const close = useCallback(() => {
    save((x) => { x.ask = closed(x.ask, Date.now()); });
    setOpen(false);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { close(); pill.current?.focus(); } };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, close]);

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
      save((x) => { x.sent[exportKey] = true; x.ask = answered(x.ask); });
      setTimeout(() => { setOpen(false); setReady(false); }, 2200);
    } catch { setStatus('error'); }
  };
  // Opening it from the pill counts as one of the two asks.
  const toggle = () => {
    if (open) { close(); return; }
    save((x) => { x.ask = { ...x.ask, n: Math.max(1, x.ask.n) }; });
    setOpen(true);
  };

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
                <button type="button" className="s-fb-x" onClick={() => { close(); pill.current?.focus(); }} aria-label={c.ariaToggleClose}><X size={14} /></button>
              </div>
              <div className="s-fb-body">
                <div className="s-fb-moods" role="radiogroup" aria-label={c.radioGroupAriaLabel} onKeyDown={(e) => {
                  // Radio-group keys: arrows move and select, Home/End jump to the ends.
                  const n = c.sentiments.length;
                  const cur = c.sentiments.findIndex((x) => x.value === (document.activeElement?.getAttribute('data-v') ?? mood));
                  const next = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? (cur + 1) % n : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? (cur - 1 + n) % n : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : -1;
                  if (next < 0) return;
                  e.preventDefault();
                  setMood(c.sentiments[next]!.value); setReason(null);
                  e.currentTarget.querySelectorAll<HTMLElement>('[role="radio"]')[next]?.focus();
                }}>
                  {c.sentiments.map((s, i) => (
                    <button key={s.value} type="button" role="radio" aria-checked={mood === s.value} data-v={s.value} tabIndex={mood === s.value || (mood === null && i === 0) ? 0 : -1} title={s.label}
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
