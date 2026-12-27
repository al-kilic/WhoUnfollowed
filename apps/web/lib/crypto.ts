'use client';

const PBKDF2_ITERATIONS = 310_000; // OWASP 2024 minimum for SHA-256
const KEY_LENGTH = 256;

export function generateSalt(): Uint8Array {
  return crypto.getRandomValues(new Uint8Array(16));
}

export async function deriveKey(
  passphrase: string,
  salt: Uint8Array,
): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    enc.encode(passphrase),
    'PBKDF2',
    false,
    ['deriveKey'],
  );

  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt.buffer as ArrayBuffer,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: KEY_LENGTH },
    // Not extractable: the browser can use the key (and keep it in IndexedDB,
    // lib/syncKey.ts) but nothing can read its bytes back out.
    false,
    ['encrypt', 'decrypt'],
  );
}

export async function encrypt(
  data: unknown,
  key: CryptoKey,
): Promise<{ ciphertext: ArrayBuffer; iv: Uint8Array }> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  // Follower lists shrink about five times, which keeps big accounts under
  // the upload limit.
  const encoded = await gzip(new TextEncoder().encode(JSON.stringify(data)));

  const ciphertext = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    encoded,
  );

  return { ciphertext, iv };
}

export async function decrypt(
  ciphertext: ArrayBuffer,
  iv: Uint8Array,
  key: CryptoKey,
): Promise<unknown> {
  let plaintext: ArrayBuffer;

  try {
    plaintext = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: iv.buffer as ArrayBuffer },
      key,
      ciphertext,
    );
  } catch {
    throw new Error('Decryption failed. Check your sync passphrase and try again.');
  }

  let bytes = new Uint8Array(plaintext);
  // Blobs saved before compression are plain JSON.
  if (bytes[0] === 0x1f && bytes[1] === 0x8b) bytes = await gunzip(bytes);
  return JSON.parse(new TextDecoder().decode(bytes));
}

async function pipe(bytes: Uint8Array, through: CompressionStream | DecompressionStream): Promise<Uint8Array<ArrayBuffer>> {
  const stream = new Response(bytes as Uint8Array<ArrayBuffer>).body!.pipeThrough(through);
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

// Far above any real export. Stops a crafted blob from filling the memory of
// every device that syncs.
const MAX_PLAIN_BYTES = 400 * 1024 * 1024;

async function gunzip(bytes: Uint8Array): Promise<Uint8Array<ArrayBuffer>> {
  const through = new DecompressionStream('gzip');
  const reader = new Response(bytes as Uint8Array<ArrayBuffer>).body!.pipeThrough(through).getReader();
  const parts: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > MAX_PLAIN_BYTES) {
      await reader.cancel();
      throw new Error('Synced data is too large to open.');
    }
    parts.push(value);
  }
  const out = new Uint8Array(total);
  let at = 0;
  for (const part of parts) { out.set(part, at); at += part.byteLength; }
  return out;
}

async function gzip(bytes: Uint8Array): Promise<Uint8Array<ArrayBuffer>> {
  if (typeof CompressionStream === 'undefined') return new Uint8Array(bytes);
  return pipe(bytes, new CompressionStream('gzip'));
}

export function bufferToBase64(buffer: ArrayBuffer | Uint8Array): string {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  // Encode in chunks. Spreading the whole array into String.fromCharCode(...)
  // overflows the call stack on large blobs (a snapshot ciphertext is hundreds
  // of KB), which is what surfaced as "Maximum call stack size exceeded".
  let binary = '';
  const chunkSize = 0x8000; // 32 KB per chunk stays well under the arg limit
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode.apply(
      null,
      bytes.subarray(i, i + chunkSize) as unknown as number[],
    );
  }
  return btoa(binary);
}

export function base64ToBuffer(b64: string): Uint8Array {
  return Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
}
