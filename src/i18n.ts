import type { Lang } from './state/types';

/**
 * Every text is written in English in the code and looked up in src/i18n/fr.json or ar.json.
 * The language is fixed when the page loads: choosing another one saves it and reloads.
 */
const KEY = 'my-world/lang';
export const LANGS: Lang[] = ['ar', 'fr', 'en'];
export const LANG_NAMES: Record<Lang, string> = { en: 'English', fr: 'Français', ar: 'العربية' };
const isLang = (x: unknown): x is Lang => LANGS.includes(x as Lang);
function choose(): Lang {
  try { const kept = localStorage.getItem(KEY); if (isLang(kept)) return kept; } catch { /* storage unavailable */ }
  const asked = typeof navigator === 'undefined' ? [] : navigator.languages ?? [];
  return asked.map((l) => l.slice(0, 2).toLowerCase()).find(isLang) ?? 'en';
}
export let LANG: Lang = typeof document === 'undefined' ? 'en' : choose();
let words: Record<string, string> = {};
export async function loadLanguage() {
  if (LANG === 'fr') words = (await import('./i18n/fr.json')).default;
  if (LANG === 'ar') words = (await import('./i18n/ar.json')).default;
  document.documentElement.lang = LANG;
  document.documentElement.dir = LANG === 'ar' ? 'rtl' : 'ltr';
}
/** For tests, which have no page to reload. */
export function useDictionary(lang: Lang, dict: Record<string, string>) { LANG = lang; words = dict; }
export function setLang(l: Lang) {
  try { localStorage.setItem(KEY, l); } catch { return; }
  location.reload();
}

/** Keeps a Latin name in order inside an Arabic sentence, and the other way round. */
const own = (v: string) => ((LANG === 'ar' ? /[A-Za-z]/ : /[\u0600-\u06FF]/).test(v) ? `\u2068${v}\u2069` : v);
/** Translate. {0}, {1}... are filled with the values that follow. */
export function tr(text: string, ...values: (string | number | undefined)[]): string {
  const s = words[text] ?? text;
  return values.length ? s.replace(/\{(\d)\}/g, (_, n) => own(String(values[+n] ?? ''))) : s;
}
/** Names used by the program itself, never shown. */
const CODES = new Set(['id', 'art', 'color', 'color2', 'code', 'home', 'group', 'kind', 'from', 'island', 'keys', 'words']);
/** Translate every text inside a list of data. */
export function loc<T>(x: T): T {
  if (typeof x === 'string') return tr(x) as T;
  if (Array.isArray(x)) return x.map((v) => loc(v)) as T;
  if (x && typeof x === 'object') return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, CODES.has(k) ? v : loc(v)])) as T;
  return x;
}
