/** Where the child is, so changing the language (which reloads the page) brings them back to the same screen. */
export interface Place { view?: unknown; open?: string | null; draft?: unknown; /** Something on screen is not saved yet. */ unsaved?: boolean }
const KEY = 'my-world/place';
let now: Place = {};
let before: Place = {};
try { before = JSON.parse(sessionStorage.getItem(KEY) ?? '{}') as Place; sessionStorage.removeItem(KEY); } catch { /* start at the beginning */ }
export const cameFrom = () => before;
/** The saved place is for the first screen only. */
export const arrived = () => { before = {}; };
export const at = (p: Place) => { now = { ...now, ...p }; };
export const current = () => now;
export const keepPlace = () => { try { sessionStorage.setItem(KEY, JSON.stringify({ view: now.view, open: now.open, draft: now.draft })); } catch { /* the page simply starts at the beginning */ } };
