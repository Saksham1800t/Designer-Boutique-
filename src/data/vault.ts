// The GitHub token is stored on Mom's phone encrypted with her PIN (PBKDF2 + AES-GCM).
// Honest limits: a 4-digit PIN stops casual access (a borrowed phone), not a determined attacker
// with the phone's storage. The token itself can only edit this one repo and is revocable.
import { TOKEN_KEY } from './adapters/github';

const enc = new TextEncoder();
const b64 = (u: Uint8Array) => btoa(String.fromCharCode(...u));
const unb64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

async function key(pin: string, salt: Uint8Array) {
  const saltBuf = salt as unknown as BufferSource;
  const base = await crypto.subtle.importKey('raw', enc.encode(pin) as unknown as BufferSource, 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: saltBuf, iterations: 250_000, hash: 'SHA-256' },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

export const hasVault = () => !!localStorage.getItem(TOKEN_KEY);
export const isUnlocked = () => !!sessionStorage.getItem('boutique.token.unlocked');

export async function createVault(token: string, pin: string) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const k = await key(pin, salt);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv as unknown as BufferSource }, k, enc.encode(token) as unknown as BufferSource));
  localStorage.setItem(TOKEN_KEY, JSON.stringify({ s: b64(salt), i: b64(iv), c: b64(ct) }));
  sessionStorage.setItem('boutique.token.unlocked', token);
}

export async function unlock(pin: string): Promise<boolean> {
  try {
    const v = JSON.parse(localStorage.getItem(TOKEN_KEY) || '');
    const k = await key(pin, unb64(v.s));
    const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(v.i) as unknown as BufferSource }, k, unb64(v.c) as unknown as BufferSource);
    sessionStorage.setItem('boutique.token.unlocked', new TextDecoder().decode(pt));
    return true;
  } catch {
    return false;
  }
}

export function lock() {
  sessionStorage.removeItem('boutique.token.unlocked');
}
export function forget() {
  lock();
  localStorage.removeItem(TOKEN_KEY);
}
