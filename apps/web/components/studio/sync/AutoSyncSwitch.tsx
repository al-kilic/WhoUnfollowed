'use client';

import { useState } from 'react';
import { setAutoSync } from '@/app/api/sync/actions';
import { syncNow, useSyncStatus } from '@/lib/sync/engine';
import { track, Events } from '@/lib/analytics';
import { useStudio } from '../StudioContext';

// "Keep my devices in sync" in You > Privacy.
export function AutoSyncSwitch({ initial, label, body, failed }: { initial: boolean; label: string; body: string; failed: string }) {
  const { userId } = useStudio();
  const [on, setOn] = useState(initial);
  const [error, setError] = useState(false);

  async function change(next: boolean) {
    setOn(next);
    setError(false);
    const res = await setAutoSync(next).catch(() => ({ ok: false }));
    if (!res.ok) { setOn(!next); setError(true); return; }
    useSyncStatus.setState({ auto: next });
    track(Events.syncToggle, { on: next ? 'yes' : 'no' });
    if (userId) void syncNow(userId);
  }

  return (
    <div style={{ marginTop: 14 }}>
      <label style={{ display: 'flex', alignItems: 'center', gap: 10, minHeight: 44, cursor: 'pointer', fontSize: 14, fontWeight: 600 }}>
        <input type="checkbox" role="switch" checked={on} onChange={(e) => void change(e.target.checked)} style={{ width: 20, height: 20, accentColor: 'var(--accent)' }} />
        {label}
      </label>
      <p className="s-sub-t" style={{ margin: 0, fontSize: 13.5, lineHeight: 1.5 }}>{body}</p>
      {error && <p role="alert" style={{ margin: '6px 0 0', fontSize: 13, color: 'var(--bad)' }}>{failed}</p>}
    </div>
  );
}
