/**
 * The teacher's natural voice: Supertonic 3, running on this computer. No text leaves the machine.
 * Without the voice-model folder the app falls back to the voices of the device.
 */
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = process.env.VOICE_DIR || join(dirname(fileURLToPath(import.meta.url)), '..', 'voice-model');
const file = (n) => join(DIR, n);
export const voiceInstalled = () => existsSync(file('vocoder.int8.onnx'));

/** Speaker number and speed for each voice a child can choose. "tiny" is raised further in the browser. */
const STYLES = { bright: { sid: 1, speed: 1 }, calm: { sid: 0, speed: 0.95 }, deep: { sid: 6, speed: 1 }, tiny: { sid: 1, speed: 0.92 } };
const LANGS = ['en', 'fr', 'ar'];
/** Five steps sound as clean as eight and are ready almost twice as fast; three steps distort. */
const STEPS = 5;

let engine;
function load() {
  engine ??= (async () => {
    const sherpa = createRequire(import.meta.url)('sherpa-onnx-node');
    const tts = new sherpa.OfflineTts({
      model: {
        supertonic: {
          durationPredictor: file('duration_predictor.int8.onnx'), textEncoder: file('text_encoder.int8.onnx'),
          vectorEstimator: file('vector_estimator.int8.onnx'), vocoder: file('vocoder.int8.onnx'),
          ttsJson: file('tts.json'), unicodeIndexer: file('unicode_indexer.bin'), voiceStyle: file('voice.bin'),
        },
        numThreads: Number(process.env.VOICE_THREADS) || Math.max(1, Math.min(6, Math.floor(availableParallelism() / 2))), provider: 'cpu',
      },
      maxNumSentences: 1,
    });
    return { sherpa, tts };
  })();
  engine.catch(() => { engine = undefined; });
  return engine;
}
/** Load early, so the first hello is quick. */
export const warmUp = () => { if (voiceInstalled()) load().catch((e) => console.error('The voice could not start:', e.message)); };

/** 16-bit WAV, brought to an even loudness. */
export function toWav(samples, rate) {
  let peak = 0;
  for (const v of samples) peak = Math.max(peak, Math.abs(v));
  const gain = peak > 0 ? Math.min(3, 0.85 / peak) : 1;
  const b = Buffer.alloc(44 + samples.length * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + samples.length * 2, 4); b.write('WAVEfmt ', 8);
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(rate, 24); b.writeUInt32LE(rate * 2, 28);
  b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(samples.length * 2, 40);
  samples.forEach((v, i) => b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v * gain)) * 32767), 44 + i * 2));
  return b;
}

export function parseVoice(b, bad) {
  if (typeof b?.text !== 'string' || !LANGS.includes(b.lang)) throw bad('text and lang expected');
  const text = b.text.replace(/\s+/g, ' ').trim().slice(0, 400);
  if (!/[\p{L}\p{N}]/u.test(text)) throw bad('nothing to say');
  return { text, lang: b.lang, style: Object.hasOwn(STYLES, b.style) ? b.style : 'bright' };
}

/** For recordings made in advance (scripts/record-voice.mjs): twice the steps, because nobody is waiting. */
export async function record(text, lang) {
  const { sherpa, tts } = await load();
  const audio = await tts.generateAsync({ text, enableExternalBuffer: false, generationConfig: new sherpa.GenerationConfig({ sid: STYLES.bright.sid, speed: 1, numSteps: 10, extra: { lang } }) });
  return toWav(audio.samples, audio.sampleRate);
}

/** Recent sentences stay in memory only: they can contain a child's name, so they are never written to disk. */
const cache = new Map();
let line = Promise.resolve(), waiting = 0;
export const busy = () => waiting >= 12;
export function sayAloud({ text, lang, style }, gone = () => false) {
  const key = `${style}|${lang}|${text}`;
  const hit = cache.get(key);
  if (hit) { cache.delete(key); cache.set(key, hit); return Promise.resolve(hit); }
  waiting++;
  const job = line.then(async () => {
    if (gone()) return null;
    const again = cache.get(key);
    if (again) return again;
    const { sherpa, tts } = await load();
    const { sid, speed } = STYLES[style];
    const audio = await tts.generateAsync({ text, enableExternalBuffer: false, generationConfig: new sherpa.GenerationConfig({ sid, speed, numSteps: STEPS, extra: { lang } }) });
    const wav = toWav(audio.samples, audio.sampleRate);
    cache.set(key, wav);
    if (cache.size > 150) cache.delete(cache.keys().next().value);
    return wav;
  }).finally(() => { waiting--; });
  line = job.catch(() => {});
  return job;
}
