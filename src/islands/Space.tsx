import { tr } from '../i18n';
import { useEffect, useRef, useState } from 'react';
import { PLANETS, SPACE_QUIZ, SPACE_TOPICS, type Planet } from '../data/space';
import { sample, shuffle } from '../data/quiz';
import { IslandShell } from './IslandShell';
import { Finish, Quiz, useFinish, type QuizItem } from '../games/Quiz';
import { useTeacher } from '../teacher/TeacherContext';
import { useProfile } from '../state/store';
import { Character } from '../character/Character';
import { Button } from '../ui/ui';
import { play } from '../audio/sfx';

const clues = (): QuizItem[] => sample(PLANETS, 5).map((p) => ({ q: p.clue, say: p.clue, a: [p.name, ...sample(PLANETS.filter((x) => x !== p), 2).map((x) => x.name)], why: p.facts[0] }));
export default function Space({ onBack }: { onBack: () => void }) {
  return <IslandShell id="space" onBack={onBack} activities={[
    { id: 'system', title: tr('The solar system'), art: '🪐', blurb: tr('Tap the planets as they turn'), view: (exit) => <SolarSystem exit={exit} /> },
    ...SPACE_TOPICS.map((t) => ({ id: t.id, title: t.title, art: t.art, blurb: tr('{0} discoveries', t.facts.length), view: (exit: () => void) => <Facts topic={t} exit={exit} /> })),
    { id: 'landing', title: tr('Mission: moon landing'), art: '🌙', blurb: tr('Land the rocket gently'), intro: tr('Captain, hold the engine button to slow down. Land gently on the pad!'), view: (exit) => <Landing exit={exit} /> },
    { id: 'order', title: tr('Mission: planet parade'), art: '🌞', blurb: tr('Put the planets in order'), intro: tr('Tap the planets in order, starting with the one closest to the sun!'), view: (exit) => <Order exit={exit} /> },
    { id: 'clues', title: tr('Mission: mystery planet'), art: '🛰️', blurb: tr('Find the planet from its clue'), view: (exit) => <Quiz id="space:clues" make={clues} exit={exit} /> },
    { id: 'quiz', title: tr('Space quiz'), art: '👩‍🚀', blurb: tr('Show what you know'), view: (exit) => <Quiz id="space:quiz" make={() => sample(SPACE_QUIZ, 6)} exit={exit} /> },
  ]} />;
}
export function PlanetArt({ p, r }: { p: Planet; r: number }) {
  return <g>{p.ring && <ellipse rx={r * 1.8} ry={r * 0.5} fill="none" stroke="#C7A55B" strokeWidth={r * 0.22} transform="rotate(-16)" />}<circle r={r} fill={p.color} />
    {p.id === 'earth' ? <path d={`M${-r * 0.7} ${-r * 0.3} q${r * 0.4} ${-r * 0.5} ${r * 0.7} 0 q${-r * 0.1} ${r * 0.5} ${-r * 0.5} ${r * 0.4}z M${r * 0.1} ${r * 0.2} q${r * 0.5} ${-r * 0.3} ${r * 0.6} ${r * 0.1} q${-r * 0.3} ${r * 0.5} ${-r * 0.5} ${r * 0.4}z`} fill={p.color2} />
      : <g stroke={p.color2} strokeWidth={r * 0.17} strokeLinecap="round" opacity=".75"><path d={`M${-r * 0.75} ${-r * 0.3} H${r * 0.6} M${-r * 0.65} ${r * 0.35} H${r * 0.75}`} /></g>}
    {p.id === 'jupiter' && <ellipse cx={r * 0.3} cy={r * 0.3} rx={r * 0.24} ry={r * 0.15} fill="#C2452D" />}
    {p.ring && <path d={`M${-r * 1.75} ${r * 0.42} Q0 ${r * 0.75} ${r * 1.75} ${-r * 0.42}`} fill="none" stroke="#C7A55B" strokeWidth={r * 0.2} />}
    <circle cx={-r * 0.35} cy={-r * 0.4} r={r * 0.2} fill="#fff" opacity=".35" /></g>;
}
function SolarSystem({ exit }: { exit: () => void }) {
  const [cur, setCur] = useState<Planet | null>(null);
  const [seen, setSeen] = useState<string[]>([]);
  const [over, setOver] = useState(false);
  const { say } = useTeacher();
  const done = useFinish();
  const tap = (p: Planet) => { play('pop'); setCur(p); setSeen((s) => (s.includes(p.id) ? s : [...s, p.id])); say(p.facts.join(' '), { pose: 'point', emotion: 'surprised' }); };
  if (over) return <Finish stars={3} note={tr('You visited all eight planets!')} exit={exit} />;
  return <div className="solar"><svg viewBox="-392 -250 784 500" role="group" aria-label={tr('Solar system')}>
    <circle r="40" fill="#FFC530" /><circle r="48" fill="#FFC530" opacity=".3" />
    {PLANETS.map((p, i) => <g key={p.id}><ellipse rx={p.orbit} ry={p.orbit * 0.62} fill="none" stroke="#fff" strokeOpacity=".2" strokeWidth="1.500" />
      <g className="orbit" style={{ offsetPath: `path("M${p.orbit} 0 A${p.orbit} ${p.orbit * 0.62} 0 1 1 ${-p.orbit} 0 A${p.orbit} ${p.orbit * 0.62} 0 1 1 ${p.orbit} 0")`, animationDuration: `${p.days}s`, animationDelay: `${-((i * 5) % p.days)}s`, animationPlayState: cur ? 'paused' : 'running' }}
        onClick={() => tap(p)}><circle r={Math.max(24, p.r + 6)} fill="transparent" /><PlanetArt p={p} r={p.r} />{cur?.id === p.id && <circle r={p.r + 8} fill="none" stroke="#FFC530" strokeWidth="4" />}</g></g>)}</svg>
    <div className="chips">{PLANETS.map((p) => <button key={p.id} aria-pressed={cur?.id === p.id} className={seen.includes(p.id) ? 'met' : ''} onClick={() => tap(p)}><i style={{ background: p.color }} />{p.name}</button>)}</div>
    {cur ? <p className="lesson-text"><b>{cur.name}.</b> {cur.facts.join(' ')}</p> : <p className="muted">{tr('Planets are drawn close together so you can see them all. The real distances are gigantic!')}</p>}
    {seen.length === 8 ? <Button big onClick={() => { setOver(true); done('space:system', 3); }}>{tr('Mission complete!')}</Button> : cur && <Button tone="plain" onClick={() => setCur(null)}>{tr('Let them turn')}</Button>}</div>;
}
function Facts({ topic, exit }: { topic: typeof SPACE_TOPICS[number]; exit: () => void }) {
  const [i, setI] = useState(0);
  const [over, setOver] = useState(false);
  const { say } = useTeacher();
  const done = useFinish();
  useEffect(() => { say(topic.facts[i], { pose: 'point' }); }, [i, topic, say]);
  if (over) return <Finish stars={3} exit={exit} />;
  return <div className="lesson"><div className={`space-pic ${topic.id}`} aria-hidden><span key={i}>{topic.art}</span></div>
    {topic.id === 'moon' && i === 2 && <div className="phases" aria-label={tr('Phases of the moon')}>{['🌑', '🌒', '🌓', '🌔', '🌕', '🌖', '🌗', '🌘'].map((m) => <span key={m}>{m}</span>)}</div>}
    <div className="dots">{topic.facts.map((_, k) => <i key={k} className={k < i ? 'past' : k === i ? 'now' : ''} />)}</div><p className="lesson-text">{topic.facts[i]}</p>
    <div className="row">{i > 0 && <Button tone="plain" onClick={() => setI(i - 1)}>{tr('Back')}</Button>}<Button onClick={() => { if (i + 1 < topic.facts.length) setI(i + 1); else { setOver(true); done(`space:${topic.id}`, 3); } }}>{i + 1 < topic.facts.length ? tr('Next discovery') : tr('Finish')}</Button></div></div>;
}
function Landing({ exit }: { exit: () => void }) {
  const p = useProfile();
  const { say } = useTeacher();
  const done = useFinish();
  const [phase, setPhase] = useState<'ready' | 'fly' | 'bump' | 'won'>('ready');
  const [stars, setStars] = useState(3);
  const ship = useRef<SVGGElement>(null), flame = useRef<SVGPathElement>(null), gauge = useRef<HTMLSpanElement>(null);
  const thrust = useRef(false);
  const tries = useRef(0);
  useEffect(() => {
    if (phase !== 'fly') return;
    let y = 66, v = 20, last = performance.now(), id = 0;
    thrust.current = false;
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      v += (thrust.current ? -95 : 48) * dt; y += v * dt;
      if (y < 64) { y = 64; v = Math.max(0, v); }
      ship.current?.setAttribute('transform', `translate(300 ${y})`);
      if (flame.current) flame.current.style.opacity = thrust.current ? '1' : '0';
      if (gauge.current) { gauge.current.textContent = v > 45 ? tr('Too fast! Hold the engine') : tr('Nice and gentle'); gauge.current.className = v > 45 ? 'fast' : 'ok'; }
      if (y >= 226) {
        ship.current?.setAttribute('transform', 'translate(300 226)');
        if (v <= 45) { const s = Math.max(1, 3 - tries.current); setStars(s); setPhase('won'); done('space:landing', s); }
        else { tries.current++; setPhase('bump'); say(tr('Boing! That was a bouncy one. Hold the engine button a little sooner to slow down.'), { emotion: 'caring', pose: 'think' }); }
        return;
      }
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);
  useEffect(() => {
    const k = (on: boolean) => (e: KeyboardEvent) => { if (e.code === 'Space' || e.code === 'ArrowUp') { e.preventDefault(); thrust.current = on; } };
    const d = k(true), u = k(false), off = () => { thrust.current = false; };
    addEventListener('keydown', d); addEventListener('keyup', u); addEventListener('blur', off);
    return () => { removeEventListener('keydown', d); removeEventListener('keyup', u); removeEventListener('blur', off); };
  }, []);
  if (phase === 'won') return <Finish stars={stars} note={tr('The rocket is safe on the moon!')} exit={exit} again={() => { tries.current = 0; setPhase('fly'); }} />;
  return <div className="lesson"><div className="scene night"><svg viewBox="0 0 600 340"><rect width="600" height="340" fill="#1C2150" />{[...Array(30)].map((_, i) => <circle key={i} className="twinkle" style={{ animationDelay: `${-i * 0.3}s` }} cx={(i * 137) % 600} cy={(i * 71) % 220} r={1.5 + (i % 3)} fill="#fff" />)}<circle cx="500" cy="70" r="34" fill="#3D9BE0" /><path d="M482 58 q18 -16 30 0 q-6 18 -24 14z" fill="#4DB36A" />
    <path d="M0 290 Q150 262 300 286 T600 280 V340 H0Z" fill="#C9CDE4" /><ellipse cx="110" cy="306" rx="42" ry="10" fill="#A7ADCB" /><ellipse cx="500" cy="312" rx="34" ry="8" fill="#A7ADCB" /><rect x="236" y="278" width="128" height="12" rx="6" fill="#FFC530" />
    <g ref={ship} transform="translate(300 66)"><path ref={flame} className="c-flame" d="M-15 46 Q0 100 15 46Z" fill="#FF8A1F" style={{ opacity: 0, transformOrigin: '0 46px' }} /><path d="M-26 40 L-38 58 M26 40 L38 58" stroke="#C5D1E3" strokeWidth="7" strokeLinecap="round" /><path d="M-28 46 Q-40 -26 0 -58 Q40 -26 28 46Z" fill="#FFFDF7" /><path d="M-18 -34 Q-10 -50 0 -58 Q10 -50 18 -34 Q0 -42 -18 -34Z" fill="#E8378C" /><circle cy="-6" r="22" fill="#BFE9FF" stroke="#28335A" strokeWidth="4" /><svg x="-20" y="-27" width="40" height="40" viewBox="0 0 40 40"><Character look={p.look!} bust title="" /></svg></g></svg></div>
    {phase === 'fly' ? <><p className="gauge"><span ref={gauge} className="ok">{tr('Nice and gentle')}</span></p><button className="engine" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); thrust.current = true; }} onPointerUp={() => { thrust.current = false; }} onPointerCancel={() => { thrust.current = false; }} onContextMenu={(e) => e.preventDefault()}>{tr('🔥 Hold to slow down')}</button></>
      : <Button big onClick={() => setPhase('fly')}>{phase === 'bump' ? tr('Try again') : tr('Start landing')}</Button>}</div>;
}
function Order({ exit }: { exit: () => void }) {
  const [mix] = useState(() => shuffle(PLANETS));
  const [n, setN] = useState(0);
  const [slips, setSlips] = useState(0);
  const { say, react } = useTeacher();
  const done = useFinish();
  const stars = slips <= 1 ? 3 : slips <= 5 ? 2 : 1;
  if (n === 8) return <Finish stars={stars} note={tr('A trick to remember: My Very Excited Monkey Just Served Us Noodles!')} exit={exit} />;
  const tap = (p: Planet) => {
    if (p.id === PLANETS[n].id) { play('right'); setN(n + 1); if (n === 7) done('space:order', stars); else say(`${p.name}!`, { emotion: 'happy', pose: 'jump' }); }
    else { setSlips((s) => s + 1); react(false, tr('Here is a clue. {0}', PLANETS[n].clue)); }
  };
  return <div className="order"><svg viewBox="0 0 700 120"><circle cx="0" cy="60" r="56" fill="#FFC530" />{PLANETS.map((p, i) => <g key={p.id} transform={`translate(${98 + i * 80} 60)`}>{i < n ? <PlanetArt p={p} r={Math.min(26, p.r + 6)} /> : <circle r="24" fill="none" stroke="#fff" strokeWidth="3" strokeDasharray="6 7" opacity={i === n ? 1 : 0.35} />}</g>)}</svg>
    <h2 className="quiz-q">{tr('Which planet comes {0}?', n === 0 ? tr('first') : tr('next'))}</h2>
    <div className="planet-picks">{mix.map((p) => { const used = PLANETS.indexOf(p) < n; return <button key={p.id} disabled={used} onClick={() => tap(p)}><svg viewBox="-50 -34 100 68" aria-hidden><PlanetArt p={p} r={24} /></svg>{p.name}</button>; })}</div></div>;
}
