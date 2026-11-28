'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { MessageCircle, X } from 'lucide-react';
import { feedbackSchema, type FeedbackSentiment } from '@ig-tracker/core';
import { getFeedbackWidgetContent } from '@/components/feedbackWidget.content';
import { useSampleStore } from '@/lib/sample/sampleMode';
import { useStudio } from '../StudioContext';

// The feedback box on Results, like the old results page had (founder,
// 2026-11-29): a small button in the corner, and a box that opens by itself
// once, a while after real results load. A mood and one quick reply are
// required (they are what we can count); the note is optional. Same
// /api/feedback (DB + Telegram). Never in sample mode; gone for good once sent.
const DONE_KEY = 'wu_results_feedback_done';
const AUTO_KEY = 'wu_results_feedback_auto';
const AUTO_OPEN_MS = 60_000;

const read = (k: string) => { try { return localStorage.getItem(k); } catch { return '1'; } };
const mark = (k: string) => { try { localStorage.setItem(k, '1'); } catch { /* storage blocked */ } };

export function ResultsFeedback() {
  const { locale } = useStudio();
  const c = getFeedbackWidgetContent(locale);
  const sample = useSampleStore((s) => s.on);
  const page = usePathname();
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [mood, setMood] = useState<FeedbackSentiment | null>(null);
  const [reason, setReason] = useState<string | null>(null);
  const [comment, setComment] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  useEffect(() => { if (!read(DONE_KEY)) setReady(true); }, []);

  // Opens by itself once per browser, never over another dialog or the tour.
  useEffect(() => {
    if (!ready || sample || read(AUTO_KEY)) return;
    let timer: ReturnType<typeof setTimeout>;
    const tryOpen = () => {
      const busy = document.body.classList.contains('tutorial-active') || document.querySelector('[role="dialog"]:not(.s-fbp), [aria-modal="true"]');
      if (busy) { timer = setTimeout(tryOpen, 2000); return; }
      mark(AUTO_KEY);
      setOpen(true);
    };
    timer = setTimeout(tryOpen, AUTO_OPEN_MS);
    return () => clearTimeout(timer);
  }, [ready, sample]);

  if (!ready || sample) return null;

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
      mark(DONE_KEY);
      setTimeout(() => { setOpen(false); setReady(false); }, 2200);
    } catch { setStatus('error'); }
  };
  const toggle = () => { mark(AUTO_KEY); setOpen((o) => !o); };

  return (
    <>
      <button type="button" className="s-fbl" onClick={toggle} aria-expanded={open} aria-label={open ? c.ariaToggleClose : c.ariaToggleOpen}>
        {open ? <X size={18} /> : <MessageCircle size={19} />}
      </button>
      {open && (
        <div className="s-card s-fb s-fbp" role="dialog" aria-label={c.dialogAriaLabel}>
          {status === 'sent' ? <p className="s-fb-ok" role="status">{c.thanks}</p> : (
            <>
              <div className="s-fb-h">
                <b>{c.howsItGoing}</b>
                <button type="button" className="s-fb-x" onClick={() => setOpen(false)} aria-label={c.ariaToggleClose}><X size={14} /></button>
              </div>
              <div className="s-fb-moods" role="radiogroup" aria-label={c.radioGroupAriaLabel}>
                {c.sentiments.map((s) => (
                  <button key={s.value} type="button" role="radio" aria-checked={mood === s.value} title={s.label}
                    className={mood === s.value ? 'on' : undefined} onClick={() => { setMood(s.value); setReason(null); }}>
                    <span aria-hidden="true">{s.emoji}</span><small>{s.label}</small>
                  </button>
                ))}
              </div>
              {meta && (
                <div className="s-col s-fb-more">
                  <span className="s-sub-t">{c.pickReason}</span>
                  <div className="s-fb-reasons">
                    {meta.reasons.map((r) => (
                      <button key={r} type="button" className={`s-chip2${reason === r ? ' on' : ''}`} aria-pressed={reason === r} onClick={() => setReason(r)}>{r}</button>
                    ))}
                  </div>
                  {reason && <textarea className="s-fb-c" rows={2} maxLength={1000} value={comment} onChange={(e) => setComment(e.target.value)} placeholder={c.commentPlaceholder} aria-label={c.commentPlaceholder} />}
                </div>
              )}
              {status === 'error' && <span className="s-fb-err" role="alert">{c.errorMessage}</span>}
              <button type="button" className="s-btn acc wide" onClick={() => void send()} disabled={!canSend}>{status === 'sending' ? c.sending : c.sendFeedback}</button>
            </>
          )}
        </div>
      )}
    </>
  );
}
