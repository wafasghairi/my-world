import { LANG } from '../i18n';
import { WORDS } from '../data/words';
import type { Lang } from '../state/types';

/** Turns a text into the short pieces the teacher says one after the other. Also used to make the recordings. */
export interface SpeechPart { text: string; lang?: Lang }
const BLANK: Record<Lang, string> = { en: ' hmm hmm ', fr: ' hum hum ', ar: ' كذا ' };
const clean = (s: string, lang: Lang) => s.replace(/\p{Extended_Pictographic}|\uFE0F|\u200D/gu, '').replace(/_{2,}/g, BLANK[lang]).replace(/[“”«»"]/g, '').replace(/\s+/g, ' ').trim();
/** Short pieces start sooner, and Chrome silently cuts long utterances. */
const sentences = (s: string) => (s.match(/[^.!?؟]+[.!?؟]*\s*/g) ?? [s]).flatMap((x) => x.split(/(?<=:)\s+/));
export type Piece = { t: string; lang: Lang };
/** Words in capitals are for the eyes: read letter by letter they sound wrong. */
const calm = (s: string) => s.replace(/\p{Lu}{2,}/gu, (w) => (w === 'NASA' || w === 'ISS' ? w : w.toLowerCase()));
export const toPieces = (parts: SpeechPart[]): Piece[] => parts.flatMap(({ text, lang = LANG }) => sentences(calm(clean(text, lang))).map((t) => ({ t: t.trim(), lang })).filter((x) => /[\p{L}\p{N}]/u.test(x.t)));

/** The file name of a recording: the same sentence always gives the same name. */
export function recordingId({ t, lang }: Piece): string {
  const s = `${lang}|${t.toLowerCase().replace(/[\u2068\u2069\u00a0\u202f]/g, ' ').replace(/^[\s:;,،.…–-]+|[\s:;,،.…–-]+$/g, '').replace(/\s+/g, ' ')}`;
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}
/** Names cannot be recorded in advance: "Hello, Lina!" becomes "Hello!". */
export function withoutNames(t: string, names: string[]): string {
  let s = t;
  for (const n of names) if (n.trim()) s = s.replace(new RegExp(`(?:\\s+يا(?=\\s))?[\\s,،]*(?<![\\p{L}\\p{N}])${n.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\p{N}])`, 'giu'), '');
  return s.replace(/^[\s,،]+/, '').trim();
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
      else if (/[!?]/.test(piece) && parts.length) parts.at(-1)!.text += piece.trim(); // “word”? keeps its question mark
    }
  }
  // Join neighbours in the same language, so sentences keep their melody.
  return parts.reduce<SpeechPart[]>((out, p) => { const last = out.at(-1); if (last && last.lang === p.lang) last.text += p.text; else out.push({ ...p }); return out; }, []);
}
