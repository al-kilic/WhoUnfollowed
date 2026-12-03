'use client';

import { useState } from 'react';
import { Dialog } from '@base-ui/react/dialog';
import { Check, X } from 'lucide-react';
import { leaveReasons, type LeaveReason } from '@ig-tracker/core';
import { openBillingPortal } from '@/lib/billingPortalClient';
import { track } from '@/lib/analytics';
import { useStudio } from '../StudioContext';
import { getLeaveContent } from './leave.content';

// "Before you go": one optional tap for the reason and an optional note,
// what stays on Free, then Stripe's own cancel page. "Keep my plan" is as
// easy as leaving; no offers, no timers.
export function CancelSheet({ open, onClose, until }: { open: boolean; onClose: () => void; until: string | null }) {
  const { locale, portal } = useStudio();
  const l = getLeaveContent(locale);
  const [reason, setReason] = useState<LeaveReason | null>(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const keep = () => {
    track('cancel-kept', { reason: reason ?? 'none' });
    onClose();
  };
  const go = async () => {
    setBusy(true);
    setFailed(false);
    // Best effort: the reason never stands between them and cancelling.
    await fetch('/api/billing/leave', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ reason, note, locale }),
    }).catch(() => null);
    if (!(await openBillingPortal(locale))) { setBusy(false); setFailed(true); }
  };

  return (
    <Dialog.Root open={open} onOpenChange={(o) => { if (!o) keep(); }}>
      <Dialog.Portal container={portal}>
        <Dialog.Backdrop className="s-scrim" />
        <Dialog.Popup className="s-sheet s-leave">
          <div className="s-b">
            <div className="s-row" style={{ justifyContent: 'space-between' }}>
              <Dialog.Title style={{ fontSize: 20, fontWeight: 600, letterSpacing: '-.02em', margin: 0 }}>{l.title}</Dialog.Title>
              <Dialog.Close aria-label={l.close} className="s-btn sec xs"><X size={14} /></Dialog.Close>
            </div>
            <Dialog.Description className="s-sub-t" style={{ margin: 0 }}>{l.body}</Dialog.Description>
            <fieldset className="s-leave-set">
              <legend className="s-lab">{l.why}</legend>
              <div className="s-leave-reasons">
                {leaveReasons.map((r) => (
                  <button key={r} type="button" className={`s-leave-r${reason === r ? ' on' : ''}`} aria-pressed={reason === r} onClick={() => setReason(reason === r ? null : r)}>
                    <span className="s-leave-dot" aria-hidden="true">{reason === r && <Check size={12} strokeWidth={3} />}</span>{l.reasons[r]}
                  </button>
                ))}
              </div>
            </fieldset>
            <label className="s-col" style={{ gap: 6 }}>
              <span className="s-lab">{l.note}</span>
              <textarea className="s-input" rows={3} maxLength={1000} placeholder={l.notePh} value={note} onChange={(e) => setNote(e.target.value)} style={{ minHeight: 76, resize: 'vertical' }} />
            </label>
            <div className="s-leave-keep">
              {until && <b>{l.until(until)}</b>}
              <span className="s-lab">{l.keepTitle}</span>
              {l.keep.map((k) => <span key={k} className="s-row" style={{ gap: 6 }}><Check size={14} style={{ color: 'var(--accent)' }} />{k}</span>)}
            </div>
            {failed && <span role="alert" style={{ color: 'var(--bad)', fontSize: 13 }}>{l.failed}</span>}
            <div className="s-leave-acts">
              <button type="button" className="s-btn" onClick={keep}>{l.keepPlan}</button>
              <button type="button" className="s-btn sec" disabled={busy} onClick={() => void go()}>{busy ? l.opening : l.go}</button>
            </div>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
