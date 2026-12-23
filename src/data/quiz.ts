/** A question. The first answer is always the right one; the screen shuffles them. */
export interface Question { q: string; a: string[]; why: string; art?: string; img?: string; say?: string }
export function shuffle<T>(list: T[], rnd: () => number = Math.random): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export const sample = <T,>(list: T[], n: number) => shuffle(list).slice(0, n);
/** Three stars for a clean run, two for most, one for trying. */
export const starsFor = (right: number, total: number) => (right === total ? 3 : right >= total * 0.6 ? 2 : 1);
