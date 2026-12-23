/** Downloads the teacher's voice (129 MB) into voice-model/. Needed once on each computer that runs the server. */
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
const URL_ = 'https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/sherpa-onnx-supertonic-3-tts-int8-2026-05-11.tar.bz2';
const SHA = '82fa96f91c4ef8abaae3a14a3f4153facf88bed821d1f7331cec2700f432c427';
if (existsSync('voice-model/vocoder.int8.onnx')) { console.log('The voice is already installed.'); process.exit(0); }
console.log('Downloading the voice (129 MB)...');
const res = await fetch(URL_);
if (!res.ok) throw new Error(`Download failed: ${res.status}`);
const data = Buffer.from(await res.arrayBuffer());
if (createHash('sha256').update(data).digest('hex') !== SHA) throw new Error('The downloaded file is not the expected one, so it was not used.');
mkdirSync('voice-model', { recursive: true });
writeFileSync('voice-model/pack.tar.bz2', data);
execFileSync('tar', ['-xjf', 'pack.tar.bz2', '--strip-components=1'], { cwd: 'voice-model', stdio: 'inherit' });
rmSync('voice-model/pack.tar.bz2');
console.log('Done. Restart My World.');
