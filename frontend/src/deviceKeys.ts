// Module: personal keys remembered on this device
// Purpose: Let several people share one device and open their own account with a tap, or with a PIN.
// Author: Kevin "Lirioth" Cusnir
// Notes: With a PIN the key is stored encrypted (PBKDF2 + AES-GCM) and a wrong PIN cannot open it. Without one it is stored
//        as it is, like staying signed in. A PIN keeps other people at the same device out; it is not meant to stop someone
//        who copies the browser's files and has time to try every number.

const STORAGE_KEY = 'ivrit-sheli-device-keys';
const PBKDF2_ROUNDS = 600_000;
const FREE_TRIES = 5;
const FIRST_WAIT_MS = 30_000;
const LONGEST_WAIT_MS = 15 * 60_000;

interface StoredKey {
  key?: string;
  salt?: string;
  iv?: string;
  data?: string;
  misses?: number;
  waitUntil?: number;
}

export type OpenResult =
  | { status: 'open'; key: string }
  | { status: 'missing' }
  | { status: 'wrong'; triesLeft: number }
  | { status: 'wait'; seconds: number };

export function isPin(value: string): boolean {
  return /^[0-9]{4,6}$/.test(value);
}

/** A PIN needs the browser's own cryptography, which only exists on a secure page. */
export function canUsePin(): boolean {
  return typeof crypto !== 'undefined' && Boolean(crypto.subtle);
}

function readAll(): Record<string, StoredKey> {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '{}');
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed as Record<string, StoredKey> : {};
  } catch {
    return {};
  }
}

/** Returns false when this browser refuses to keep anything. */
function writeAll(keys: Record<string, StoredKey>): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(keys));
    return true;
  } catch {
    return false;
  }
}

const toText = (bytes: Uint8Array): string => btoa(String.fromCharCode(...bytes));
const toBytes = (text: string): Uint8Array<ArrayBuffer> => Uint8Array.from(atob(text), (letter) => letter.charCodeAt(0));

async function pinKey(pin: string, salt: Uint8Array<ArrayBuffer>): Promise<CryptoKey> {
  const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: PBKDF2_ROUNDS },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

export function deviceKeyState(accountId: string): 'none' | 'open' | 'pin' {
  const stored = readAll()[accountId];
  if (!stored) return 'none';
  return stored.key ? 'open' : 'pin';
}

export async function rememberDeviceKey(accountId: string, key: string, pin = ''): Promise<boolean> {
  const keys = readAll();
  if (!pin) {
    keys[accountId] = { key };
    return writeAll(keys);
  }
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv, additionalData: new TextEncoder().encode(accountId) },
    await pinKey(pin, salt),
    new TextEncoder().encode(key),
  );
  keys[accountId] = { salt: toText(salt), iv: toText(iv), data: toText(new Uint8Array(data)) };
  return writeAll(keys);
}

export async function openDeviceKey(accountId: string, pin = '', now: number = Date.now()): Promise<OpenResult> {
  const stored = readAll()[accountId];
  if (!stored) return { status: 'missing' };
  if (stored.key) return { status: 'open', key: stored.key };
  if (!stored.salt || !stored.iv || !stored.data) return { status: 'missing' };
  if (stored.waitUntil && stored.waitUntil > now) {
    return { status: 'wait', seconds: Math.ceil((stored.waitUntil - now) / 1000) };
  }
  try {
    const opened = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: toBytes(stored.iv), additionalData: new TextEncoder().encode(accountId) },
      await pinKey(pin, toBytes(stored.salt)),
      toBytes(stored.data),
    );
    const { misses: _misses, waitUntil: _waitUntil, ...clean } = stored;
    writeAll({ ...readAll(), [accountId]: clean });
    return { status: 'open', key: new TextDecoder().decode(opened) };
  } catch {
    const misses = (stored.misses ?? 0) + 1;
    const over = misses - FREE_TRIES;
    const wait = over < 0 ? 0 : Math.min(LONGEST_WAIT_MS, FIRST_WAIT_MS * 2 ** over);
    writeAll({ ...readAll(), [accountId]: { ...stored, misses, ...(wait ? { waitUntil: now + wait } : {}) } });
    return wait ? { status: 'wait', seconds: Math.ceil(wait / 1000) } : { status: 'wrong', triesLeft: FREE_TRIES - misses };
  }
}

export function forgetDeviceKey(accountId: string): void {
  const { [accountId]: _forgotten, ...rest } = readAll();
  writeAll(rest);
}
