import { loc } from '../i18n';
import type { IslandId, Profile } from './types';

export interface IslandInfo {
  id: IslandId;
  name: string;
  needs: number;
  tagline: string;
  hello: string;
  /** position in the 1800 x 1200 map */
  x: number;
  y: number;
}

export const ISLANDS: IslandInfo[] = loc([
  { id: 'vocabulary', name: 'Vocabulary Island', needs: 0, tagline: 'Five new words every day', hello: 'Welcome to Vocabulary Island! Five shiny new words are waiting for us today.', x: 560, y: 390 },
  { id: 'science', name: 'Science Island', needs: 0, tagline: 'Find out how things work', hello: 'This is Science Island! Pick a big question and we will play with the answer.', x: 1240, y: 390 },
  { id: 'animals', name: 'Animal Kingdom', needs: 5, tagline: 'Meet amazing creatures', hello: 'Shhh, listen! The Animal Kingdom is full of creatures. Who shall we meet?', x: 520, y: 830 },
  { id: 'brain', name: 'Brain Games', needs: 10, tagline: 'Puzzles, mazes and memory', hello: 'Brain Games! Let us give our brains a good stretch.', x: 1270, y: 830 },
  { id: 'creativity', name: 'Creativity World', needs: 16, tagline: 'Draw, colour and tell stories', hello: 'In Creativity World there are no wrong answers. What shall we make?', x: 220, y: 610 },
  { id: 'space', name: 'Space Adventure', needs: 24, tagline: 'Fly to the planets', hello: 'Helmets on! Space is huge, and we are going to explore it together.', x: 900, y: 190 },
  { id: 'geography', name: 'Geography World', needs: 34, tagline: 'Travel around the globe', hello: 'Pack your bag! Tap the map and we will travel anywhere on Earth.', x: 1580, y: 610 },
  { id: 'lab', name: 'Science Lab', needs: 45, tagline: 'Real experiments at home', hello: 'Welcome to the lab! Find a grown-up to help, then choose an experiment.', x: 900, y: 1010 },
]);

export const islandById = (id: IslandId) => ISLANDS.find((i) => i.id === id)!;
export const isUnlocked = (p: Profile, id: IslandId) =>
  p.settings.unlockAll || p.stars >= islandById(id).needs;
