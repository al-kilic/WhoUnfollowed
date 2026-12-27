'use client';

import { useState, useCallback, useEffect } from 'react';
import {
  decrypt,
  base64ToBuffer,
} from '@/lib/crypto';
import { deriveAndStoreSyncKey, loadSyncKey } from '@/lib/syncKey';
import { uploadRecord } from '@/lib/sync/engine';
import {
  downloadSnapshot,
  listCloudSnapshots,
  getSyncState,
  unlockSync,
  type CloudSnapshotMeta,
} from '@/app/api/sync/actions';
import type { ParsedSnapshot } from '@ig-tracker/core';
import type { SnapshotRecord } from '@/lib/db';

type SyncState = 'idle' | 'loading' | 'error';

export function useCloudSync() {
  const [key, setKey] = useState<CryptoKey | null>(null);
  const [state, setState] = useState<SyncState>('idle');
  const [error, setError] = useState<string | null>(null);
  // True once the cached session key has been looked up, so callers can tell
  // "locked" apart from "not checked yet".
  const [keyChecked, setKeyChecked] = useState(false);

  // The key was derived from the account password at login and kept on this
  // device (lib/syncKey.ts).
  useEffect(() => {
    let active = true;
    (async () => {
      const account = await getSyncState().catch(() => null);
      const entry = account ? await loadSyncKey(account) : null;
      if (!active) return;
      if (entry) setKey(entry.key);
      setKeyChecked(true);
    })();
    return () => {
      active = false;
    };
  }, []);

  // When this device has no key (a password change, cleared storage). The
  // server checks the password before anything is derived from it.
  const unlockWithPassword = useCallback(async (password: string) => {
    setState('loading');
    setError(null);
    try {
      const res = await unlockSync(password);
      if (!res.ok) {
        setError('Wrong password. Try again.');
        setState('error');
        return false;
      }
      setKey(await deriveAndStoreSyncKey(password, res.state.salt, res.state.keyVersion));
      setState('idle');
      return true;
    } catch {
      setError('Wrong password. Try again.');
      setState('error');
      return false;
    }
  }, []);

  const syncSnapshot = useCallback(
    async (record: SnapshotRecord) => {
      const account = await getSyncState();
      const entry = account ? await loadSyncKey(account) : null;
      if (!account || !entry) {
        setError('Cloud sync is locked. Re-enter your password to unlock.');
        return null;
      }
      setState('loading');
      setError(null);
      try {
        const id = await uploadRecord(record, entry.key, account);
        setState('idle');
        if (!id) setError('Upload failed.');
        return id;
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Upload failed.');
        setState('error');
        return null;
      }
    },
    [],
  );

  const fetchSnapshot = useCallback(
    async (id: string): Promise<ParsedSnapshot | null> => {
      if (!key) {
        setError('Cloud sync is locked. Re-enter your password to unlock.');
        return null;
      }
      setState('loading');
      setError(null);
      try {
        const payload = await downloadSnapshot(id);
        if (!payload) {
          setError('Snapshot not found.');
          setState('error');
          return null;
        }
        const ciphertext = base64ToBuffer(payload.ciphertextB64).buffer as ArrayBuffer;
        const iv = base64ToBuffer(payload.ivB64);
        const data = await decrypt(ciphertext, iv, key) as ParsedSnapshot;
        setState('idle');
        return data;
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Decryption failed.');
        setState('error');
        return null;
      }
    },
    [key],
  );

  const listSnapshots = useCallback(async (): Promise<CloudSnapshotMeta[]> => {
    setState('loading');
    setError(null);
    try {
      const items = (await listCloudSnapshots()).filter((i) => !i.deleted);
      setState('idle');
      return items;
    } catch {
      setError('Failed to load cloud snapshots.');
      setState('error');
      return [];
    }
  }, []);

  return {
    isUnlocked: key !== null,
    keyChecked,
    state,
    error,
    unlockWithPassword,
    syncSnapshot,
    fetchSnapshot,
    listSnapshots,
  };
}
