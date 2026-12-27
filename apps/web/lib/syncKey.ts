'use client';

// The cloud-sync key, kept on this device until sign-out.
//
// It is derived (PBKDF2) from the account password at login or signup and saved
// in IndexedDB as a key the browser can use but never read out, so a phone
// that closes its tabs does not ask for the password again. The password is
// never stored. `keyVersion` moves on when the password changes, which makes an
// older saved key stale.

import { deriveKey, base64ToBuffer } from '@/lib/crypto';

export interface StoredKey {
  key: CryptoKey;
  salt: string;
  // Unknown right after login; filled in the first time it is checked.
  keyVersion: number | null;
}

const DB = 'wu-keys';
const STORE = 'keys';
// Set on sign-out without waiting for IndexedDB, which the page navigation can
// cut off. A key found with this set is thrown away.
const SIGNED_OUT = 'wu.syncSignedOut';

let memory: StoredKey | null = null;

function flag(value?: boolean): boolean {
  try {
    if (value === true) localStorage.setItem(SIGNED_OUT, '1');
    if (value === false) localStorage.removeItem(SIGNED_OUT);
    return localStorage.getItem(SIGNED_OUT) === '1';
  } catch {
    return false;
  }
}

async function store<T>(mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest<T>): Promise<T | null> {
  try {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const open = indexedDB.open(DB, 1);
      open.onupgradeneeded = () => open.result.createObjectStore(STORE);
      open.onsuccess = () => resolve(open.result);
      open.onerror = () => reject(open.error);
    });
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction(STORE, mode);
      const req = run(tx.objectStore(STORE));
      tx.oncomplete = () => { db.close(); resolve(req.result); };
      tx.onerror = tx.onabort = () => { db.close(); reject(tx.error); };
    });
  } catch {
    // IndexedDB blocked (private mode): the key lives for this page only.
    return null;
  }
}

async function save(entry: StoredKey): Promise<void> {
  memory = entry;
  await store('readwrite', (s) => s.put(entry, 'current'));
}

export async function deriveAndStoreSyncKey(password: string, saltB64: string, keyVersion: number | null = null): Promise<CryptoKey> {
  const key = await deriveKey(password, base64ToBuffer(saltB64));
  flag(false);
  await save({ key, salt: saltB64, keyVersion });
  return key;
}

// The saved key, if it belongs to this account and this password. Without
// `expected` it is returned as is.
export async function loadSyncKey(expected?: { salt: string; keyVersion: number }): Promise<StoredKey | null> {
  if (flag()) {
    await clearSyncKey();
    return null;
  }
  const entry = memory ?? (await store<StoredKey | undefined>('readonly', (s) => s.get('current'))) ?? null;
  if (!entry || !expected) return entry;
  if (entry.salt !== expected.salt) return null;
  if (entry.keyVersion === null) {
    const bound = { ...entry, keyVersion: expected.keyVersion };
    await save(bound);
    return bound;
  }
  return entry.keyVersion === expected.keyVersion ? entry : null;
}

export async function clearSyncKey(): Promise<void> {
  memory = null;
  flag(true);
  try {
    // Where the key was kept before 2026-12.
    sessionStorage.removeItem('wu.syncKey');
    sessionStorage.removeItem('wu.syncSalt');
  } catch {
    // ignore
  }
  await store('readwrite', (s) => s.delete('current'));
}
