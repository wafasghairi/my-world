export type Lang = 'en' | 'fr' | 'ar';
export type Emotion = 'happy' | 'excited' | 'cool' | 'calm' | 'cheeky' | 'thinking' | 'surprised' | 'caring';
export type Pose = 'idle' | 'walk' | 'wave' | 'jump' | 'celebrate' | 'point' | 'think';

export interface Look {
  face: string;
  skin: string;
  eyes: string;
  eyeColor: string;
  brows: string;
  hair: string;
  hairColor: string;
  outfit: string;
  outfitColor: string;
  shoes: string;
  shoeColor: string;
  headwear: string;
  eyewear: string;
  extra: string;
  expression: Emotion;
  voice: string;
}

export type IslandId =
  | 'vocabulary' | 'science' | 'animals' | 'space'
  | 'geography' | 'brain' | 'creativity' | 'lab';

export interface ChatMessage {
  from: 'teacher' | 'child';
  text: string;
  emotion?: Emotion;
}

/** Where the child is in the daily conversation lesson. */
export interface LessonState {
  date: string;
  wordIndex: number;
  step: 'intro' | 'open' | 'check' | 'done';
  tries: number;
}

export type MissionKind = 'word' | 'quiz' | 'talk' | 'brain' | 'visit' | 'create' | 'treasure';
export interface Mission {
  id: string;
  kind: MissionKind;
  label: string;
  goal: number;
  progress: number;
  claimed: boolean;
}

export interface Daily {
  date: string;
  wordIds: string[];
  missions: Mission[];
  treasureFound: boolean;
  visited: IslandId[];
}

export interface Artwork { id: string; date: string; image: string }
export interface Story { id: string; date: string; title: string; text: string }

export interface Settings {
  sound: boolean;
  speech: boolean;
  subtitles: boolean;
  /** Grown-up opt-ins. Both send data off the device, so both start off. */
  mic: boolean;
  ai: boolean;
  unlockAll: boolean;
}

export interface Profile {
  id: string;
  name: string;
  createdAt: string;
  look: Look | null;
  characterName: string;
  stars: number;
  points: number;
  done: Record<string, { best: number; times: number }>;
  learned: string[];
  trophies: string[];
  items: string[];
  streak: number;
  lastDay: string;
  daily: Daily;
  chat: ChatMessage[];
  lesson: LessonState;
  drawings: Artwork[];
  stories: Story[];
  settings: Settings;
  mapSpot: string;
}
