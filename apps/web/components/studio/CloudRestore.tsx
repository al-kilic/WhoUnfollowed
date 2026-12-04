'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Cloud } from 'lucide-react';
import { useCloudSync } from '@/hooks/useCloudSync';
import { useSnapshotList, useSnapshotsLoaded, restoreSnapshot } from '@/hooks/useSnapshots';
import { useSampleOn } from '@/lib/sample/sampleMode';
import type { CloudSnapshotMeta } from '@/app/api/sync/actions';
import { localCloudIds } from '@/lib/snapshotDedupe';
import { useStudio } from './StudioContext';

// A signed-in Pro member on a device with none of their synced exports (a new
// phone, a cleared browser) gets them loaded here, so Studio fills itself
// instead of asking for an upload. The key comes from the login on this
// device; without it, one password entry unlocks them. Exports are decrypted
// in the browser, as everywhere else.
export function CloudRestore() {
  const { c, tier, userId } = useStudio();
  const sample = useSampleOn();
  const enabled = !sample && !!userId && (tier === 'pro' || tier === 'proAi');
  const { isUnlocked, keyChecked, unlockWithPassword, fetchSnapshot, listSnapshots } = useCloudSync();
  const local = useSnapshotList(userId);
  const localLoaded = useSnapshotsLoaded(userId);
  const [cloud, setCloud] = useState<CloudSnapshotMeta[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [password, setPassword] = useState('');
  const [wrong, setWrong] = useState(false);
  const started = useRef(false);
  const t = c.cloud;

  useEffect(() => {
    if (enabled) listSnapshots().then(setCloud);
  }, [enabled, listSnapshots]);

  const missing = useMemo(() => {
    if (!cloud || !localLoaded) return [];
    const have = localCloudIds(local);
    return cloud.filter((m) => !have.has(m.id));
  }, [cloud, local, localLoaded]);

  // Load every missing export once the key is there (right away after a login
  // on this device, or after the password below).
  useEffect(() => {
    if (!enabled || !userId || !isUnlocked || missing.length === 0 || started.current) return;
    started.current = true;
    setBusy(true);
    (async () => {
      let ok = true;
      for (const meta of missing) {
        const data = await fetchSnapshot(meta.id);
        if (data) await restoreSnapshot(data, meta.label, meta.exportedAt, meta.id, userId);
        else ok = false;
      }
      setFailed(!ok);
      setBusy(false);
    })();
  }, [enabled, userId, isUnlocked, missing, fetchSnapshot]);

  if (!enabled || !keyChecked || missing.length === 0) return null;

  async function unlock(e: React.FormEvent) {
    e.preventDefault();
    setWrong(false);
    setBusy(true);
    const ok = await unlockWithPassword(password);
    setBusy(false);
    if (!ok) setWrong(true);
  }

  return (
    <section className="s-card s-pad s-cloud-restore" aria-live="polite">
      <div className="s-row" style={{ gap: 10, alignItems: 'center' }}>
        <span className="s-bic tone-acc"><Cloud size={16} /></span>
        <strong style={{ fontSize: 15 }}>{isUnlocked && !failed ? t.loading(missing.length) : t.title(missing.length)}</strong>
      </div>
      {!isUnlocked && (
        <form onSubmit={unlock} className="s-col" style={{ gap: 10, marginTop: 12 }}>
          <p className="s-sub-t" style={{ margin: 0, fontSize: 13.5 }}>{t.lockedBody}</p>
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
          <button type="submit" className="s-btn" disabled={busy || !password} style={{ alignSelf: 'flex-start', minHeight: 40 }}>
            {busy ? t.unlocking : t.unlock}
          </button>
        </form>
      )}
      {failed && !busy && (
        <div className="s-row" style={{ gap: 10, alignItems: 'center', marginTop: 10, flexWrap: 'wrap' }}>
          <p role="alert" style={{ margin: 0, fontSize: 13, color: 'var(--bad)' }}>{t.failed}</p>
          <button type="button" className="s-btn sec" onClick={() => { started.current = false; setFailed(false); }}>{t.retry}</button>
        </div>
      )}
    </section>
  );
}
