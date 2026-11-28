'use client';

import { useEffect } from 'react';
import { Lock, Sparkles, Trash2, X } from 'lucide-react';
import '@/styles/reveal.css';
import { track, Events, trackUpgradeClick } from '@/lib/analytics';

export interface UpgradeDialogContent {
  eyebrow: string;
  title: string;
  body: string;
  oldestLabel: string;
  deleteCta: string;
  upgradeCta: string;
  close: string;
}

interface UpgradeDialogProps {
  oldestLabel: string;
  onDeleteOldest: () => void;
  onUpgrade: () => void;
  onClose: () => void;
  content: UpgradeDialogContent;
}

export function UpgradeDialog({ oldestLabel, onDeleteOldest, onUpgrade, onClose, content: c }: UpgradeDialogProps) {
  useEffect(() => { track(Events.snapshotLimitHit); }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="upgrade-title" className="rv-dlg">
      <div onClick={onClose} aria-hidden="true" className="rv-scrim" />
      <div className="rv-card" style={{ maxWidth: 400 }}>
        <button type="button" onClick={onClose} aria-label={c.close} className="rv-x"><X size={15} /></button>
        <div className="rv">
          <div className="rv-head">
            <span className="rv-badge"><Lock size={12} aria-hidden="true" />{c.eyebrow}</span>
            <h2 id="upgrade-title" className="rv-title">{c.title}</h2>
            <p className="rv-body">{c.body}</p>
          </div>
          <div className="rv-box">
            <span className="rv-lab">{c.oldestLabel}</span>
            <b>{oldestLabel}</b>
          </div>
          <div className="rv-cta">
            <button type="button" className="rv-opt" onClick={onDeleteOldest}><Trash2 size={15} aria-hidden="true" />{c.deleteCta}</button>
            <button type="button" className="rv-buy" onClick={() => { trackUpgradeClick('snapshot-limit'); onUpgrade(); }}><Sparkles size={15} aria-hidden="true" />{c.upgradeCta}</button>
          </div>
        </div>
      </div>
    </div>
  );
}
