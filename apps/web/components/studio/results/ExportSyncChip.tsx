'use client';

import { useEffect, useState } from 'react';
import { CloudCheck, CloudUpload } from 'lucide-react';
import type { ParsedSnapshot } from '@ig-tracker/core';
import { useCloudSync } from '@/hooks/useCloudSync';
import { setSnapshotCloudId, type SnapshotRecord } from '@/hooks/useSnapshots';
import { useSampleOn } from '@/lib/sample/sampleMode';
import { useStudio } from '../StudioContext';

// Under the platform switcher: is the export on screen synced to the
// member's other devices? Synced shows a quiet check; not synced is a
// one-tap Sync (encrypted in the browser first). Pro and Pro AI only.
export function ExportSyncChip({ snapshot, records }: { snapshot: ParsedSnapshot; records: SnapshotRecord[] }) {
  const { c, tier, userId } = useStudio();
  const sample = useSampleOn();
  const { isUnlocked, keyChecked, unlockWithPassword, syncSnapshot } = useCloudSync();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [asking, setAsking] = useState(false);
  const [password, setPassword] = useState('');
  // Set after a password unlock: the upload waits for the next render, when
  // syncSnapshot has the new key (calling it in the same tick sees no key).
  const [queued, setQueued] = useState(false);
  const t = c.cloud;

  const record = records.find((r) => r.data === snapshot) ?? records.find((r) => r.exportedAt === snapshot.exportedAt);

  useEffect(() => {
    if (!queued || !isUnlocked || !record || record.id == null) return;
    setQueued(false);
    const id = record.id;
    setBusy(true);
    setFailed(false);
    syncSnapshot(record.label, record.exportedAt, record.data).then(async (cloudId) => {
      if (cloudId) await setSnapshotCloudId(id, cloudId);
      else setFailed(true);
      setBusy(false);
    });
  }, [queued, isUnlocked, record, syncSnapshot]);
  if (sample || !userId || !(tier === 'pro' || tier === 'proAi') || !record || record.id == null || !keyChecked) return null;

  if (record.cloudId) {
    return (
      <span className="s-sync-chip on" title={t.syncedTitle}>
        <CloudCheck size={14} aria-hidden="true" />{t.synced}
      </span>
    );
  }

  async function push(rec: SnapshotRecord & { id: number }) {
    setBusy(true);
    setFailed(false);
    const cloudId = await syncSnapshot(rec.label, rec.exportedAt, rec.data);
    if (cloudId) await setSnapshotCloudId(rec.id, cloudId);
    else setFailed(true);
    setBusy(false);
  }

  const rec = { ...record, id: record.id };

  async function unlockAndPush(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const ok = await unlockWithPassword(password);
    setBusy(false);
    if (!ok) { setFailed(true); return; }
    setAsking(false);
    setPassword('');
    setQueued(true);
  }

  return (
    <div className="s-col s-sync-stack" style={{ gap: 6 }}>
      <button
        type="button"
        className="s-sync-chip"
        title={t.syncTitle}
        disabled={busy}
        onClick={() => (isUnlocked ? push(rec) : setAsking((v) => !v))}
      >
        <CloudUpload size={14} aria-hidden="true" />{busy ? t.syncing : t.sync}
      </button>
      {asking && !isUnlocked && (
        <form onSubmit={unlockAndPush} className="s-row" style={{ gap: 6 }}>
          <input type="password" className="s-input" style={{ width: 180, padding: '5px 9px' }} autoComplete="current-password"
            aria-label={t.password} placeholder={t.password} value={password} onChange={(e) => setPassword(e.target.value)} required />
          <button type="submit" className="s-btn" disabled={busy || !password}>{t.sync}</button>
        </form>
      )}
      {failed && !busy && <span role="alert" style={{ fontSize: 12, color: 'var(--bad)' }}>{isUnlocked ? t.syncFailed : t.wrong}</span>}
    </div>
  );
}
