'use client';

import { useState } from 'react';
import { Cloud } from 'lucide-react';
import { unlockSync } from '@/app/api/sync/actions';
import { deriveAndStoreSyncKey } from '@/lib/syncKey';
import { syncNow, useSyncStatus } from '@/lib/sync/engine';
import { useStudio } from '../StudioContext';

// Shown only when there is something to say: exports arriving from another
// device, a password needed, or a sync that did not finish.
export function SyncBanner() {
  const { c, userId } = useStudio();
  const { phase, waiting, tooBig } = useSyncStatus();
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [wrong, setWrong] = useState(false);
  const t = c.cloud;

  if (!userId || phase === 'idle' || (phase === 'syncing' && !waiting)) return null;

  async function unlock(e: React.FormEvent) {
    e.preventDefault();
    setWrong(false);
    setBusy(true);
    try {
      const res = await unlockSync(password);
      if (res.ok) {
        await deriveAndStoreSyncKey(password, res.state.salt, res.state.keyVersion);
        setPassword('');
        await syncNow(userId!);
      } else {
        setWrong(true);
      }
    } catch {
      useSyncStatus.setState({ phase: 'failed', tooBig: false });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="s-card s-pad s-cloud-restore" aria-live="polite">
      <div className="s-row" style={{ gap: 10, alignItems: 'center' }}>
        <span className="s-bic tone-acc"><Cloud size={16} aria-hidden="true" /></span>
        <strong style={{ fontSize: 15 }}>
          {phase === 'syncing' ? t.loading(waiting) : phase === 'failed' ? (tooBig ? t.tooBig : t.failed) : waiting ? t.title(waiting) : t.paused}
        </strong>
      </div>
      {phase === 'locked' && (
        <form onSubmit={unlock} className="s-col" style={{ gap: 10, marginTop: 12 }}>
          <p className="s-sub-t" style={{ margin: 0, fontSize: 13.5 }}>{waiting ? t.lockedBody : t.pausedBody}</p>
          <input
            type="password"
            className="s-input"
            autoComplete="current-password"
            aria-label={t.password}
            placeholder={t.password}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {wrong && <p role="alert" style={{ margin: 0, fontSize: 13, color: 'var(--bad)' }}>{t.wrong}</p>}
          <button type="submit" className="s-btn" disabled={busy || !password} style={{ alignSelf: 'flex-start', minHeight: 44 }}>
            {busy ? t.unlocking : waiting ? t.unlock : t.sync}
          </button>
        </form>
      )}
      {phase === 'failed' && (
        <button type="button" className="s-btn sec" style={{ marginTop: 10, minHeight: 44 }} onClick={() => void syncNow(userId)}>{t.retry}</button>
      )}
    </section>
  );
}
