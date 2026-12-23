import { tr } from '../i18n';
/**
 * The built-in teacher. It runs fully on the device with no AI service: a small lesson state machine
 * plus a lookup over the app's own science, animal, space, country and word data. It recognises
 * keywords and checks answers; it does not truly understand language. `ai.ts` is the real AI.
 */
import type { Emotion, LessonState, Pose, Profile } from '../state/types';
import { wordById, WORDS, type Word } from '../data/words';
import { TOPICS } from '../data/science';
import { ANIMALS } from '../data/animals';
import { PLANETS, SPACE_TOPICS } from '../data/space';
import { COUNTRIES, CONTINENTS, OCEANS } from '../data/geography';
import { LANG } from '../i18n';
import { about, has, isPrivate, normalise } from './understand';

export interface Reply { say: string; emotion: Emotion; pose: Pose; lesson: LessonState; learned?: string }

export { normalise, isPrivate };

export function distance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}
/** Accepts small spelling slips: one letter for short words, two for long ones. */
export function matches(answer: string, target: string): boolean {
  const t = normalise(target);
  const slack = t.length <= 3 ? 0 : t.length <= 6 ? 1 : 2;
  const a = normalise(answer);
  return distance(a, t) <= slack || a.split(' ').some((w) => distance(w, t) <= slack) || a.includes(t);
}

const pick = <T,>(a: T[], seed: number) => a[Math.abs(seed) % a.length];
const PRAISE = [tr('Yes! That is exactly it!'), tr('Brilliant, you got it!'), tr('Wow, well done!'), tr('Perfect! Your brain is glowing!')];
const JOKES = [tr('Why did the teddy bear say no to cake? Because it was stuffed!'), tr('What do you call a sleeping dinosaur? A dino-snore!'), tr('Why did the banana go to the doctor? It was not peeling well!'), tr('What did the zero say to the eight? Nice belt!')];

const blanked = (w: Word) => w.example[LANG].replace(/\{[^}]+\}/, '____');
const wordAt = (p: Profile, i: number) => wordById(p.daily.wordIds[i]);
const askOpen = (w: Word) => tr('Can you tell me something about the word “{0}”? Try to use it in a sentence!', w.word[LANG]);
const askCheck = (w: Word) => tr('Now finish my sentence: “{0}”', blanked(w));

/** The same word in the two other languages. */
const NAMES = { en: tr('In English: “{0}”.'), fr: tr('In French: “{0}”.'), ar: tr('In Arabic: “{0}”.') } as const;
const inOthers = (w: Word) => (['fr', 'ar', 'en'] as const).filter((l) => l !== LANG).map((l) => tr(NAMES[l], w.word[l])).join(' ');
export function introduce(w: Word): string {
  return `${tr('Our new word is {0}! It means: {1}.', w.word[LANG].toUpperCase(), w.meaning[LANG])} ${inOthers(w)} ${askOpen(w)}`;
}
/** What the teacher says when the conversation opens; picks up mid-lesson after a break. */
export function opening(p: Profile, hour = new Date().getHours()): Reply {
  const hi = hour < 12 ? tr('Good morning') : hour < 18 ? tr('Hello') : tr('Good evening');
  const w = wordAt(p, p.lesson.wordIndex);
  const base = { emotion: 'excited' as Emotion, pose: 'wave' as Pose };
  if (p.lesson.step === 'done' || !w) return { ...base, say: tr('{0}, {1}! We finished today’s words. Ask me anything about animals, space, science or countries!', hi, p.name), lesson: { ...p.lesson, step: 'done' } };
  if (p.lesson.step === 'intro') return { ...base, say: tr('{0}, {1}! Are you ready for today’s adventure? {2}', hi, p.name, introduce(w)), lesson: { ...p.lesson, step: 'open', tries: 0 } };
  return { ...base, say: tr('Welcome back, {0}! We were learning “{1}”. {2}', p.name, w.word[LANG], pending(p)), lesson: p.lesson };
}
function pending(p: Profile): string {
  const w = wordAt(p, p.lesson.wordIndex);
  if (!w || p.lesson.step === 'done') return '';
  return p.lesson.step === 'check' ? askCheck(w) : askOpen(w);
}

/* ---------- things the teacher knows ---------- */
export function lookup(text: string, seed = 0): string | null {
  const t = normalise(text);
  const planet = PLANETS.find((p) => has(t, [p.name]));
  if (planet) return planet.facts.join(' ');
  // Plurals and short names: "sharks", "requins", "bear" for "brown bear", "ours" for "ours brun".
  const animal = ANIMALS.find((a) => { const parts = a.name.split(' '); const short = LANG === 'en' ? parts.at(-1)! : parts[0]; return has(t, [a.name, `${a.name}s`, a.id, `${a.id}s`, short, `${short}s`]); });
  if (animal) return `${animal.art} ${animal.sound} ${pick(animal.facts, seed)} ${pick(animal.facts, seed + 1)}`;
  const country = COUNTRIES.find((c) => has(t, [c.name, c.capital]));
  if (country) return tr('{0} is in {1}. Its capital is {2}. You can visit {3}! {4}', country.name, country.continent, country.capital, country.landmark, country.culture);
  const place = CONTINENTS.find((c) => has(t, [c.name])) ?? OCEANS.find((o) => has(t, [o.name, LANG === 'en' ? o.name.split(' ')[0] : o.name.split(' ').at(-1)!]));
  if (place) return place.fact;
  const space = SPACE_TOPICS.find((s) => has(t, s.keys));
  // "Why is the sky blue" beats "sky"; the topic with the most matching keywords wins.
  const science = TOPICS.map((s) => ({ s, n: s.keys.filter((k) => has(t, [k])).length })).sort((a, b) => b.n - a.n)[0];
  if (science.n > 0 && !(space && science.n < 2)) return science.s.short;
  if (space) return `${pick(space.facts, seed)} ${pick(space.facts, seed + 1)}`;
  const word = WORDS.find((w) => has(t, [w.word.en, w.word.fr, w.word.ar]));
  if (word && about(t, 'meaning')) return `${tr('“{0}” means {1}.', word.word[LANG], word.meaning[LANG])} ${inOthers(word)}`;
  return null;
}
export function sum(text: string): string | null {
  const m = text.toLowerCase().replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x660)).replace(/plus|زائد/g, '+').replace(/minus|moins|ناقص/g, '-').replace(/times|fois|ضرب|×|x/g, '*').match(/(\d{1,4})\s*([+\-*])\s*(\d{1,4})/);
  if (!m) return null;
  const a = +m[1], b = +m[3];
  const r = m[2] === '+' ? a + b : m[2] === '-' ? a - b : a * b;
  return tr('{0} makes {1}. Did you get that too?', `${a} ${{ '+': tr('plus'), '-': tr('minus'), '*': tr('times') }[m[2]]} ${b}`, r);
}

export function respond(p: Profile, text: string, seed = p.chat.length): Reply {
  const t = normalise(text);
  const lesson = p.lesson;
  const w = lesson.step === 'done' ? undefined : wordAt(p, lesson.wordIndex);
  const back = pending(p);
  const aside = (say: string, emotion: Emotion, pose: Pose = 'idle'): Reply => ({ say: back ? `${say} ${back}` : say, emotion, pose, lesson });

  // Safety and feelings always come before the lesson.
  if (about(t, 'danger'))
    return { say: tr('That sounds really important. Please tell a grown-up you trust right now, like a parent or a teacher at school. You are not in trouble, and you deserve help.'), emotion: 'caring', pose: 'idle', lesson };
  if (about(t, 'sad'))
    return aside(tr('Thank you for telling me how you feel. Everyone feels like that sometimes. Talking to someone you love or taking a deep breath can help.'), 'caring');

  if (about(t, 'loss'))
    return aside(tr('I am so sorry. It is alright to be sad, and to talk about it. A hug from someone in your family can help.'), 'caring');
  if (isPrivate(text)) return aside(tr('Let us keep that private! Phone numbers, addresses and passwords are only for your family. You do not need to tell me, or anyone on a screen.'), 'caring', 'think');

  // Is it an answer to my question?
  if (w && lesson.step === 'check' && matches(text, w.word[LANG])) return nextWord(p, w, pick(PRAISE, seed), 'excited', 'celebrate');

  if (about(t, 'next') && w) return nextWord(p, w, tr('Alright, off we go!'), 'happy', 'point', false);
  if (about(t, 'joke')) return aside(pick(JOKES, seed), 'cheeky');
  if (about(t, 'hello') && t.split(' ').length <= 3) return aside(tr('Hello {0}! I am so happy to see you.', p.name), 'happy', 'wave');
  if (about(t, 'how')) return aside(tr('I feel fantastic, because we are together!'), 'excited', 'jump');
  if (about(t, 'myName')) return aside(tr('You are {0}, and this whole world is named after you!', p.name), 'excited', 'point');
  if (about(t, 'words')) return w ? { say: introduce(w), emotion: 'excited', pose: 'point', lesson: { ...lesson, step: 'open', tries: 0 } } : aside(tr('You already learned all five words for today! Five new ones arrive tomorrow. You can play with them again on Vocabulary Island.'), 'happy', 'point');
  if (about(t, 'yourName')) return aside(tr('I am {0}, and you created me! I am a computer character, and I love learning with you.', p.characterName), 'happy', 'wave');
  if (about(t, 'thanks')) return aside(tr('You are very welcome!'), 'happy');
  if (about(t, 'bye')) return { say: tr('Goodbye, {0}! You worked well today. Come back soon!', p.name), emotion: 'happy', pose: 'wave', lesson };
  const math = sum(text);
  if (math) return aside(math, 'thinking', 'think');

  const asking = /[?؟]/.test(text) || about(t, 'ask');
  if (asking || !w) {
    if (w && has(t, [w.word[LANG]]) && about(t, 'meaning')) return aside(tr('“{0}” means {1}. For example: {2}', w.word[LANG], w.meaning[LANG], w.example[LANG].replace(/[{}]/g, '')), 'happy', 'point');
    const known = lookup(text, seed);
    if (known) return aside(`${tr('Great question!')} ${known}`, 'excited', 'point');
    if (asking) return aside(tr('Ooh, what a good question! I do not know that one yet. You could ask a grown-up and then teach me! I know lots about animals, space, science and countries.'), 'thinking', 'think');
  }
  if (!w) return { say: tr('I like talking with you! Ask me about an animal, a planet, a country, or how something works. For example: “Why is the sky blue?”'), emotion: 'happy', pose: 'idle', lesson };

  if (lesson.step === 'check') {
    const word = w.word[LANG];
    if (lesson.tries === 0) return { say: tr('Good try! It is not that one yet. Here is a clue: it means “{0}”, and it starts with the letter {1}. {2}', w.meaning[LANG], word[0].toUpperCase(), blanked(w)), emotion: 'caring', pose: 'think', lesson: { ...lesson, tries: 1 } };
    return nextWord(p, w, tr('You kept trying, and that is how we learn! The word was “{0}”: {1}', word, w.example[LANG].replace(/[{}]/g, '')), 'happy', 'point');
  }
  // Open question: anything goes. Notice whether the word was used.
  const used = matches(text, w.word[LANG]);
  const short = t.split(' ').length < 3;
  const react = used && !short ? tr('I love your sentence! You used “{0}” all by yourself.', w.word[LANG]) : used ? tr('You said “{0}” very well!', w.word[LANG]) : tr('Thank you for sharing your idea with me!');
  return { say: `${react}  ${askCheck(w)}`, emotion: used ? 'excited' : 'happy', pose: used ? 'jump' : 'idle', lesson: { ...lesson, step: 'check', tries: 0 } };
}

function nextWord(p: Profile, w: Word, lead: string, emotion: Emotion, pose: Pose, learned = true): Reply {
  const i = p.lesson.wordIndex + 1;
  const n = wordAt(p, i);
  const out = { emotion, pose, learned: learned ? w.id : undefined };
  if (!n) return { ...out, say: tr('{0} And that was the last word for today. You are a word hero, {1}! Now you can ask me anything.', lead, p.name), lesson: { ...p.lesson, wordIndex: i, step: 'done', tries: 0 } };
  return { ...out, say: `${lead} ${introduce(n)}`, lesson: { ...p.lesson, wordIndex: i, step: 'open', tries: 0 } };
}
