import type { Emotion, Profile } from '../state/types';
import { LANG } from '../i18n';
import { wordById } from '../data/words';

/** Talks to our own small server, which holds the API key. The browser never sees a key. */
export type AiStatus = 'unknown' | 'ready' | 'no-key' | 'offline';
export async function aiStatus(): Promise<AiStatus> {
  try {
    const r = await fetch('/api/status', { signal: AbortSignal.timeout(4000) });
    if (!r.ok) return 'offline';
    return ((await r.json()) as { ai: boolean }).ai ? 'ready' : 'no-key';
  } catch { return 'offline'; }
}

export interface AiReply { say: string; emotion: Emotion; learned: string | null }
/**
 * The child's name stays on the device: the server only sees the {child} placeholder, and we put the
 * name back here. The history is capped so little is sent.
 */
export async function askAi(p: Profile, text: string): Promise<AiReply> {
  const hide = (s: string) => (p.name.length > 1 ? s.replace(new RegExp(p.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'giu'), '{child}') : s);
  const words = p.daily.wordIds.map(wordById).filter((w) => !!w).map((w) => ({ id: w.id, meaning: w.meaning.en, fr: w.word.fr, ar: w.word.ar, learned: p.learned.includes(w.id) }));
  const res = await fetch('/api/teacher', {
    method: 'POST', headers: { 'content-type': 'application/json' }, signal: AbortSignal.timeout(30000),
    body: JSON.stringify({
      teacherName: p.characterName, lang: LANG, words,
      history: p.chat.slice(-16).map((m) => ({ from: m.from, text: hide(m.text) })),
      message: hide(text),
    }),
  });
  if (!res.ok) throw new Error(`teacher ${res.status}`);
  const data = (await res.json()) as AiReply;
  return { ...data, say: data.say.replaceAll('{child}', p.name) };
}
