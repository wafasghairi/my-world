import { tr } from '../i18n';
import type { Lang } from '../state/types';
import { VOICES } from '../character/options';
import { LANG } from '../i18n';
import { recordingId, splitScripts, toPieces, withoutNames, type Piece, type SpeechPart } from './pieces';

export type { SpeechPart };
const TAG: Record<Lang, string> = { en: 'en-US', fr: 'fr-FR', ar: 'ar-SA' };

/* ---------- the voices of the device ---------- */
const synth = typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;
let voices: SpeechSynthesisVoice[] = [];
const refresh = () => { voices = synth?.getVoices() ?? []; };
if (synth) { refresh(); synth.addEventListener?.('voiceschanged', refresh); }

export function voiceFor(lang: Lang): SpeechSynthesisVoice | undefined {
  if (!voices.length) refresh();
  const match = voices.filter((v) => v.lang.toLowerCase().startsWith(lang));
  // On-device voices first: they start instantly, work offline and send nothing away.
  return match.find((v) => v.localService && /natural|neural/i.test(v.name)) ?? match.find((v) => v.localService) ?? match[0];
}
/* ---------- the natural voice, made by our own server on this computer ---------- */
let natural = false;
/** The web link has no server: there the same voice was recorded in advance (npm run record). */
let recorded: Set<string> | null = null;
let shelf = '';
export async function useRecordings(folder: string) {
  try {
    const r = await fetch(`${folder}index.json`);
    if (r.ok) { recorded = new Set(await r.json() as string[]); shelf = folder; natural = true; }
  } catch (e) { console.warn('No recordings here, using the voice of the device', e); }
}
export const hasRecordings = () => !!recorded;
/** What to read aloud for a text. A child's name cannot be recorded in advance, so a recorded voice leaves it out. */
export function aloud(text: string, names: string[]): SpeechPart[] {
  if (!recorded) return splitScripts(text);
  // Sentence by sentence: the name is left out only where that gives a recorded sentence, never leaving a hole like "Once upon a time lived in".
  const missing = (parts: SpeechPart[]) => toPieces(parts).filter((p) => !recorded!.has(recordingId(p))).length;
  return (text.replace(/[\u2068\u2069]/g, '').match(/[^.!?؟]+[.!?؟]*\s*/g) ?? [text]).flatMap((s) => {
    const full = splitScripts(s), n = missing(full);
    if (!n) return full;
    const short = splitScripts(withoutNames(s, names));
    return missing(short) < n ? short : full;
  });
}
/** One recording gives the four voices: a little slower is also a little deeper. */
const PACE: Record<string, number> = { bright: 1, calm: 0.94, deep: 0.85, tiny: 1.14 };
/** Called once at start-up with what the server reported. */
export const setNaturalVoice = (on: boolean) => { natural = on; };
export const hasNaturalVoice = () => natural;
export const canSpeak = (lang: Lang) => natural || (!!synth && !!voiceFor(lang));

let audio: AudioContext | null = null;
/** Phones only allow sound after a touch, so the player is woken by the first one. */
const wake = () => { try { audio ??= new AudioContext(); if (audio.state === 'suspended') void audio.resume(); } catch { /* no sound on this device */ } };
if (typeof window !== 'undefined' && 'AudioContext' in window) for (const e of ['pointerdown', 'pointerup', 'keydown']) window.addEventListener(e, wake, { capture: true, passive: true });

const clips = new Map<string, { made: Promise<AudioBuffer>; dead: () => boolean }>();
function clip(text: string, lang: Lang, style: string, signal: AbortSignal): Promise<AudioBuffer> {
  const key = `${recorded ? '' : style}|${lang}|${text}`;
  const known = clips.get(key);
  // A download that was cancelled by the next tap must not be used again.
  if (known && !known.dead()) return known.made;
  let ready = false;
  const made = (async () => {
    const res = recorded ? await fetch(`${shelf}${recordingId({ t: text, lang })}.mp3`, { signal }) : await fetch('/api/voice', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text, lang, style }), signal });
    if (!res.ok) throw new Error(`voice ${res.status}`);
    const sound = await audio!.decodeAudioData(await res.arrayBuffer());
    ready = true;
    return sound;
  })();
  const entry = { made, dead: () => signal.aborted && !ready };
  clips.set(key, entry);
  made.catch(() => { if (clips.get(key) === entry) clips.delete(key); });
  if (clips.size > 60) clips.delete(clips.keys().next().value!);
  return made;
}


let token = 0;
let keep: SpeechSynthesisUtterance[] = [];
let source: AudioBufferSourceNode | null = null;
let abort: AbortController | null = null;
export function stopSpeaking() {
  token++; keep = []; synth?.cancel(); abort?.abort(); abort = null;
  try { source?.stop(); } catch { /* already ended */ }
  source = null;
}

/** Reads the parts aloud. Always calls onEnd exactly once unless it is stopped or replaced. */
export function speak(parts: SpeechPart[], style: string, onEnd: () => void) {
  stopSpeaking();
  const mine = token;
  const queue = toPieces(parts);
  const finish = () => { if (mine === token) { token++; onEnd(); } };
  const silent = () => { setTimeout(finish, Math.min(9000, 700 + parts.map((p) => p.text).join(' ').split(/\s+/).length * 260)); };
  if (!queue.length) return silent();
  if (natural && audio && audio.state !== 'closed') void speakNatural(queue, style, mine, finish, silent);
  else speakDevice(queue, style, mine, finish, silent);
}

/** A story the child wrote was never recorded: the device reads that part. */
const can = (p: Piece) => !recorded || recorded.has(recordingId(p));
async function speakNatural(queue: Piece[], style: string, mine: number, finish: () => void, silent: () => void) {
  const ctl = new AbortController(); abort = ctl;
  for (let i = 0; i < queue.length; i++) {
    let buffer: AudioBuffer;
    if (!can(queue[i])) { await new Promise<void>((done) => speakDevice([queue[i]], style, mine, done, done)); if (mine !== token) return; continue; }
    try {
      const now = clip(queue[i].t, queue[i].lang, style, ctl.signal);
      // Prepare the next sentence while this one is playing.
      if (queue[i + 1] && can(queue[i + 1])) clip(queue[i + 1].t, queue[i + 1].lang, style, ctl.signal).catch(() => {});
      buffer = await now;
    } catch (err) {
      if (mine !== token) return;
      console.warn('Natural voice unavailable, using the voice of the device', err);
      return speakDevice(queue.slice(i), style, mine, finish, silent);
    }
    if (mine !== token || !audio) return;
    if (audio.state !== 'running') { await Promise.race([audio.resume(), new Promise((r) => setTimeout(r, 300))]); if (mine !== token) return; }
    if (audio.state !== 'running') return silent(); // nothing touched yet: the subtitle still shows
    await new Promise<void>((done) => {
      const s = audio!.createBufferSource();
      s.buffer = buffer;
      s.playbackRate.value = recorded ? PACE[style] ?? 1 : style === 'tiny' ? 1.17 : 1; // a little faster is also a little higher
      s.connect(audio!.destination); s.onended = () => done();
      source = s; s.start();
    });
    if (mine !== token) return;
  }
  finish();
}

/** The voices installed on the device: used only when the natural voice cannot be reached. */
function speakDevice(all: Piece[], style: string, mine: number, finish: () => void, silent: () => void) {
  const queue = all.filter((x) => !!synth && !!voiceFor(x.lang));
  if (!synth || !queue.length) return silent();
  const v = VOICES.find((x) => x.id === style) ?? VOICES[0];
  let i = 0;
  const next = () => {
    if (mine !== token) return;
    if (i >= queue.length) return finish();
    const { t, lang } = queue[i++];
    const u = new SpeechSynthesisUtterance(t);
    u.lang = TAG[lang];
    const voice = voiceFor(lang);
    if (voice) u.voice = voice;
    u.pitch = v.pitch; u.rate = v.rate;
    let moved = false;
    const go = () => { if (!moved) { moved = true; clearTimeout(guard); next(); } };
    // Some browsers never fire "end" (or block speech before the first tap): move on regardless.
    const guard = setTimeout(go, 2500 + t.length * 130);
    u.onend = go; u.onerror = go;
    keep.push(u); // held so it is not garbage collected mid-sentence
    synth.speak(u);
  };
  next();
}

/* ---------- listening (the browser's speech recognition) ---------- */
interface Recognition { lang: string; interimResults: boolean; maxAlternatives: number; start(): void; abort(): void; onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null; onerror: ((e: { error: string }) => void) | null; onend: (() => void) | null }
type RecognitionClass = new () => Recognition;
const Rec = typeof window !== 'undefined'
  ? ((window as unknown as Record<string, RecognitionClass | undefined>).SpeechRecognition ?? (window as unknown as Record<string, RecognitionClass | undefined>).webkitSpeechRecognition)
  : undefined;
export const canListen = !!Rec && typeof window !== 'undefined' && window.isSecureContext;

let current: Recognition | null = null;
export function stopListening() { current?.abort(); current = null; }
export type ListenResult = { ok: true; text: string } | { ok: false; message: string };
export function listen(lang: Lang = LANG): Promise<ListenResult> {
  if (!Rec || !canListen) return Promise.resolve({ ok: false, message: tr('This browser cannot listen yet. You can type your answer instead!') });
  stopSpeaking(); stopListening();
  return new Promise((resolve) => {
    const r = new Rec();
    current = r;
    let done = false;
    const end = (x: ListenResult) => { if (!done) { done = true; clearTimeout(guard); if (current === r) current = null; resolve(x); } };
    const guard = setTimeout(() => { r.abort(); end({ ok: false, message: tr('I did not hear anything. Tap the microphone and try again!') }); }, 15000);
    r.lang = TAG[lang]; r.interimResults = false; r.maxAlternatives = 1;
    r.onresult = (e) => end({ ok: true, text: e.results[0][0].transcript });
    r.onerror = (e) => end({
      ok: false,
      message: e.error === 'not-allowed' || e.error === 'service-not-allowed' ? tr('The microphone is switched off for this page. A grown-up can turn it on in the browser.')
        : e.error === 'network' ? tr('Listening needs the internet. You can type your answer instead!')
          : tr('I did not catch that. Tap the microphone and try again!'),
    });
    r.onend = () => end({ ok: false, message: tr('I did not hear anything. Tap the microphone and try again!') });
    try { r.start(); } catch { end({ ok: false, message: tr('The microphone is busy. Try again in a moment!') }); }
  });
}
