/** Every sentence the built-in teacher can say, so it can be recorded in advance for the web link. */
import type { Lang, Profile } from '../src/state/types';

export async function lines(lang: Lang, dict: Record<string, string>, keys: string[]) {
  (await import('../src/i18n')).useDictionary(lang, dict);
  const { tr } = await import('../src/i18n');
  const { splitScripts, toPieces, withoutNames, recordingId } = await import('../src/teacher/pieces');
  const { WORDS, plainExample } = await import('../src/data/words');
  const { ANIMALS } = await import('../src/data/animals');
  const { COUNTRIES, CONTINENTS, OCEANS } = await import('../src/data/geography');
  const { PLANETS, SPACE_TOPICS } = await import('../src/data/space');
  const { EXPERIMENTS } = await import('../src/data/lab');
  const { ISLANDS } = await import('../src/state/islands');
  const { PICTURES, HEROES, PLACES, OBJECTS, PROBLEMS } = await import('../src/data/creative');
  const { makePattern, makeProblem } = await import('../src/games/logic');
  const { introduce, opening, respond } = await import('../src/teacher/brain');
  const { newProfile } = await import('../src/state/storage');

  const out = new Map<string, { t: string; lang: Lang }>();
  const NAME = lang === 'ar' ? 'ززز' : 'Zzz';
  const parts = (p: { text: string; lang?: Lang }[]) => { for (const x of toPieces(p)) { const id = recordingId(x); if (!out.has(id)) out.set(id, x); } };
  const say = (text: string) => parts(splitScripts(withoutNames(text, [NAME])));

  // Every fixed text, and the fixed sentences inside texts with a changing part.
  for (const k of keys) {
    const text = tr(k);
    if (!/\{\d\}/.test(text)) { if (/[.!?؟…]/.test(text) || text.length > 18) say(text); }
    else for (const s of text.match(/[^.!?؟]+[.!?؟]*\s*/g) ?? []) if (!/\{\d\}/.test(s)) say(s);
  }
  for (const w of WORDS) {
    const [word, meaning, example] = [w.word[lang], w.meaning[lang], plainExample(w.example[lang])];
    for (const l of ['en', 'fr', 'ar'] as Lang[]) { parts([{ text: w.word[l], lang: l }]); parts([{ text: `${w.word[l]}. ${plainExample(w.example[l])}`, lang: l }]); }
    [introduce(w), tr('{0}! It means {1}. {2}', word, meaning, example), tr('What does “{0}” mean?', word), tr('Find the word that means: {0}', meaning), `${word}: ${meaning}.`,
      tr('“{0}” means {1}.', word, meaning), tr('“{0}” means {1}. For example: {2}', word, meaning, example), tr('That was “{0}”: {1}.', word, meaning), tr('That one means: {0}.', meaning),
      tr('Now “{0}” is in your word book!', word), tr('Remember the sentence: {0}', example)].forEach(say);
    for (const l of ['en', 'fr', 'ar'] as Lang[]) { say(tr('The full sentence is: {0}', plainExample(w.example[l]))); say(tr('That was “{0}”: {1}.', w.word[l], meaning)); }
    // The conversation about this word, through the real teacher.
    const kid = (step: Profile['lesson']['step'], tries = 0): Profile => { const p = newProfile(NAME); return { ...p, characterName: NAME, daily: { ...p.daily, wordIds: [w.id, w.id] }, lesson: { ...p.lesson, step, tries } }; };
    for (const h of [9, 14, 20]) for (const s of ['intro', 'open', 'check'] as const) say(opening(kid(s), h).say);
    for (const [p, text] of [[kid('open'), word], [kid('open'), `${example} ${example}`], [kid('open'), 'zz zz zz'], [kid('check'), 'zz'], [kid('check', 1), 'zz'], [kid('check'), word]] as [Profile, string][]) say(respond(p, text).say);
  }
  const done = { ...newProfile(NAME), characterName: NAME };
  done.lesson = { ...done.lesson, step: 'done', wordIndex: 9 };
  for (const h of [9, 14, 20]) say(opening(done, h).say);
  for (const k of ['Hello {0}! I am so happy to see you.', 'This whole world is named after you, {0}!', '{0}, that is me! You created me. I am a computer character, and I love learning with you.', 'Goodbye, {0}! You worked well today. Come back soon!', 'Hello {0}! This is my voice.', 'Hello {0}! Where shall we go today? Tap an island and I will walk there with you.', '{0} And that was the last word for today. You are a word hero, {1}! Now you can ask me anything.']) say(tr(k, k.startsWith('{0} And') ? '' : NAME, NAME));

  for (const a of ANIMALS) { say(`${a.sound} `); [...a.facts, a.clue, tr('{0} This is the {1}. {2}', a.sound, a.name.toLowerCase(), a.facts[0]), tr('It is the {0}! {1}', a.name.toLowerCase(), a.facts[1]), tr('Think about the {0}. {1}', a.name.toLowerCase(), ''), tr('The {0} lives here. {1}', a.name.toLowerCase(), a.facts[1]), tr('Look closely at the {0}.', a.name.toLowerCase())].forEach(say); }
  for (const c of COUNTRIES) [tr('{0} is in {1}.', c.name, c.continent), tr('What is the capital of {0}?', c.name), tr('{0} is the capital of {1}.', c.capital, c.name), tr('Where can you visit {0}?', c.landmark), tr('{0}{1}: in {2}!', c.landmark[0].toUpperCase(), c.landmark.slice(1), c.name),
    tr('Welcome to {0}! The capital is {1}. Here you can see {2}. {3}', c.name, c.capital, c.landmark, c.culture), tr('{0} is in {1}. Its capital is {2}. You can visit {3}! {4}', c.name, c.continent, c.capital, c.landmark, c.culture)].forEach(say);
  for (const x of [...CONTINENTS, ...OCEANS]) { say(x.fact); say(tr('That one is {0}. Look for {1}.', x.name, x.name)); }
  for (const p of PLANETS) { p.facts.forEach(say); say(tr('Here is a clue. {0}', p.clue)); say(`${p.name}!`); }
  for (const x of EXPERIMENTS) { say(tr('{0}! First, find a grown-up. Real scientists always work as a team.', x.name)); say(tr('{0} Scientists always make a guess first. It is called a prediction!', x.guess.q)); for (const g of x.guess.a) { say(tr('Usually the answer is “{0}”. Surprises are how scientists learn!', g)); say(tr('You predicted “{0}”. {1}', g, '')); } }
  for (const i of ISLANDS) {
    say(tr('We are at {0}. Where shall we go next?', i.name)); say(tr('Here we are! {0}: {1}. Shall we go in?', i.name, i.tagline.toLowerCase()));
    for (let n = 1; n <= i.needs; n++) say(tr('{0} is still sleeping in the mist. We need {1} more {2} to wake it up!', i.name, n, n === 1 ? tr('star') : tr('stars')));
  }
  for (let n = 1; n <= 5; n++) say(tr('Yes! {0} to go.', n));
  for (let n = 1; n <= 12; n++) say(tr('You saw {0} things: {1}! {2}', n, tr('sun'), ''));
  for (const pic of PICTURES) for (const x of Object.keys(pic.words)) { say(`${tr(x)}!`); say(tr('Can you also spot the {0}?', tr(x))); say(tr('I like how you write! Look again: can you find the {0}?', tr(x))); }
  // The short line under each activity is read aloud when it opens.
  const screens = import.meta.glob('../src/islands/*.tsx', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
  for (const code of Object.values(screens)) for (const m of code.matchAll(/(?:blurb|intro): tr\('((?:[^'\\]|\\.)*)'/g)) {
    if (!m[1].includes('{')) say(tr(m[1]));
    else if (m[1].includes('word')) for (const l of ['English', 'French', 'Arabic']) say(tr(m[1], tr(l)));
  }
  for (const s of SPACE_TOPICS) say(tr('{0} discoveries', s.facts.length));
  for (const h of HEROES) for (const p of PLACES) say(tr('Once upon a time, {0} lived in {1}. One morning, they found {2}. But then something strange happened: {3}!', h, p, OBJECTS[PLACES.indexOf(p)], PROBLEMS[PLACES.indexOf(p)]));
  for (const x of ['sun', 'clouds', 'bird', 'boat', 'door', 'window', 'flower', 'ball', 'fish', 'palm tree']) say(tr('Look closely at the {0}.', tr(x)));
  // Small sums a child asks in the conversation.
  const { sum } = await import('../src/teacher/brain');
  for (let a = 1; a <= 10; a++) for (let b = 1; b <= 10; b++) for (const o of ['+', '-', '*']) if (o !== '-' || a >= b) say(sum(`${a}${o}${b}`)!);
  const before = out.size;
  for (let l = 1; l <= 3; l++) for (let n = 0; n < 4000; n++) { const p = makeProblem(l), k = makePattern(l); say(p.q); say(p.why); say(k.why); }
  return { pieces: [...out].map(([id, x]) => ({ id, ...x })), sums: out.size - before };
}
