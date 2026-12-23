import { readdirSync, readFileSync, statSync } from 'node:fs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Lang } from '../src/state/types';
import fr from '../src/i18n/fr.json';
import ar from '../src/i18n/ar.json';

const DICT: Record<string, Record<string, string>> = { en: {}, fr, ar };
const files = (d: string): string[] => readdirSync(d).flatMap((f) => { const p = `${d}/${f}`; return statSync(p).isDirectory() ? files(p) : /\.tsx?$/.test(p) ? [p] : []; });
const inLanguage = async (lang: Lang) => {
  vi.resetModules();
  (await import('../src/i18n')).useDictionary(lang, DICT[lang]);
  return { ...(await import('../src/teacher/brain')), newProfile: (await import('../src/state/storage')).newProfile };
};

describe('every text exists in French and Arabic', () => {
  it('for the texts written in the screens', () => {
    const keys = files('src').flatMap((f) => [...readFileSync(f, 'utf8').matchAll(/\btr\(\s*'((?:[^'\\]|\\.)*)'/g)].map((m) => m[1].replace(/\\'/g, "'")));
    expect(keys.length).toBeGreaterThan(600);
    for (const l of ['fr', 'ar']) expect(keys.filter((k) => !(k in DICT[l])), l).toEqual([]);
  });
  it('for the lessons', async () => {
    vi.resetModules();
    const seen = new Set<string>();
    const watch = new Proxy({}, { get: (_, k) => { if (typeof k === 'string') seen.add(k); return undefined; }, has: () => true });
    (await import('../src/i18n')).useDictionary('fr', watch as Record<string, string>);
    await Promise.all([import('../src/state/islands'), import('../src/state/rewards'), import('../src/character/options'), import('../src/data/animals'), import('../src/data/science'), import('../src/data/space'), import('../src/data/geography'), import('../src/data/lab'), import('../src/data/creative')]);
    const texts = [...seen].filter((s) => /[A-Za-z]{2}/.test(s));
    expect(texts.length).toBeGreaterThan(700);
    for (const l of ['fr', 'ar']) expect(texts.filter((k) => !DICT[l][k]), l).toEqual([]);
  });
  it('and never uses a value that is not given', () => {
    for (const l of ['fr', 'ar']) for (const [k, v] of Object.entries(DICT[l])) for (const p of v.match(/\{\d\}/g) ?? []) expect(k, v).toContain(p);
  });
});

describe('the built-in teacher in each language', () => {
  const said: [Lang, string, RegExp][] = [
    ['en', 'someone hits me', /grown-up you trust/], ['fr', 'on me frappe à l’école', /adulte en qui tu as confiance/], ['fr', 'ils me tapent à la récré', /adulte en qui/], ['fr', 'ils se moquent de moi', /adulte en qui/], ['fr', 'il me touche', /adulte en qui/], ['fr', 'il me fait mal', /adulte en qui/], ['ar', 'الأولاد يسخرون مني', /شخصا كبيرا/], ['fr', 'il m’a frappé', /adulte en qui/], ['fr', 'j’ai peur', /adulte en qui/],
    ['ar', 'هناك ولد يضربني', /شخصا كبيرا تثق به/], ['ar', 'أنا خائفة', /شخصا كبيرا/],
    ['en', 'j’ai très peur', /grown-up you trust/], ['fr', 'ولد ضربني', /adulte en qui/],
    ['fr', 'je suis triste', /ce que tu ressens/], ['ar', 'أنا حزين', /بما تشعر/],
    ['fr', 'mon adresse est 12 rue de Carthage', /secret/], ['ar', 'رقم هاتفي 12345678', /سرا/],
    ['fr', 'Pourquoi le ciel est bleu ?', /arc-en-ciel/], ['ar', 'لماذا السماء زرقاء؟', /قوس قزح/],
    ['fr', 'parle-moi des requins', /requin/i], ['ar', 'حدثني عن الأخطبوط', /أخطبوط|قلوب|لونه|ثقوب/],
    ['fr', 'Quelle est la capitale du Maroc ?', /Rabat/], ['ar', 'ما هي عاصمة مصر؟', /القاهرة/],
    ['fr', 'combien font 3 fois 4 ?', /12/], ['ar', 'كم ٣ زائد ٤؟', /7/],
  ];
  for (const [lang, text, want] of said) it(`${lang}: ${text}`, async () => {
    const b = await inLanguage(lang);
    const p = b.newProfile('Nour');
    expect(b.respond(p, text, 0).say).toMatch(want);
  });
  it('does not mistake ordinary words for danger', async () => {
    const b = await inLanguage('fr');
    for (const t of ['j’aime la mer', 'le lion est fort', 'je mange une pomme']) expect(b.respond(b.newProfile('Nour'), t, 0).say).not.toMatch(/adulte en qui/);
  });
});

describe('speech', () => {
  beforeEach(() => vi.resetModules());
  it('reads each piece with a voice of its own language', async () => {
    (await import('../src/i18n')).useDictionary('fr', fr);
    const { splitScripts } = await import('../src/teacher/TeacherContext');
    const { WORDS } = await import('../src/data/words');
    const w = WORDS.find((x) => x.word.en !== x.word.fr)!;
    expect(splitScripts(`Bonjour ! En anglais : « ${w.word.en} ». En arabe : « ${w.word.ar} ».`).map((x) => x.lang)).toEqual(['fr', 'en', 'fr', 'ar']);
  });
});
