/** Where the child is, so changing the language (which reloads the page) brings them back to the same screen. */
export interface Place { view?: unknown; open?: string | null; draft?: unknown; /** Something on screen is not saved yet. */ unsaved?: boolean }
const KEY = 'my-world/place';
let now: Place = {};
let before: Place = {};
try { before = JSON.parse(sessionStorage.getItem(KEY) ?? '{}') as Place; sessionStorage.removeItem(KEY); } catch { /* start at the beginning */ }
export const cameFrom = () => before;
/** The saved place is for the first screen only. */
export const arrived = () => { before = {}; };
export const at = (p: Place) => { now = { ...now, ...p }; remember(); };

/* Closing the app: the next visit opens the same island and activity again. */
const LAST = 'my-world/last';
type Last = Record<string, Pick<Place, 'view' | 'open'>>;
let who: string | null = null;
const read = (): Last => { try { return JSON.parse(localStorage.getItem(LAST) ?? '{}') as Last; } catch { return {}; } };
const write = (l: Last) => { try { localStorage.setItem(LAST, JSON.stringify(l)); } catch { /* only the place is lost, never the progress */ } };
export const playing = (id: string | null) => { who = id; };
function remember() {
  const v = now.view as { at?: string } | undefined;
  if (who && v && v.at !== 'hello' && v.at !== 'creator') write({ ...read(), [who]: { view: now.view, open: now.open ?? null } });
}
/** Where this child stopped last time. The island reads the activity from cameFrom(). */
export function resume(id: string): unknown {
  const last = read()[id];
  if (last) { before = last; setTimeout(arrived, 4000); }
  return last?.view;
}
export const forget = (id: string) => { const l = read(); delete l[id]; write(l); };
export const current = () => now;
export const keepPlace = () => { try { sessionStorage.setItem(KEY, JSON.stringify({ view: now.view, open: now.open, draft: now.draft })); } catch { /* the page simply starts at the beginning */ } };
