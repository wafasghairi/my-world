/**
 * Small server for My World: serves the built app and, when an Anthropic credential is configured,
 * lets the teacher hold real conversations. The API key lives here and never reaches the browser.
 */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { networkInterfaces } from 'node:os';
import { dirname, extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { askTeacher, parseRequest, BadRequest } from './teacher.mjs';
import { busy, parseVoice, sayAloud, voiceInstalled, warmUp } from './voice.mjs';
import { createAccounts } from './accounts.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const envFile = join(root, '.env');
if (existsSync(envFile)) process.loadEnvFile(envFile);
const DIST = join(root, 'dist');
const PORT = Number(process.env.PORT) || 4173;
/** This computer only, unless SHARE=1 opens the app to the home Wi-Fi. */
const SHARE = process.env.SHARE === '1' || process.argv.includes('--share');
const hasAi = () => Boolean(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN || process.env.MY_WORLD_AI === '1');

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png' };
const accounts = createAccounts({ clientId: process.env.GOOGLE_CLIENT_ID?.trim() || '', dir: process.env.DATA_DIR || join(root, 'data') });
// Nothing may load from, or talk to, any other site. Google's sign-in button is the only exception, and only once it is set up.
const g = accounts.clientId ? 'https://accounts.google.com/gsi/' : '';
const SECURITY = {
  'x-content-type-options': 'nosniff', 'x-frame-options': 'SAMEORIGIN',
  'referrer-policy': g ? 'strict-origin-when-cross-origin' : 'no-referrer',
  ...(g ? { 'cross-origin-opener-policy': 'same-origin-allow-popups' } : {}),
  'content-security-policy': `default-src 'self'; script-src 'self' ${g && `${g}client`}; img-src 'self' data:; style-src 'self' 'unsafe-inline' ${g && `${g}style`}; connect-src 'self' ${g}; frame-src 'self' ${g}; font-src 'self' data:; form-action 'none'; base-uri 'none'`,
};
const json = (res, code, body) => { res.writeHead(code, { 'content-type': 'application/json', 'cache-control': 'no-store', ...SECURITY }); res.end(JSON.stringify(body)); };

/** A cap per device, so a stuck key or a curious visitor cannot run up a bill. */
const hits = new Map();
function allowed(kind, req, max) {
  const now = Date.now(), key = `${kind} ${req.socket.remoteAddress}`;
  const recent = (hits.get(key) ?? []).filter((t) => now - t < 60_000);
  if (recent.length >= max) return false;
  hits.set(key, [...recent, now]);
  return true;
}
async function body(req, max = 32_000) {
  let size = 0; const chunks = [];
  for await (const c of req) { size += c.length; if (size > max) throw new BadRequest('too large'); chunks.push(c); }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch { throw new BadRequest('not json'); }
}

const server = createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (path.startsWith('/api/') && req.method !== 'GET' && !req.headers['content-type']?.startsWith('application/json')) return json(res, 415, { error: 'JSON only' }); // so another website cannot post here from a visitor's browser
    const me = accounts.who(req);
    // Google allows sign-in only on this computer or over https; there it is required, elsewhere a name is enough.
    const online = req.headers['x-forwarded-proto'] === 'https';
    if (path === '/api/status') return json(res, 200, { ai: hasAi(), voice: voiceInstalled(), google: accounts.clientId || null, me });
    if (path === '/api/login' && req.method === 'POST') {
      if (!accounts.clientId) return json(res, 503, { error: 'Google sign-in is not set up' });
      if (!allowed('login', req, 20)) return json(res, 429, { error: 'Too many tries' });
      const uid = await accounts.verify((await body(req)).credential);
      if (!uid) return json(res, 401, { error: 'Google did not confirm this account' });
      res.setHeader('set-cookie', accounts.cookie(uid, online));
      return json(res, 200, { me: uid });
    }
    if (path === '/api/logout' && req.method === 'POST') { res.setHeader('set-cookie', accounts.cookie('', online)); return json(res, 200, {}); }
    if (path === '/api/world') {
      if (!me) return json(res, 401, { error: 'Please sign in' });
      if (req.method === 'GET') return json(res, 200, await accounts.read(me));
      if (req.method === 'PUT') { const out = await accounts.write(me, await body(req, 6_000_000)); return json(res, out.conflict ? 409 : 200, out); }
      return json(res, 405, { error: 'GET or PUT only' });
    }
    if (path === '/api/voice' || path === '/api/teacher') {
      if (req.method !== 'POST') return json(res, 405, { error: 'POST only' });
      if (accounts.clientId && online && !me) return json(res, 401, { error: 'Please sign in' });
    }
    if (path === '/api/voice') {
      if (!voiceInstalled()) return json(res, 503, { error: 'The voice is not installed' });
      if (busy() || !allowed('voice', req, 150)) return json(res, 429, { error: 'Too many sentences' });
      const wav = await sayAloud(parseVoice(await body(req), (m) => new BadRequest(m)), () => res.destroyed);
      if (!wav) return res.end();
      res.writeHead(200, { 'content-type': 'audio/wav', 'cache-control': 'no-store', ...SECURITY });
      return res.end(wav);
    }
    if (path === '/api/teacher') {
      if (!hasAi()) return json(res, 503, { error: 'AI is not set up' });
      if (!allowed('ai', req, 15)) return json(res, 429, { error: 'Too many messages' });
      return json(res, 200, await askTeacher(parseRequest(await body(req))));
    }
    if (path.startsWith('/api/')) return json(res, 404, { error: 'Not found' });
    let file = normalize(join(DIST, path));
    if (file !== DIST && !file.startsWith(DIST + sep)) return json(res, 403, { error: 'Forbidden' });
    if (!extname(file)) file = join(DIST, 'index.html');
    const data = await readFile(file);
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': path.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache', ...SECURITY });
    res.end(data);
  } catch (err) {
    if (err instanceof BadRequest) return json(res, 400, { error: err.message });
    if (err?.code === 'ENOENT') return json(res, 404, { error: 'Not found' });
    if (err instanceof URIError) return json(res, 400, { error: 'Bad address' });
    // Only the kind of failure is logged, never what the child wrote.
    console.error('Request failed:', err?.name, err?.status ?? '', err?.message ?? '');
    json(res, 502, { error: 'The teacher could not answer' });
  }
});
server.on('error', (e) => { console.error(e.code === 'EADDRINUSE' ? `Port ${PORT} is already in use. My World may already be running, or set PORT to another number.` : e); process.exit(1); });
server.listen(PORT, SHARE ? '0.0.0.0' : '127.0.0.1', () => {
  console.log(`\nMy World is ready.\n  On this computer:   http://localhost:${PORT}`);
  if (SHARE) for (const list of Object.values(networkInterfaces())) for (const n of list ?? []) if (n.family === 'IPv4' && !n.internal) console.log(`  Phone or tablet:    http://${n.address}:${PORT}   (same Wi-Fi)`);
  if (!SHARE) console.log('  For phones and tablets on the same Wi-Fi, run: npm run share');
  console.log(`  Teacher's voice:    ${voiceInstalled() ? 'natural voice ready' : 'device voices only (run: npm run voice)'}`);
  console.log(`  Google sign-in:     ${accounts.clientId ? 'ready' : 'not set up, children just type their name'}`);
  warmUp();
  console.log(`  AI teacher:         ${hasAi() ? 'ready (switch it on in the grown-ups panel)' : 'not set up, the built-in teacher is used'}\n`);
});
