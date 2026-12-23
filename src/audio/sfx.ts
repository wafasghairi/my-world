/** Small synthesised sound effects: no audio files to download. */
let ctx: AudioContext | null = null;
let on = true;
export const setSoundOn = (v: boolean) => { on = v; };

function tone(freq: number, start: number, dur: number, type: OscillatorType = 'sine', vol = 0.12, slideTo?: number) {
  if (!ctx) return;
  const t = ctx.currentTime + start;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ctx.destination);
  o.start(t); o.stop(t + dur + 0.05);
}

export type Sfx = 'tap' | 'right' | 'soft' | 'win' | 'pop' | 'step' | 'unlock' | 'flip';
export function play(name: Sfx) {
  if (!on || typeof AudioContext === 'undefined') return;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
    switch (name) {
      case 'tap': tone(520, 0, 0.09, 'triangle', 0.08); break;
      case 'flip': tone(380, 0, 0.1, 'triangle', 0.08, 560); break;
      case 'step': tone(180, 0, 0.06, 'triangle', 0.04); break;
      case 'pop': tone(420, 0, 0.12, 'sine', 0.14, 900); break;
      case 'right': [660, 880].forEach((f, i) => tone(f, i * 0.09, 0.22, 'triangle')); break;
      // A gentle "hmm", never a buzzer.
      case 'soft': tone(392, 0, 0.2, 'sine', 0.08, 349); break;
      case 'win': [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.35, 'triangle')); break;
      case 'unlock': [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.08, 0.4, 'triangle', 0.1)); break;
    }
  } catch { /* sound is a bonus, never a blocker */ }
}
