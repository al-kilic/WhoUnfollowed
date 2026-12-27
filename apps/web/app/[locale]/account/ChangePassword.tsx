'use client';

import { useState, useTransition, type CSSProperties } from 'react';
import { deriveKey, encrypt, decrypt, base64ToBuffer, bufferToBase64 } from '@/lib/crypto';
import { deriveAndStoreSyncKey } from '@/lib/syncKey';
import { listCloudSnapshots, downloadSnapshot, getSyncState, getReencryptState, stageReencrypted } from '@/app/api/sync/actions';
import { changePassword } from './actions';
import { T } from '@/components/landing/tokens';
import type { AccountContent } from './content';

export function ChangePassword({ c }: { c: AccountContent['changePassword'] }) {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [pending, start] = useTransition();

  function submit() {
    setError(null);
    setDone(false);

    if (next.length < 8) { setError(c.errors.tooShort); return; }
    if (next !== confirm) { setError(c.errors.mismatch); return; }

    start(async () => {
      try {
        // Re-encrypt everything synced under the new key (same salt), one
        // export at a time, whatever the plan is now.
        const stored = await getReencryptState();
        const metas = (await listCloudSnapshots()).filter((m) => !m.deleted);
        let marks: { ciphertextB64: string; ivB64: string } | undefined;

        if (metas.length || stored?.marks) {
          if (!stored) { setError(c.errors.reencryptFailed); return; }
          const saltBytes = base64ToBuffer(stored.salt);
          const oldKey = await deriveKey(current, saltBytes);
          const newKey = await deriveKey(next, saltBytes);
          const redo = async (blob: { ciphertextB64: string; ivB64: string }) => {
            const data = await decrypt(base64ToBuffer(blob.ciphertextB64).buffer as ArrayBuffer, base64ToBuffer(blob.ivB64), oldKey);
            const { ciphertext, iv } = await encrypt(data, newKey);
            return { ciphertextB64: bufferToBase64(ciphertext), ivB64: bufferToBase64(iv) };
          };
          for (const m of metas) {
            let fresh: { ciphertextB64: string; ivB64: string };
            try {
              fresh = await redo((await downloadSnapshot(m.id))!);
            } catch {
              setError(c.errors.reencryptFailed);
              return;
            }
            if (!(await stageReencrypted({ id: m.id, ...fresh })).ok) {
              setError(c.errors.reencryptFailed);
              return;
            }
          }
          // Unreadable marks are not worth blocking the change over.
          if (stored.marks) marks = await redo(stored.marks).catch(() => undefined);
        }

        const res = await changePassword({ currentPassword: current, newPassword: next, marks });
        if (!res.ok) {
          const code = res.error;
          setError(
            code === 'not_authenticated' ? c.errors.notAuthenticated
            : code === 'too_short' ? c.errors.tooShort
            : code === 'account_not_found' ? c.errors.accountNotFound
            : code === 'incorrect_password' ? c.errors.incorrectPassword
            : code === 'too_many_attempts' ? c.errors.tooManyAttempts
            : code === 'sync_incomplete' ? c.errors.reencryptFailed
            : c.errors.generic,
          );
          return;
        }

        // Save the new key so this device stays unlocked.
        const after = await getSyncState();
        if (after) await deriveAndStoreSyncKey(next, after.salt, after.keyVersion);

        setDone(true);
        setCurrent(''); setNext(''); setConfirm('');
      } catch {
        setError(c.errors.generic);
      }
    });
  }

  const input: CSSProperties = {
    width: '100%', padding: '10px 12px', borderRadius: 10, fontSize: 14,
    fontFamily: T.sans, color: T.ink, background: T.surface1,
    border: `1px solid ${T.border2}`, outline: 'none',
  };
  const label: CSSProperties = { fontSize: 13, fontWeight: 500, color: T.ink, marginBottom: 6, display: 'block' };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14, maxWidth: 360 }}>
      <div>
        <label style={label} htmlFor="cp-current">{c.currentPassword}</label>
        <input id="cp-current" type="password" autoComplete="current-password" style={input}
          value={current} onChange={(e) => setCurrent(e.target.value)} />
      </div>
      <div>
        <label style={label} htmlFor="cp-new">{c.newPassword}</label>
        <input id="cp-new" type="password" autoComplete="new-password" minLength={8} style={input}
          value={next} onChange={(e) => setNext(e.target.value)} />
      </div>
      <div>
        <label style={label} htmlFor="cp-confirm">{c.confirmNewPassword}</label>
        <input id="cp-confirm" type="password" autoComplete="new-password" minLength={8} style={input}
          value={confirm} onChange={(e) => setConfirm(e.target.value)} />
      </div>

      {error && <p style={{ fontSize: 13, color: T.terra, margin: 0 }}>{error}</p>}
      {done && <p style={{ fontSize: 13, color: T.tealMid, margin: 0 }}>{c.passwordUpdated}</p>}

      <button
        type="button"
        onClick={submit}
        disabled={pending || !current || !next || !confirm}
        style={{
          alignSelf: 'flex-start', padding: '10px 18px', borderRadius: 10, fontSize: 14, fontWeight: 600,
          color: T.onTeal, background: T.teal, border: '1px solid rgba(2,136,143,0.5)',
          cursor: pending ? 'default' : 'pointer', opacity: pending || !current || !next || !confirm ? 0.6 : 1,
        }}
      >
        {pending ? c.updating : c.changePasswordBtn}
      </button>
    </div>
  );
}
