import { beforeEach, describe, expect, it } from 'vitest';
import { WORDS } from '../src/data/words';
import { COUNTRIES } from '../src/data/geography';
import { ANIMALS } from '../src/data/animals';
import { PICTURES } from '../src/data/creative';
import { bumpMission, ITEMS, levelFor, makeDaily, pickDailyWords, settle, TROPHIES } from '../src/state/rewards';
import { DEFAULT_LOOK, load, newProfile, refreshDay, repair, save } from '../src/state/storage';
import { distance, matches, opening, respond, lookup, sum } from '../src/teacher/brain';
import { DIRS, LOGIC, makeMaze, makePattern, makeProblem, makeSlide, solvedSlide } from '../src/games/logic';
import { route } from '../src/world/paths';
import { ISLANDS } from '../src/state/islands';
import atlas from 'world-atlas/countries-110m.json';
// @ts-expect-error plain JavaScript module
import { buildMessages, parseRequest } from '../server/teacher.mjs';

const mem = new Map<string, string>();
Object.assign(globalThis, { localStorage: { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => { mem.set(k, v); } } });
beforeEach(() => mem.clear());
const kid = () => ({ ...newProfile('Aziz'), look: DEFAULT_LOOK, characterName: 'Nour' });

describe('content', () => {
  it('words are unique, complete, and marked in every example', () => {
    expect(new Set(WORDS.map((w) => w.id)).size).toBe(60);
    expect(new Set(WORDS.map((w) => w.art)).size).toBe(60);
    for (const w of WORDS) for (const l of ['en', 'fr', 'ar'] as const) {
      const m = w.example[l].match(/\{([^}]+)\}/);
      expect(m?.[1].toLowerCase(), `${w.id} ${l}`).toBe(w.word[l]);
    }
    for (const l of ['fr', 'ar', 'en'] as const) expect(new Set(WORDS.map((w) => w.word[l])).size).toBe(60);
  });
  it('every country exists on the map', () => {
    const ids = new Set(atlas.objects.countries.geometries.map((g) => String((g as { id?: string }).id).padStart(3, '0')));
    for (const c of COUNTRIES) expect(ids.has(c.id), c.name).toBe(true);
  });
  it('animals have three facts and pictures have words', () => { for (const a of ANIMALS) expect(a.facts).toHaveLength(3); expect(PICTURES).toHaveLength(3); });
});

describe('days, rewards and saving', () => {
  it('gives five new words a day and never runs dry', () => {
    let learned: string[] = [];
    for (let d = 1; d <= 20; d++) { const w = pickDailyWords(learned, `2027-01-${String(d).padStart(2, '0')}`); expect(new Set(w).size).toBe(5); if (d <= 12) expect(w.some((x) => learned.includes(x))).toBe(false); learned = [...new Set([...learned, ...w])]; }
    expect(learned).toHaveLength(60);
  });
  it('keeps a streak over month ends and resets after a gap', () => {
    const p = { ...kid(), lastDay: '2027-01-31', streak: 4, daily: { ...kid().daily, date: '2027-01-31' } };
    expect(refreshDay(p, '2027-02-01').streak).toBe(5);
    expect(refreshDay(p, '2027-02-03').streak).toBe(1);
    expect(refreshDay(p, '2027-01-31')).toBe(p);
  });
  it('missions are three, distinct, and pay once', () => {
    for (let d = 1; d < 29; d++) { const m = makeDaily(kid(), `2027-02-${String(d).padStart(2, '0')}`).missions; expect(new Set(m.map((x) => x.kind)).size).toBe(3); }
    const a = bumpMission(kid(), 'word', 5);
    expect(a.finished).toHaveLength(1); expect(a.profile.stars).toBe(3);
    expect(bumpMission(a.profile, 'word').profile.stars).toBe(3);
  });
  it('unlocks islands and trophies at the right moment', () => {
    const p = kid(); const r = settle({ ...p, stars: 4 }, { ...p, stars: 5 }, [], []);
    expect(r.gain.islands).toEqual(['animals']); expect(r.gain.trophies.map((t) => t.id)).toContain('creator');
    expect(new Set(TROPHIES.map((t) => t.id)).size).toBe(TROPHIES.length); expect(new Set(ITEMS.map((t) => t.id)).size).toBe(ITEMS.length);
  });
  it('levels', () => { expect(levelFor(0).level).toBe(1); expect(levelFor(99).level).toBe(1); expect(levelFor(100).level).toBe(2); expect(levelFor(250).level).toBe(3); });
  it('saves, reloads, and survives damaged data', () => {
    const a = kid(), b = { ...newProfile('Adam'), stars: 9 };
    save({ profiles: [a, b], activeId: b.id });
    expect(load()).toEqual({ profiles: [a, b], activeId: b.id });
    mem.set('my-world/v1', '{broken'); expect(load().profiles).toEqual([]); expect(mem.get('my-world/v1/damaged')).toBe('{broken');
    expect(repair({ id: 'x', name: 'Old' })?.settings.mic).toBe(false); expect(repair({})).toBeNull();
  });
});

describe('built-in teacher', () => {
  it('accepts small spelling slips only', () => {
    expect(distance('kitten', 'sitting')).toBe(3);
    expect(matches('amzing', 'amazing')).toBe(true); expect(matches('It was AMAZING!', 'amazing')).toBe(true); expect(matches('banana', 'amazing')).toBe(false); expect(matches('ile', 'île')).toBe(true);
  });
  it('runs a whole lesson: intro, sentence, clue, second chance, next word', () => {
    let p = kid(); const say = (t: string) => { const r = respond(p, t); p = { ...p, lesson: r.lesson }; return r; };
    const o = opening(p, 9); p = { ...p, lesson: o.lesson };
    expect(o.say).toContain('Good morning, Aziz'); expect(o.say).toContain('AMAZING');
    expect(say('My cat is amazing').say).toContain('I love your sentence');
    expect(p.lesson.step).toBe('check');
    const wrong = say('banana'); expect(wrong.say).toContain('letter A'); expect(wrong.learned).toBeUndefined(); expect(wrong.say.toLowerCase()).not.toContain('wrong');
    const right = say('amazing'); expect(right.learned).toBe('amazing'); expect(right.say).toContain('ADVENTURE');
    for (let i = 0; i < 4; i++) { say('ok nice'); say(p.daily.wordIds[p.lesson.wordIndex]); }
    expect(p.lesson.step).toBe('done');
  });
  it('answers a side question, then returns to the lesson', () => {
    const p = kid(); const q = { ...p, lesson: opening(p).lesson };
    const r = respond(q, 'Why is the sky blue?'); expect(r.say).toContain('rainbow'); expect(r.say).toContain('amazing'); expect(r.lesson).toEqual(q.lesson);
  });
  it('knows animals, planets, countries and sums', () => {
    expect(lookup('tell me about the octopus')).toMatch(/octopus|hearts|colour|bones|holes/i); expect(lookup('what is mars')).toContain('red');
    expect(lookup('where is tunisia')).toContain('Tunis'); expect(lookup('blah')).toBeNull(); expect(sum('what is 7 x 8')).toContain('56'); expect(sum('12 minus 5')).toContain('7');
  });
  it('keeps private things private, and is not alarmed by ordinary questions', () => {
    for (const x of ['my phone number is 22 333 444', 'I live at 5 Rose Street', 'mum@example.com']) expect(respond(kid(), x).say).toContain('private');
    expect(respond(kid(), 'when do lions kill?').say).not.toContain('right now');
    expect(respond(kid(), 'what is 1234 + 4321?').say).toContain('5555');
  });
  it('knows the child and starts the lesson when asked', () => {
    expect(respond(kid(), 'what is my name?').say).toContain('named after you, ');
    expect(respond(kid(), 'Can you teach me new words?').say).toContain('Our new word is');
  });
  it('puts safety before the lesson', () => { expect(respond(kid(), 'a boy at school hits me').say).toContain('grown-up you trust'); expect(respond(kid(), 'I am sad').emotion).toBe('caring'); });
});

describe('puzzles', () => {
  it('mazes always reach the exit', () => {
    for (let n = 0; n < 40; n++) { const m = makeMaze(9); const seen = new Set(['0,0']), q = [[0, 0]]; while (q.length) { const [r, c] = q.pop()!; DIRS.forEach(([a, b], d) => { const k = `${r + a},${c + b}`; if (m.open[r][c][d] && !seen.has(k)) { seen.add(k); q.push([r + a, c + b]); } }); } expect(seen.size).toBe(81); }
  });
  it('sliding puzzles start unsolved and solvable', () => { for (let n = 0; n < 200; n++) { const t = makeSlide(18); expect(solvedSlide(t)).toBe(false); let inv = 0; const f = t.filter((x) => x !== 8); f.forEach((a, i) => f.slice(i + 1).forEach((b) => { if (a > b) inv++; })); expect(inv % 2).toBe(0); } });
  it('patterns and problems have one right answer and three choices', () => {
    for (let n = 0; n < 600; n++) for (const l of [1, 2, 3]) { const p = makePattern(l); expect(p.options[0]).toBe(p.answer); expect(new Set(p.options).size).toBe(3); const q = makeProblem(l); expect(q.options[0]).toBe(q.answer); expect(new Set(q.options).size).toBe(3); expect(q.options.every((o) => o > 0)).toBe(true); }
    for (const q of LOGIC) expect(new Set(q.a).size).toBe(3);
  });
  it('every island can be walked to', () => { for (const i of ISLANDS) { expect(route('home', i.id).at(-1)).toBe(i.id); expect(route('creativity', i.id).length).toBeLessThan(6); } });
});

describe('server input', () => {
  const ok = { message: 'hi', teacherName: 'Nour', history: [{ from: 'teacher', text: 'Hello {child}' }, { from: 'child', text: 'yes' }], words: [{ id: 'amazing', meaning: 'wonderful', fr: 'incroyable', ar: 'مدهش' }] };
  it('alternates roles and ends with the child', () => { const m = buildMessages(parseRequest(ok)); expect(m.map((x: { role: string }) => x.role)).toEqual(['user', 'assistant', 'user']); expect(m.at(-1).content).toContain('hi'); });
  it('rejects bad input', () => { expect(() => parseRequest(null)).toThrow(); expect(() => parseRequest({ ...ok, message: '  ' })).toThrow(); expect(() => parseRequest({ ...ok, history: 'x' })).toThrow(); expect(parseRequest({ ...ok, message: 'a'.repeat(999) }).message).toHaveLength(300); });
});
