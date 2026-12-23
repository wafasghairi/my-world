import { ISLANDS } from '../state/islands';
export const HOME = { x: 900, y: 600 };
export const spot = (id: string) => (id === 'home' ? HOME : ISLANDS.find((i) => i.id === id) ?? HOME);
export const BRIDGES: [string, string][] = [
  ['home', 'vocabulary'], ['home', 'science'], ['home', 'animals'], ['home', 'brain'], ['vocabulary', 'creativity'], ['animals', 'creativity'],
  ['vocabulary', 'space'], ['science', 'space'], ['science', 'geography'], ['brain', 'geography'], ['animals', 'lab'], ['brain', 'lab']];
/** Shortest walk across the bridges (breadth-first), including both ends. */
export function route(from: string, to: string): string[] {
  const seen = new Map<string, string | null>([[from, null]]);
  const queue = [from];
  while (queue.length) {
    const cur = queue.shift()!;
    if (cur === to) break;
    for (const [a, b] of BRIDGES) {
      const next = a === cur ? b : b === cur ? a : null;
      if (next && !seen.has(next)) { seen.set(next, cur); queue.push(next); }
    }
  }
  if (!seen.has(to)) return [from];
  const path: string[] = [];
  for (let c: string | null = to; c; c = seen.get(c) ?? null) path.unshift(c);
  return path;
}
/** Where the day's treasure hides: open water spots, a different one each day. */
export const TREASURE_SPOTS = [{ x: 330, y: 200 }, { x: 1480, y: 180 }, { x: 1560, y: 980 }, { x: 230, y: 1010 }, { x: 1160, y: 620 }, { x: 640, y: 610 }, { x: 640, y: 1080 }];
