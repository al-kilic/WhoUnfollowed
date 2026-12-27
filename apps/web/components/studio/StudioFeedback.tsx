'use client';

import { useState } from 'react';
import { Dialog } from '@base-ui/react/dialog';
import { Check, MessageSquareHeart, X } from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { useStudio } from './StudioContext';

// Menu button: a note straight to the founder, the same inbox as the
// homepage widget. Signed-in members' replies go to their own address.
export function StudioFeedback({ onOpen }: { onOpen?: (() => void) | undefined }) {
  const { c, locale, portal } = useStudio();
  const f = c.feedback;
  const { userEmail } = useAuth();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle');

  const send = async () => {
    if (!text.trim() || state === 'sending') return;
    setState('sending');
    const res = await fetch('/api/site-feedback', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ type: 'idea', message: text.trim(), where: 'Studio menu', locale, ...(userEmail ? { email: userEmail } : {}) }),
    }).catch(() => null);
    setState(res?.ok ? 'sent' : 'failed');
    if (res?.ok) setText('');
  };

  return (
    <>
      <button type="button" className="s-btn sec wide" onClick={() => { setState('idle'); setOpen(true); }}>
        <MessageSquareHeart size={15} /><span className="s-nl">{f.button}</span>
      </button>
      {/* The phone menu holds this button, so it closes after the dialog does. */}
      <Dialog.Root open={open} onOpenChange={(next) => { setOpen(next); if (!next) onOpen?.(); }}>
        <Dialog.Portal container={portal}>
          <Dialog.Backdrop className="s-scrim" />
          <Dialog.Popup className="s-sheet">
            <div className="s-b">
              <div className="s-row" style={{ justifyContent: 'space-between' }}>
                <Dialog.Title style={{ fontSize: 18, fontWeight: 600, margin: 0 }}>{f.title}</Dialog.Title>
                <Dialog.Close aria-label={f.close} className="s-btn sec xs"><X size={14} /></Dialog.Close>
              </div>
              <Dialog.Description className="s-sub-t" style={{ margin: 0 }}>{f.body}</Dialog.Description>
              {state === 'sent' ? (
                <p role="status" className="s-row" style={{ margin: 0 }}><Check size={16} style={{ color: 'var(--accent)' }} />{f.sent}</p>
              ) : (
                <>
                  <textarea className="s-input" aria-label={f.title} placeholder={f.ph} value={text} maxLength={2000} rows={5} onChange={(e) => setText(e.target.value)} style={{ minHeight: 120, resize: 'vertical' }} />
                  {state === 'failed' && <p role="alert" style={{ margin: 0, color: 'var(--bad)', fontSize: 13 }}>{f.failed}</p>}
                  <button type="button" className="s-btn" disabled={!text.trim() || state === 'sending'} onClick={send}>{state === 'sending' ? f.sending : f.send}</button>
                </>
              )}
            </div>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
