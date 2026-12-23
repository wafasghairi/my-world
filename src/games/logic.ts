import { tr } from '../i18n';
/** Pure puzzle generators, kept apart from the screens so they can be tested. */
import { shuffle } from '../data/quiz';

export interface Maze { size: number; /** open[r][c] = directions you can walk: N E S W */ open: boolean[][][] }
export const DIRS = [[-1, 0], [0, 1], [1, 0], [0, -1]] as const;
/** Depth-first carving makes a perfect maze: always exactly one way between any two cells. */
export function makeMaze(size: number, rnd: () => number = Math.random): Maze {
  const open = Array.from({ length: size }, () => Array.from({ length: size }, () => [false, false, false, false]));
  const seen = Array.from({ length: size }, () => Array(size).fill(false));
  const stack = [[0, 0]];
  seen[0][0] = true;
  while (stack.length) {
    const [r, c] = stack[stack.length - 1];
    const d = shuffle([0, 1, 2, 3], rnd).find((k) => { const nr = r + DIRS[k][0], nc = c + DIRS[k][1]; return nr >= 0 && nc >= 0 && nr < size && nc < size && !seen[nr][nc]; });
    if (d === undefined) { stack.pop(); continue; }
    const nr = r + DIRS[d][0], nc = c + DIRS[d][1];
    open[r][c][d] = true; open[nr][nc][(d + 2) % 4] = true; seen[nr][nc] = true;
    stack.push([nr, nc]);
  }
  return { size, open };
}

/** 3x3 sliding puzzle; 8 is the gap. Shuffled by legal moves, so it can always be solved. */
export const slideNeighbours = (gap: number) => [gap >= 3 ? gap - 3 : -1, gap < 6 ? gap + 3 : -1, gap % 3 > 0 ? gap - 1 : -1, gap % 3 < 2 ? gap + 1 : -1].filter((x) => x >= 0);
export function makeSlide(moves: number, rnd: () => number = Math.random): number[] {
  let t = [0, 1, 2, 3, 4, 5, 6, 7, 8], prev = -1;
  for (let i = 0; i < moves || solvedSlide(t); i++) {
    const gap = t.indexOf(8);
    const opts = slideNeighbours(gap).filter((x) => x !== prev);
    const pick = opts[Math.floor(rnd() * opts.length)];
    t = [...t]; [t[gap], t[pick]] = [t[pick], t[gap]]; prev = gap;
  }
  return t;
}
export const solvedSlide = (t: number[]) => t.every((v, i) => v === i);

export interface PatternQ { seq: string[]; answer: string; options: string[]; why: string }
const SHAPES = ['🔴', '🔵', '🟡', '🟢', '🟣', '🟠'];
export function makePattern(level: number, rnd: () => number = Math.random): PatternQ {
  const kind = Math.floor(rnd() * (level > 1 ? 4 : 2));
  if (kind >= 2) {
    const step = 2 + Math.floor(rnd() * (level + 1)), start = 1 + Math.floor(rnd() * 6);
    const n = kind === 2 ? [0, 1, 2, 3, 4].map((i) => start + i * step) : [0, 1, 2, 3, 4].map((i) => start * 2 ** i);
    const options = [n[4], n[4] + (kind === 2 ? 1 : 2), n[4] - (kind === 2 ? 1 : start)].map(String);
    return { seq: n.slice(0, 4).map(String), answer: String(n[4]), options, why: kind === 2 ? tr('We add {0} every time.', step) : tr('Every number is double the one before.') };
  }
  const [a, b, c] = shuffle(SHAPES, rnd);
  const unit = kind === 0 ? (level > 1 ? [a, b, c] : [a, b]) : [a, a, b];
  const len = unit.length * 2 + (kind === 0 ? 1 : 2);
  const seq = Array.from({ length: len }, (_, i) => unit[i % unit.length]);
  const answer = unit[len % unit.length];
  return { seq, answer, options: [answer, ...[a, b, c].filter((x) => x !== answer)], why: tr('The group {0} repeats again and again.', unit.join(' ')) };
}

export interface ProblemQ { q: string; art: string; answer: number; options: number[]; why: string }
export function makeProblem(level: number, rnd: () => number = Math.random): ProblemQ {
  const n = (a: number, b: number) => a + Math.floor(rnd() * (b - a + 1));
  const kinds = [
    () => { const a = n(6, 9 + level * 5), b = n(2, 5); return { art: '🥮', q: tr('There are {0} honey cakes. We eat {1}, then grandma brings {2} more. How many are there now?', a, b, b + 2), answer: a + 2, why: tr('{0} minus {1} is {2}. Then {3} plus {4} is {5}.', a, b, a - b, a - b, b + 2, a + 2) }; },
    () => { const a = n(2, 3 + level), b = n(3, 5 + level); return { art: '🚣', q: tr('{0} boats are at sea. Each boat carries {1} sailors. How many sailors are there?', a, b), answer: a * b, why: tr('{0} groups of {1} make {2}.', a, b, a * b) }; },
    () => { const f = n(2, 4), each = n(2, 3 + level); return { art: '🍬', q: tr('{0} friends share {1} sweets equally. How many does each friend get?', f, f * each), answer: each, why: tr('{0} shared between {1} is {2}.', f * each, f, each) }; },
    () => { const a = n(5, 10 + level * 4), d = n(3, 8); return { art: '🐢', q: tr('The turtle has walked {0} steps. The beach is {1} steps from the start. How many steps are left?', a, a + d), answer: d, why: tr('{0} minus {1} is {2}.', a + d, a, d) }; },
    () => { const c = n(2, 4), b = n(2, 4); return { art: '🐐', q: tr('In a field there are {0} goats and {1} ducks. How many legs are there in all?', c, b), answer: c * 4 + b * 2, why: tr('{0} goats have {1} legs and {2} ducks have {3}. Together: {4}.', c, c * 4, b, b * 2, c * 4 + b * 2) }; },
  ];
  const k = kinds[Math.floor(rnd() * kinds.length)]();
  const options = [k.answer];
  for (const d of shuffle([1, 2, 3, -1, -2, 4], rnd)) if (options.length < 3 && k.answer + d > 0) options.push(k.answer + d);
  return { ...k, options };
}

export interface LogicQ { q: string; a: string[]; why: string; art: string }
export const LOGIC: LogicQ[] = [
  { art: '🏃', q: tr('Lina is faster than Sami. Sami is faster than Adam. Who is the slowest?'), a: [tr('Adam'), tr('Lina'), tr('Sami')], why: tr('Lina beats Sami, and Sami beats Adam, so Adam is last.') },
  { art: '📦', q: tr('There are three boxes: red, blue and green. The gift is not in the red box. It is not in the green box. Where is it?'), a: [tr('In the blue box'), tr('In the red box'), tr('In the green box')], why: tr('We crossed out two boxes, so only blue is left.') },
  { art: '🐦', q: tr('All birds have feathers. A penguin is a bird. What do we know?'), a: [tr('A penguin has feathers'), tr('A penguin can fly'), tr('All feathers are birds')], why: tr('If every bird has feathers, penguins do too.') },
  { art: '📅', q: tr('If yesterday was Monday, what day is tomorrow?'), a: [tr('Wednesday'), tr('Tuesday'), tr('Sunday')], why: tr('Yesterday Monday, today Tuesday, tomorrow Wednesday.') },
  { art: '🧦', q: tr('A drawer has only red and blue socks. It is dark. How many socks must you take to be sure of a matching pair?'), a: [tr('Three'), tr('Two'), tr('Ten')], why: tr('Two could be different, but a third must match one of them.') },
  { art: '🌲', q: tr('Which one does not belong: apple, banana, carrot, orange?'), a: [tr('Carrot'), tr('Banana'), tr('Apple')], why: tr('A carrot is a root vegetable. The others are fruits.') },
  { art: '⚖️', q: tr('One melon weighs the same as three oranges. How many oranges weigh the same as two melons?'), a: [tr('Six'), tr('Five'), tr('Three')], why: tr('Each melon is three oranges, and three plus three is six.') },
  { art: '🕯️', q: tr('What gets shorter the longer it stands?'), a: [tr('A burning candle'), tr('A tree'), tr('A road')], why: tr('A candle melts little by little as it burns.') },
  { art: '👧', q: tr('Nour has two brothers. Each brother has one sister. How many children are there?'), a: [tr('Three'), tr('Four'), tr('Five')], why: tr('The one sister of both brothers is Nour herself: two boys and Nour.') },
  { art: '🚪', q: tr('Glove is to hand as sock is to…'), a: [tr('Foot'), tr('Shoe'), tr('Leg')], why: tr('A glove covers a hand, and a sock covers a foot.') },
];
