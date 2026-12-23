import type { Profile } from './types';
import { load, save, useAccountStorage, type SaveFile } from './storage';
import { setNaturalVoice, useRecordings } from '../teacher/voice';

/**
 * Who is playing. When Google sign-in is set up it is required on this computer and on https addresses.
 * On a plain home Wi-Fi address Google refuses to work, so there a name is enough.
 */
interface Status { voice?: boolean; google?: string | null; me?: string | null }
export let googleId: string | null = null;
export let signedIn = false;
/** The web link has no server of ours: Google confirms who is playing, and progress stays in this browser. */
export let webOnly = false;
const ME = 'my-world/me';
let rev = 0;

export async function startAccount(): Promise<'play' | 'sign-in'> {
  let st: Status | null = null;
  try { const r = await fetch('/api/status', { signal: AbortSignal.timeout(5000) }); if (r.ok) st = await r.json() as Status; } catch { /* no server: play on this device only */ }
  if (!st) {
    webOnly = true; st = {};
    try {
      const r = await fetch('./web.json', { cache: 'no-cache' });
      const web = r.ok ? await r.json() as { voice?: string; google?: string | null } : {};
      if (web.voice) await useRecordings(web.voice);
      st = { google: web.google || null, me: localStorage.getItem(ME) };
    } catch (e) { console.warn('Playing without recordings', e); }
  } else setNaturalVoice(!!st.voice);
  if (!st.google || !window.isSecureContext) return 'play';
  googleId = st.google;
  if (!st.me) return 'sign-in';
  signedIn = true;
  useAccountStorage(st.me);
  if (webOnly) return 'play';
  try {
    const r = await fetch('/api/world', { signal: AbortSignal.timeout(8000) });
    if (r.ok) { const far = await r.json() as { rev: number; profile: Profile | null }; rev = far.rev;
      const here = load().profiles[0] ?? null, p = isDeleted(far) ? null : newest(here, far.profile);
      save({ profiles: p ? [p] : [], activeId: p?.id ?? null });
      if (p && p.points !== far.profile?.points) keep({ profiles: [p], activeId: p.id }); // played without internet
    }
  } catch (e) { console.warn('Playing with the copy on this device', e); }
  return 'play';
}
/** A grown-up deleted this world on some device: copies elsewhere must not bring it back. */
export const isDeleted = (far: { rev: number; profile: Profile | null }) => far.rev > 0 && !far.profile;
/** Progress only grows, so the copy with more points is the later one. */
export function newest(here: Profile | null, there: Profile | null): Profile | null {
  if (!here || !there) return here ?? there;
  return there.points > here.points ? there : here;
}

let timer: ReturnType<typeof setTimeout> | undefined;
let sending = false, latest: SaveFile | null = null;
let onNewer: (p: Profile) => void = () => {};
/** The game replaces its copy when another device has played further. */
export const whenNewer = (fn: (p: Profile) => void) => { onNewer = fn; };
/** Send progress to the child's account shortly after it changes. */
export function keep(data: SaveFile) {
  if (!signedIn || webOnly) return;
  latest = data;
  clearTimeout(timer);
  timer = setTimeout(() => void send(), 1500);
}
async function send() {
  if (sending || !latest) return;
  sending = true;
  const data = latest; latest = null;
  try {
    const profile = data.profiles[0] ?? null;
    const r = await fetch('/api/world', { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ rev, profile }) });
    if (r.status === 409) {
      const far = await r.json() as { rev: number; profile: Profile | null };
      rev = far.rev;
      if (isDeleted(far) && profile) { save({ profiles: [], activeId: null }); location.reload(); return; }
      const p = newest(profile, far.profile);
      if (p && p !== profile) onNewer(p); else latest ??= data;
    } else if (r.ok) rev = ((await r.json()) as { rev: number }).rev;
    else throw new Error(`world ${r.status}`);
  } catch (e) {
    console.warn('Progress is kept on this device and will be sent later', e);
    latest ??= data; // try again a little later
    sending = false; clearTimeout(timer); timer = setTimeout(() => void send(), 20000);
    return;
  }
  sending = false;
  if (latest) void send();
}
/** Reads Google's answer. It only chooses which world to open in this browser, so nothing else can be reached with it. */
export async function readCredential(credential: string, clientId: string, now = Date.now()): Promise<string | null> {
  try {
    const part = credential.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const c = JSON.parse(atob(part)) as { aud?: string; iss?: string; exp?: number; sub?: string };
    if (c.aud !== clientId || !/^(https:\/\/)?accounts\.google\.com$/.test(c.iss ?? '') || !c.sub || (c.exp ?? 0) * 1000 < now) return null;
    const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`my-world|${c.sub}`));
    return [...new Uint8Array(h)].slice(0, 20).map((b) => b.toString(16).padStart(2, '0')).join('');
  } catch { return null; }
}
export async function signIn(credential: string): Promise<boolean> {
  if (webOnly) { const me = await readCredential(credential, googleId!); if (me) localStorage.setItem(ME, me); return !!me; }
  const r = await fetch('/api/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ credential }) });
  return r.ok;
}
export async function signOut() {
  if (webOnly) { localStorage.removeItem(ME); location.reload(); return; }
  clearTimeout(timer);
  await send();
  await fetch('/api/logout', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' });
  location.reload();
}
