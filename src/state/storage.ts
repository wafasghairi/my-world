import type { Look, Profile, Settings } from './types';
import { dayKey, dayNumber, makeDaily } from './rewards';

const HOME = 'my-world/v1';
let KEY = HOME;
/** Each Google account has its own save on this device. */
export const useAccountStorage = (uid: string) => { KEY = `${HOME}/${uid}`; };
/** Worlds made on this device with only a name, so a child can bring one along when signing in. */
export function homeWorlds(): Profile[] {
  if (KEY === HOME) return [];
  try { return ((JSON.parse(localStorage.getItem(HOME) ?? '{}') as Partial<SaveFile>).profiles ?? []).map(repair).filter((p): p is Profile => !!p); } catch { return []; }
}
/** True when this browser event means another tab has just saved. */
export const isOurSave = (e: StorageEvent) => e.key === KEY && !!e.newValue;
export interface SaveFile { profiles: Profile[]; activeId: string | null }

export const DEFAULT_SETTINGS: Settings = { sound: true, speech: true, subtitles: true, mic: false, ai: false, unlockAll: false };

export const DEFAULT_LOOK: Look = {
  face: 'round', skin: '#E0A47C', eyes: 'round', eyeColor: '#6B3F1D', brows: 'soft',
  hair: 'curly', hairColor: '#2B1B14', outfit: 'explorer', outfitColor: '#1F86C9',
  shoes: 'sneakers', shoeColor: '#E8378C', headwear: 'none', eyewear: 'none', extra: 'backpack',
  expression: 'happy', voice: 'bright',
};

export function newProfile(name: string): Profile {
  const day = dayKey();
  const p: Profile = {
    id: `p${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    name, createdAt: day, look: null, characterName: '', stars: 0, points: 0,
    done: {}, learned: [], trophies: [], items: [], streak: 1, lastDay: day,
    daily: { date: day, wordIds: [], missions: [], treasureFound: false, visited: [] },
    chat: [], lesson: { date: day, wordIndex: 0, step: 'intro', tries: 0 },
    drawings: [], stories: [], settings: { ...DEFAULT_SETTINGS }, mapSpot: 'home',
  };
  p.daily = makeDaily(p, day);
  return p;
}

/** Roll a profile forward to today: fresh words and missions, streak kept only if yesterday was played. */
export function refreshDay(p: Profile, today = dayKey()): Profile {
  if (p.daily.date === today) return p;
  const gap = dayNumber(today) - dayNumber(p.lastDay);
  const streak = gap === 1 ? p.streak + 1 : gap <= 0 ? p.streak : 1;
  return {
    ...p, streak, lastDay: today, daily: makeDaily(p, today),
    lesson: { date: today, wordIndex: 0, step: 'intro', tries: 0 },
  };
}

/** Fill in anything missing so an older or partly damaged save still opens. */
export function repair(raw: Partial<Profile>): Profile | null {
  if (!raw || typeof raw.id !== 'string' || typeof raw.name !== 'string') return null;
  const base = newProfile(raw.name);
  return {
    ...base, ...raw,
    look: raw.look ? { ...DEFAULT_LOOK, ...raw.look } : null,
    settings: { ...DEFAULT_SETTINGS, ...raw.settings },
    daily: raw.daily?.date && raw.daily.wordIds?.length ? { ...base.daily, ...raw.daily } : base.daily,
    lesson: { ...base.lesson, ...raw.lesson },
  } as Profile;
}

export function load(): SaveFile {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { profiles: [], activeId: null };
    const data = JSON.parse(raw) as SaveFile;
    return { profiles: (data.profiles ?? []).map(repair).filter((p): p is Profile => !!p), activeId: data.activeId ?? null };
  } catch (err) {
    console.error('Save file could not be read', err);
    // Keep the unreadable data aside instead of overwriting it.
    try { localStorage.setItem(`${KEY}/damaged`, localStorage.getItem(KEY) ?? ''); } catch { /* storage unavailable */ }
    return { profiles: [], activeId: null };
  }
}

/** Returns false when the device refuses to store (full or blocked), so the UI can say so. */
export function save(data: SaveFile): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
    return true;
  } catch (err) {
    console.error('Progress could not be saved', err);
    return false;
  }
}
