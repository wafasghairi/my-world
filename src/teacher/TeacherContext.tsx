import { LANG, tr } from '../i18n';
import { WORDS } from '../data/words';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Emotion, Pose } from '../state/types';
import { useStore } from '../state/store';
import { speak, stopSpeaking, type SpeechPart } from './voice';
import { play } from '../audio/sfx';

export interface SayOptions { emotion?: Emotion; pose?: Pose; /** Overrides what is read aloud, e.g. to switch language mid-sentence. */ parts?: SpeechPart[] }
interface TeacherState { text: string; emotion?: Emotion; pose: Pose; talking: boolean }
interface Teacher extends TeacherState {
  say: (text: string, o?: SayOptions) => void;
  /** Read something aloud without changing the subtitle. */
  pronounce: (parts: SpeechPart[]) => void;
  replay: () => void;
  hush: () => void;
  /** Counts what has been said, so a late greeting never talks over something newer. */
  spoken: () => number;
  /** React to an answer. Wrong answers get warmth and the reason, never a telling-off. */
  react: (right: boolean, why?: string) => void;
}
const Ctx = createContext<Teacher | null>(null);
const YES = [tr('Yes! Brilliant!'), tr('You got it!'), tr('Fantastic!'), tr('Wow, exactly right!'), tr('High five!')];
const NEARLY = [tr('Good try!'), tr('Nice thinking! Not quite.'), tr('Almost! Let us look together.'), tr('That was a brave guess!')];
const pick = (a: string[]) => a[Math.floor(Math.random() * a.length)];

export function TeacherProvider({ children }: { children: ReactNode }) {
  const { profile } = useStore();
  const [state, setState] = useState<TeacherState>({ text: '', pose: 'idle', talking: false });
  const last = useRef<{ text: string; o: SayOptions } | null>(null);
  const prefs = useRef({ speech: true, voice: 'bright' });
  prefs.current = { speech: profile?.settings.speech ?? true, voice: profile?.look?.voice ?? 'bright' };
  const count = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const voice = useCallback((parts: SpeechPart[]) => {
    clearTimeout(timer.current);
    const end = () => setState((s) => ({ ...s, talking: false, pose: 'idle' }));
    setState((s) => ({ ...s, talking: true }));
    if (prefs.current.speech) speak(parts, prefs.current.voice, end);
    else { stopSpeaking(); timer.current = setTimeout(end, Math.min(5000, 900 + parts.map((p) => p.text).join(' ').length * 35)); }
  }, []);
  const say = useCallback((text: string, o: SayOptions = {}) => {
    last.current = { text, o };
    count.current++;
    setState({ text, emotion: o.emotion, pose: o.pose ?? 'idle', talking: true });
    voice(o.parts ?? splitScripts(text));
  }, [voice]);
  const hush = useCallback(() => { stopSpeaking(); clearTimeout(timer.current); setState((s) => ({ ...s, talking: false, pose: 'idle' })); }, []);

  const api = useMemo(() => ({
    say, hush, pronounce: voice, spoken: () => count.current,
    replay: () => { if (last.current) say(last.current.text, last.current.o); },
    react: (right: boolean, why = '') => {
      play(right ? 'right' : 'soft');
      say(`${pick(right ? YES : NEARLY)} ${why}`.trim(), right ? { emotion: 'excited', pose: 'celebrate' } : { emotion: 'caring', pose: 'think' });
    },
  }), [say, hush, voice]);

  useEffect(() => { hush(); last.current = null; setState({ text: '', pose: 'idle', talking: false }); }, [profile?.id, hush]);
  useEffect(() => () => stopSpeaking(), []);
  return <Ctx.Provider value={{ ...state, ...api }}>{children}</Ctx.Provider>;
}

/** Which language a quoted word belongs to, so “incroyable” is not read with an English accent. */
const OWN = new Map(WORDS.flatMap((w) => (['en', 'fr'] as const).filter((l) => l !== LANG && w.word[l] !== w.word[LANG]).map((l) => [w.word[l], l] as const)));
/** Every piece is read by a voice of its own language, even inside one sentence. */
export function splitScripts(text: string): SpeechPart[] {
  const parts: SpeechPart[] = [];
  for (const run of text.replace(/[\u2068\u2069]/g, '').match(/[\u0600-\u06FF][\u0600-\u06FF\s\d،؛؟!.:«»“”_…-]*|[^\u0600-\u06FF]+/g) ?? [text]) {
    if (/[\u0600-\u06FF]/.test(run)) { parts.push({ text: run, lang: 'ar' }); continue; }
    for (const piece of run.split(/([“«]\s?[^”»]+[”»])/)) {
      const word = piece.replace(/[“”«»\s]+/g, ' ').trim().toLowerCase();
      if (/\p{L}|\p{N}/u.test(piece)) parts.push({ text: piece, lang: OWN.get(word) ?? (LANG === 'fr' ? 'fr' : LANG === 'ar' && !/\p{L}/u.test(piece) ? 'ar' : 'en') });
    }
  }
  // Join neighbours in the same language, so sentences keep their melody.
  return parts.reduce<SpeechPart[]>((out, p) => { const last = out.at(-1); if (last && last.lang === p.lang) last.text += p.text; else out.push({ ...p }); return out; }, []);
}
export function useTeacher() {
  const t = useContext(Ctx);
  if (!t) throw new Error('useTeacher outside TeacherProvider');
  return t;
}
/** Say something once when a screen opens. */
export function useGreeting(text: string, o?: SayOptions) {
  const { say, spoken } = useTeacher();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { const n = spoken(); const t = setTimeout(() => { if (spoken() === n) say(text, o); }, 250); return () => clearTimeout(t); }, []);
}
