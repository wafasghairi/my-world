import { createServer } from 'vite';
import { readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
export async function allLines() {
  const dict = (l) => JSON.parse(readFileSync(new URL(`../src/i18n/${l}.json`, import.meta.url), 'utf8'));
  const D = { en: {}, fr: dict('fr'), ar: dict('ar') }, keys = Object.keys(D.fr);
  return Object.fromEntries(await Promise.all(['en', 'fr', 'ar'].map(async (l) => {
    const s = await createServer({ configFile: false, cacheDir: `${tmpdir()}/my-world-lines-${l}`, server: { middlewareMode: true, watch: null, hmr: false, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } });
    try { return [l, await (await s.ssrLoadModule('/scripts/lines.ts')).lines(l, D[l], keys)]; } finally { await s.close(); }
  })));
}
