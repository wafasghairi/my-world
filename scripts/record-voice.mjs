/**
 * Records every sentence of the built-in teacher in the natural voice, for hosts that cannot run the server
 * (such as GitHub Pages). Needs the voice model (npm run voice) and ffmpeg. Safe to stop and start again.
 */
import { spawn, spawnSync, fork } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { constants, setPriority } from 'node:os';
import { fileURLToPath } from 'node:url';

const OUT = fileURLToPath(new URL('../voice-web/', import.meta.url));
const WORKERS = Number(process.env.WORKERS || 5);

if (process.send) {
  setPriority(constants.priority.PRIORITY_BELOW_NORMAL);
  const { record } = await import('../server/voice.mjs');
  process.on('message', async (p) => {
    try {
      const wav = await record(p.t, p.lang), tmp = `${OUT}${p.id}.part`;
      await new Promise((ok, no) => {
        const f = spawn('ffmpeg', ['-v', 'error', '-y', '-i', 'pipe:0', '-af', 'silenceremove=start_periods=1:start_threshold=-50dB,apad=pad_dur=0.12', '-ac', '1', '-ar', '24000', '-b:a', '40k', '-map_metadata', '-1', '-f', 'mp3', tmp], { stdio: ['pipe', 'ignore', 'inherit'] });
        f.on('error', no); f.on('close', (c) => (c ? no(new Error(`ffmpeg ${c}`)) : ok())); f.stdin.end(wav);
      });
      renameSync(tmp, `${OUT}${p.id}.mp3`);
      process.send({ ok: true });
    } catch (e) { process.send({ ok: false, text: p.t, why: String(e) }); }
  });
  process.send({ ready: true });
} else {
  if (spawnSync('ffmpeg', ['-version']).error) { console.error('ffmpeg is needed to make the recordings: https://ffmpeg.org'); process.exit(1); }
  mkdirSync(OUT, { recursive: true });
  const { allLines } = await import('./list-lines.mjs');
  const want = new Map(Object.values(await allLines()).flatMap((l) => l.pieces).map((p) => [p.id, p]));
  for (const f of readdirSync(OUT)) if (/\.(mp3|part)$/.test(f) && !want.has(f.replace(/\.\w+$/, ''))) rmSync(OUT + f); // sentences no longer used
  const todo = [...want.values()].filter((p) => !existsSync(`${OUT}${p.id}.mp3`));
  const total = todo.length, start = Date.now(); let done = 0; const failed = [];
  console.log(`${want.size} sentences, ${total} to record`);
  await Promise.all(Array.from({ length: Math.min(WORKERS, total) }, () => new Promise((end) => {
    const w = fork(fileURLToPath(import.meta.url), { env: { ...process.env, VOICE_THREADS: '2' } });
    const next = () => { const p = todo.shift(); if (p) w.send(p); else w.disconnect(); };
    w.on('message', (m) => { if (!m.ready) { done++; if (!m.ok) failed.push(m); if (done % 250 === 0) console.log(`${done}/${total}, ${Math.round((Date.now() - start) / 1000)} s`); } next(); });
    w.on('exit', end);
  })));
  const have = [...want.keys()].filter((id) => existsSync(`${OUT}${id}.mp3`)).sort();
  writeFileSync(`${OUT}index.json`, JSON.stringify(have));
  console.log(`${have.length} of ${want.size} recorded in ${Math.round((Date.now() - start) / 1000)} s`, failed.slice(0, 5));
  process.exit(have.length === want.size ? 0 : 1);
}
