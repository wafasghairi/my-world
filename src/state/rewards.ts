import { loc } from '../i18n';
import type { Daily, IslandId, Mission, MissionKind, Profile } from './types';
import { ISLANDS, isUnlocked } from './islands';
import { WORDS } from '../data/words';

export const WORDS_PER_DAY = 5;

/** Local calendar day, so "tomorrow" starts at the child's midnight. */
export function dayKey(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
export function dayNumber(key: string): number {
  const [y, m, d] = key.split('-').map(Number);
  return Math.floor(Date.UTC(y, m - 1, d) / 86400000);
}

/* ---------- levels ---------- */
const LEVEL_NAMES = loc(['Little Explorer', 'Curious Explorer', 'Brave Adventurer', 'Island Expert', 'Star Captain', 'Wise Wizard', 'World Champion', 'Legend']);
/** Level n needs 100, 250, 450, 700... points: each level is 50 longer than the last. */
export function levelFor(points: number) {
  let level = 1, start = 0, size = 100;
  while (points >= start + size) { start += size; size += 50; level++; }
  return { level, into: points - start, size, title: LEVEL_NAMES[Math.min(level - 1, LEVEL_NAMES.length - 1)] };
}

/* ---------- daily words ---------- */
/** The next unlearned words in order; when the bank runs out, older words come back for review. */
export function pickDailyWords(learned: string[], day: string): string[] {
  const fresh = WORDS.filter((w) => !learned.includes(w.id)).slice(0, WORDS_PER_DAY).map((w) => w.id);
  if (fresh.length === WORDS_PER_DAY) return fresh;
  const pool = WORDS.map((w) => w.id).filter((id) => !fresh.includes(id));
  const start = (dayNumber(day) * WORDS_PER_DAY) % pool.length;
  while (fresh.length < WORDS_PER_DAY) fresh.push(pool[(start + fresh.length) % pool.length]);
  return fresh;
}

/* ---------- missions ---------- */
const POOL: { kind: MissionKind; label: string; goal: number; island?: IslandId }[] = loc([
  { kind: 'word', label: 'Learn 5 new words', goal: 5 },
  { kind: 'quiz', label: 'Finish 2 quizzes or games', goal: 2 },
  { kind: 'talk', label: 'Chat with your teacher 3 times', goal: 3 },
  { kind: 'treasure', label: 'Find the hidden treasure on the map', goal: 1 },
  { kind: 'visit', label: 'Visit 2 islands', goal: 2 },
  { kind: 'brain', label: 'Win a brain game', goal: 1, island: 'brain' },
  { kind: 'create', label: 'Make a drawing or a story', goal: 1, island: 'creativity' },
]);
export function makeMissions(p: Profile, day: string): Mission[] {
  const open = POOL.filter((m) => m.kind !== 'word' && (!m.island || isUnlocked(p, m.island)));
  const n = dayNumber(day);
  const first = open[n % open.length];
  const rest = open.filter((m) => m !== first);
  const second = rest[(n * 3 + 1) % rest.length];
  return [POOL[0], first, second].map((m) => ({ id: `${day}-${m.kind}`, kind: m.kind, label: m.label, goal: m.goal, progress: 0, claimed: false }));
}
export function makeDaily(p: Profile, day: string): Daily {
  return { date: day, wordIds: pickDailyWords(p.learned, day), missions: makeMissions(p, day), treasureFound: false, visited: [] };
}
/** Missions are saved with their text, so look the text up again in case the language has changed. */
export const missionLabel = (m: Mission) => POOL.find((x) => x.kind === m.kind)?.label ?? m.label;
export const MISSION_STARS = 3;

/* ---------- collectibles ---------- */
export interface Item { id: string; name: string; art: string; from: IslandId | 'treasure' }
export const ITEMS: Item[] = loc([
  { id: 'feather', name: 'Golden quill', art: '🪶', from: 'vocabulary' },
  { id: 'scroll', name: 'Secret scroll', art: '📜', from: 'vocabulary' },
  { id: 'key', name: 'Word key', art: '🗝️', from: 'vocabulary' },
  { id: 'magnet', name: 'Super magnet', art: '🧲', from: 'science' },
  { id: 'bulb', name: 'Bright idea', art: '💡', from: 'science' },
  { id: 'cloud', name: 'Pocket cloud', art: '🌦️', from: 'science' },
  { id: 'paw', name: 'Paw print', art: '🐾', from: 'animals' },
  { id: 'egg', name: 'Mystery egg', art: '🥚', from: 'animals' },
  { id: 'butterfly', name: 'Butterfly friend', art: '🦋', from: 'animals' },
  { id: 'moonrock', name: 'Moon rock', art: '🌑', from: 'space' },
  { id: 'comet', name: 'Tiny comet', art: '☄️', from: 'space' },
  { id: 'ufo', name: 'Toy saucer', art: '🛸', from: 'space' },
  { id: 'compass', name: 'Old compass', art: '🧭', from: 'geography' },
  { id: 'globe', name: 'Spinning globe', art: '🌍', from: 'geography' },
  { id: 'boat', name: 'Little sailboat', art: '⛵', from: 'geography' },
  { id: 'puzzle', name: 'Magic puzzle piece', art: '🧩', from: 'brain' },
  { id: 'crystal', name: 'Thinking crystal', art: '🔮', from: 'brain' },
  { id: 'dice', name: 'Lucky dice', art: '🎲', from: 'brain' },
  { id: 'palette', name: 'Rainbow palette', art: '🎨', from: 'creativity' },
  { id: 'theatre', name: 'Story masks', art: '🎭', from: 'creativity' },
  { id: 'flask', name: 'Bubbling flask', art: '🧪', from: 'lab' },
  { id: 'volcano', name: 'Mini volcano', art: '🌋', from: 'lab' },
  { id: 'shell', name: 'Singing shell', art: '🐚', from: 'treasure' },
  { id: 'gem', name: 'Sea gem', art: '💎', from: 'treasure' },
  { id: 'coin', name: 'Pirate coin', art: '🪙', from: 'treasure' },
  { id: 'lamp', name: 'Wonder lamp', art: '🪔', from: 'treasure' },
  { id: 'anchor', name: 'Tiny anchor', art: '⚓', from: 'treasure' },
  { id: 'crownjewel', name: 'Lost crown', art: '👑', from: 'treasure' },
]);

/* ---------- trophies ---------- */
export interface Trophy { id: string; name: string; how: string; art: string; test: (p: Profile) => boolean }
const doneIn = (p: Profile, prefix: string) => Object.keys(p.done).filter((k) => k.startsWith(prefix)).length;
export const TROPHIES: Trophy[] = loc([
  { id: 'creator', name: 'Teacher Maker', how: 'Create your own teacher', art: '🧑‍🎨', test: (p) => !!p.look },
  { id: 'words5', name: 'Word Finder', how: 'Learn 5 words', art: '📗', test: (p) => p.learned.length >= 5 },
  { id: 'words25', name: 'Word Collector', how: 'Learn 25 words', art: '📚', test: (p) => p.learned.length >= 25 },
  { id: 'words60', name: 'Word Wizard', how: 'Learn all 60 words', art: '🧙', test: (p) => p.learned.length >= 60 },
  { id: 'scientist', name: 'Young Scientist', how: 'Finish 3 science questions', art: '🔬', test: (p) => doneIn(p, 'science:') >= 3 },
  { id: 'zoologist', name: 'Animal Friend', how: 'Finish 3 animal games', art: '🦁', test: (p) => doneIn(p, 'animals:') >= 3 },
  { id: 'astronaut', name: 'Astronaut', how: 'Complete 3 space missions', art: '🚀', test: (p) => doneIn(p, 'space:') >= 3 },
  { id: 'traveller', name: 'World Traveller', how: 'Finish 3 geography games', art: '🗺️', test: (p) => doneIn(p, 'geography:') >= 3 },
  { id: 'thinker', name: 'Big Thinker', how: 'Win 5 different brain games', art: '🧠', test: (p) => doneIn(p, 'brain:') >= 5 },
  { id: 'artist', name: 'Artist', how: 'Save 3 drawings', art: '🖼️', test: (p) => p.drawings.length >= 3 },
  { id: 'author', name: 'Author', how: 'Write your first story', art: '✍️', test: (p) => p.stories.length >= 1 },
  { id: 'inventor', name: 'Lab Hero', how: 'Do 2 experiments at home', art: '⚗️', test: (p) => doneIn(p, 'lab:') >= 2 },
  { id: 'streak3', name: 'Three in a Row', how: 'Play 3 days in a row', art: '🔥', test: (p) => p.streak >= 3 },
  { id: 'streak7', name: 'Whole Week', how: 'Play 7 days in a row', art: '🌈', test: (p) => p.streak >= 7 },
  { id: 'collector', name: 'Treasure Hunter', how: 'Collect 10 items', art: '🧰', test: (p) => p.items.length >= 10 },
  { id: 'allislands', name: 'Master of the World', how: 'Unlock every island', art: '🏆', test: (p) => ISLANDS.every((i) => p.stars >= i.needs) },
]);

/* ---------- pure updates ---------- */
export interface Gain { stars: number; points: number; items: Item[]; trophies: Trophy[]; islands: IslandId[]; missions: Mission[]; levelUp: number | null }

export function bumpMission(p: Profile, kind: MissionKind, by = 1): { profile: Profile; finished: Mission[] } {
  const finished: Mission[] = [];
  const missions = p.daily.missions.map((m) => {
    if (m.kind !== kind || m.claimed) return m;
    const progress = Math.min(m.goal, m.progress + by);
    const next = { ...m, progress, claimed: progress >= m.goal };
    if (next.claimed) finished.push(next);
    return next;
  });
  const extra = finished.length;
  return {
    profile: { ...p, stars: p.stars + extra * MISSION_STARS, points: p.points + extra * 20, daily: { ...p.daily, missions } },
    finished,
  };
}

export function nextItem(p: Profile, from: Item['from']): Item | undefined {
  return ITEMS.find((i) => i.from === from && !p.items.includes(i.id))
    ?? (from === 'treasure' ? ITEMS.find((i) => !p.items.includes(i.id)) : undefined);
}

/** Compare before/after and add any trophies earned, producing what to celebrate. */
export function settle(before: Profile, after: Profile, items: Item[], missions: Mission[]): { profile: Profile; gain: Gain } {
  const trophies = TROPHIES.filter((t) => !after.trophies.includes(t.id) && t.test(after));
  const profile = trophies.length ? { ...after, trophies: [...after.trophies, ...trophies.map((t) => t.id)] } : after;
  const a = levelFor(before.points).level, b = levelFor(profile.points).level;
  return {
    profile,
    gain: {
      stars: profile.stars - before.stars,
      points: profile.points - before.points,
      items, trophies, missions,
      islands: ISLANDS.filter((i) => !isUnlocked(before, i.id) && isUnlocked(profile, i.id)).map((i) => i.id),
      levelUp: b > a ? b : null,
    },
  };
}
