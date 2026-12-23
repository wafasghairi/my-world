import { tr } from '../i18n';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { IslandShell } from './IslandShell';
import { Finish, Quiz, useFinish } from '../games/Quiz';
import { DIRS, LOGIC, makeMaze, makePattern, makeProblem, makeSlide, slideNeighbours, solvedSlide } from '../games/logic';
import { sample, shuffle } from '../data/quiz';
import { useTeacher } from '../teacher/TeacherContext';
import { useProfile } from '../state/store';
import { Character } from '../character/Character';
import { HomeIsland } from '../world/IslandArt';
import { Button } from '../ui/ui';
import { play } from '../audio/sfx';

/** Puzzles get harder as the child wins them: levels 1 to 3. */
const useLevel = (id: string) => { const p = useProfile(); const [l] = useState(() => Math.min(3, 1 + Math.floor((p.done[id]?.times ?? 0) / 2))); return l; };
type G = { exit: () => void };
export default function Brain({ onBack }: { onBack: () => void }) {
  return <IslandShell id="brain" onBack={onBack} activities={[
    { id: 'memory', title: tr('Memory cards'), art: '🃏', blurb: tr('Find the pairs'), view: (exit) => <Memory exit={exit} /> },
    { id: 'puzzle', title: tr('Sliding puzzle'), art: '🧩', blurb: tr('Put the picture back together'), intro: tr('Tap a piece next to the empty space to slide it.'), view: (exit) => <Slide exit={exit} /> },
    { id: 'maze', title: tr('The maze'), art: '🌀', blurb: tr('Guide me to the treasure'), intro: tr('Help me reach the treasure! Use the arrows, or tap where I should go.'), view: (exit) => <MazeGame exit={exit} /> },
    { id: 'logic', title: tr('Think like a detective'), art: '🕵️', blurb: tr('Riddles for clever minds'), view: (exit) => <Quiz id="brain:logic" mission="brain" make={() => sample(LOGIC, 5)} exit={exit} /> },
    { id: 'differences', title: tr('Spot the differences'), art: '🔍', blurb: tr('Five things have changed'), intro: tr('These pictures look the same, but five things are different. Tap them in the second picture!'), view: (exit) => <Differences exit={exit} /> },
    { id: 'patterns', title: tr('What comes next?'), art: '🔵', blurb: tr('Find the secret pattern'), view: (exit) => <Patterns exit={exit} /> },
    { id: 'problems', title: tr('Problem solvers'), art: '🧮', blurb: tr('Little stories with numbers'), view: (exit) => <Problems exit={exit} /> },
  ]} />;
}
function Patterns({ exit }: G) {
  const l = useLevel('brain:patterns');
  return <Quiz id="brain:patterns" mission="brain" exit={exit} picture make={() => Array.from({ length: 5 }, () => makePattern(l)).map((p) => ({ q: tr('What comes next?'), art: `${p.seq.join(' ')} ❔`, a: p.options, why: p.why }))} />;
}
function Problems({ exit }: G) {
  const l = useLevel('brain:problems');
  return <Quiz id="brain:problems" mission="brain" exit={exit} make={() => Array.from({ length: 4 }, () => makeProblem(l)).map((p) => ({ q: p.q, say: p.q, art: p.art, a: p.options.map(String), why: p.why }))} />;
}
const FACES = ['🦊', '🐙', '🚀', '🌵', '🍉', '🎈', '🦜', '⛵', '🌙', '🧲'];
function Memory({ exit }: G) {
  const level = useLevel('brain:memory');
  const pairs = 4 + level * 2;
  const deal = useCallback(() => shuffle(sample(FACES, pairs).flatMap((f) => [f, f])), [pairs]);
  const [cards, setCards] = useState(deal);
  const [up, setUp] = useState<number[]>([]);
  const [got, setGot] = useState<number[]>([]);
  const [turns, setTurns] = useState(0);
  const [over, setOver] = useState(false);
  const { say } = useTeacher();
  const done = useFinish();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const stars = turns <= pairs * 2 ? 3 : turns <= pairs * 3 ? 2 : 1;
  if (over) return <Finish stars={stars} note={tr('You found {0} pairs in {1} turns.', pairs, turns)} exit={exit} again={() => { setCards(deal()); setGot([]); setUp([]); setTurns(0); setOver(false); }} />;
  const flip = (i: number) => {
    if (up.length === 2 || up.includes(i) || got.includes(i)) return;
    play('flip');
    const now = [...up, i]; setUp(now);
    if (now.length < 2) return;
    const n = turns + 1; setTurns(n);
    if (cards[now[0]] === cards[now[1]]) {
      play('right');
      const g = [...got, ...now]; setGot(g); setUp([]);
      if (g.length === cards.length) { setOver(true); done('brain:memory', n <= pairs * 2 ? 3 : n <= pairs * 3 ? 2 : 1, 'brain'); }
      else say(sample([tr('A pair!'), tr('What a memory!'), tr('Found them!')], 1)[0], { emotion: 'excited', pose: 'jump' });
    } else timer.current = setTimeout(() => setUp([]), 950);
  };
  return <div className="quiz"><p className="muted">{tr('Turns: {0}. Pairs: {1} of {2}', turns, got.length / 2, pairs)}</p><div className="memory" style={{ ['--n' as string]: cards.length }}>{cards.map((c, i) => { const on = up.includes(i) || got.includes(i); return <button key={i} className={`${on ? 'up' : ''} ${got.includes(i) ? 'got' : ''}`} aria-label={on ? c : tr('Card {0}', i + 1)} onClick={() => flip(i)}><span className="back" /><span className="front">{on && c}</span></button>; })}</div></div>;
}
function Slide({ exit }: G) {
  const p = useProfile();
  const level = useLevel('brain:puzzle');
  const [t, setT] = useState(() => makeSlide(8 + level * 10));
  const [moves, setMoves] = useState(0);
  const [hint, setHint] = useState(false);
  const [over, setOver] = useState(false);
  const done = useFinish();
  const good = 30 + level * 30;
  const stars = moves <= good ? 3 : moves <= good * 2 ? 2 : 1;
  if (over) return <Finish stars={stars} note={tr('Solved in {0} moves.', moves)} exit={exit} again={() => { setT(makeSlide(8 + level * 10)); setMoves(0); setOver(false); }} />;
  const gap = t.indexOf(8);
  const move = (i: number) => {
    if (!slideNeighbours(gap).includes(i)) { play('soft'); return; }
    play('flip');
    const n = [...t]; [n[gap], n[i]] = [n[i], n[gap]]; setT(n); setMoves(moves + 1);
    if (solvedSlide(n)) setTimeout(() => { setOver(true); done('brain:puzzle', moves + 1 <= good ? 3 : moves + 1 <= good * 2 ? 2 : 1, 'brain'); }, 500);
  };
  const Pic = () => <><rect x="-190" y="-230" width="380" height="380" fill="#8FDDF0" /><circle cx="-120" cy="-160" r="34" fill="#FFC530" /><g fill="#fff"><circle cx="100" cy="-180" r="20" /><circle cx="126" cy="-186" r="26" /><circle cx="152" cy="-178" r="18" /></g><rect x="-190" y="20" width="380" height="130" fill="#24ABC0" /><HomeIsland /><svg x="20" y="-34" width="100" height="150" viewBox="0 -30 240 370"><Character look={p.look!} pose="wave" title="" /></svg></>;
  return <div className="quiz"><p className="muted">{tr('Moves: {0}', moves)}</p><div className="slide-board">{t.map((v, i) => { const x = i % 3, y = Math.floor(i / 3); return v === 8 && !solvedSlide(t) ? null : <button key={v} aria-label={tr('Piece {0}', v + 1)} style={{ left: `${x * 33.333}%`, top: `${y * 33.333}%` }} onClick={() => move(i)}><svg viewBox={`${-190 + (v % 3) * 126.67} ${-230 + Math.floor(v / 3) * 126.67} 126.67 126.67`}><Pic /></svg>{hint && <b>{v + 1}</b>}</button>; })}</div>
    <Button tone="plain" onClick={() => setHint(!hint)}>{hint ? tr('Hide numbers') : tr('Show numbers to help me')}</Button></div>;
}
function MazeGame({ exit }: G) {
  const p = useProfile();
  const level = useLevel('brain:maze');
  const size = 5 + level * 2;
  const [maze, setMaze] = useState(() => makeMaze(size));
  const [at, setAt] = useState<[number, number]>([0, 0]);
  const [trail, setTrail] = useState<string[]>(['0,0']);
  const [flip, setFlip] = useState(false);
  const [over, setOver] = useState(false);
  const done = useFinish();
  const go = useCallback((d: number) => {
    const [r, c] = at;
    if (over || !maze.open[r][c][d]) return;
    const n: [number, number] = [r + DIRS[d][0], c + DIRS[d][1]];
    play('step'); setAt(n); setTrail((t) => [...t, n.join()]);
    if (d === 1) setFlip(false); if (d === 3) setFlip(true);
    if (n[0] === size - 1 && n[1] === size - 1) { setOver(true); done('brain:maze', 3, 'brain'); }
  }, [at, maze, over, size, done]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { const d = ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft'].indexOf(e.key); if (d >= 0) { e.preventDefault(); go(d); } };
    addEventListener('keydown', k); return () => removeEventListener('keydown', k);
  }, [go]);
  if (over) return <Finish stars={3} note={tr('You found the way out!')} exit={exit} again={() => { setMaze(makeMaze(size)); setAt([0, 0]); setTrail(['0,0']); setOver(false); }} />;
  const S = 40, L = size * S;
  const tap = (e: React.PointerEvent<SVGSVGElement>) => {
    const b = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - b.left) / b.width) * (L + 12) - 6 - (at[1] + 0.5) * S, y = ((e.clientY - b.top) / b.height) * (L + 12) - 6 - (at[0] + 0.5) * S;
    if (Math.hypot(x, y) < S * 0.4) return;
    go(Math.abs(x) > Math.abs(y) ? (x > 0 ? 1 : 3) : y > 0 ? 2 : 0);
  };
  return <div className="quiz maze"><svg className="maze-board" viewBox={`-6 -6 ${L + 12} ${L + 12}`} onPointerDown={tap} role="img" aria-label={tr('Maze. You are at row {0}, column {1} of {2}.', at[0] + 1, at[1] + 1, size)}><rect x="-6" y="-6" width={L + 12} height={L + 12} rx="12" fill="#CDEFB9" />
    {trail.map((t, i) => { const [r, c] = t.split(',').map(Number); return <circle key={i} cx={c * S + 20} cy={r * S + 20} r="4" fill="#FFC530" />; })}
    <g stroke="#2F7A46" strokeWidth="7" strokeLinecap="round">{maze.open.flatMap((row, r) => row.map((o, c) => <g key={`${r}-${c}`}>{!o[0] && <path d={`M${c * S} ${r * S} h${S}`} />}{!o[3] && <path d={`M${c * S} ${r * S} v${S}`} />}{r === size - 1 && !o[2] && <path d={`M${c * S} ${L} h${S}`} />}{c === size - 1 && !o[1] && <path d={`M${L} ${r * S} v${S}`} />}</g>))}</g>
    <text x={L - 20} y={L - 10} textAnchor="middle" fontSize="26">💎</text><svg x={at[1] * S + 5} y={at[0] * S - 6} width="30" height="46" viewBox="0 -30 240 370"><Character look={p.look!} flip={flip} title="" /></svg></svg>
    <div className="pad">{[tr('Up'), tr('Right'), tr('Down'), tr('Left')].map((n, d) => <button key={n} className={`d${d}`} aria-label={n} disabled={!maze.open[at[0]][at[1]][d]} onClick={() => go(d)}><svg viewBox="0 0 24 24" aria-hidden><path d="M12 5 L20 17 H4Z" fill="currentColor" transform={`rotate(${d * 90} 12 12)`} /></svg></button>)}</div></div>;
}

/** Every possible change has a place to tap; five are chosen at random each game. */
const SPOTS = [
  { id: 'sun', x: 70, y: 60 }, { id: 'cloud', x: 200, y: 56 }, { id: 'bird', x: 290, y: 90 }, { id: 'sail', x: 316, y: 176 }, { id: 'door', x: 130, y: 208 },
  { id: 'window', x: 172, y: 176 }, { id: 'flower', x: 46, y: 272 }, { id: 'ball', x: 226, y: 276 }, { id: 'fish', x: 350, y: 262 }, { id: 'tree', x: 40, y: 178 }];
function Scene2({ diff }: { diff: string[] }) {
  const d = (id: string) => diff.includes(id);
  return <><rect width="400" height="310" fill="#BDE8FA" /><circle cx="70" cy="60" r={d(tr('sun')) ? 18 : 30} fill="#FFC530" />
    {!d('cloud') && <g fill="#fff"><circle cx="180" cy="60" r="18" /><circle cx="202" cy="50" r="24" /><circle cx="226" cy="60" r="17" /></g>}
    <path d={d(tr('bird')) ? 'M272 78 q9 12 18 0 q9 12 18 0' : 'M272 92 q9 -12 18 0 q9 -12 18 0'} fill="none" stroke="#1D2B53" strokeWidth="4" strokeLinecap="round" />
    <rect y="200" width="400" height="110" fill="#24ABC0" /><path d="M0 220 Q130 180 250 232 Q280 270 262 310 H0Z" fill="#F7E3B4" />
    <path d="M316 206 V140" stroke="#8A5A34" strokeWidth="5" /><path d="M320 144 L356 192 H320Z" fill={d('sail') ? '#7B4FC9' : '#E8378C'} /><path d="M282 206 H352 L338 226 H296Z" fill="#8A5A34" />
    <rect x="92" y="150" width="104" height="86" rx="5" fill="#FFFDF7" /><path d="M108 150 A36 34 0 0 1 180 150Z" fill="#FFFDF7" /><path d="M114 236 V198 A15 16 0 0 1 144 198 V236Z" fill={d(tr('door')) ? '#3DAA5C' : '#1F6FC9'} /><circle cx="138" cy="214" r="2.500" fill="#FFC530" />
    {d(tr('window')) ? <circle cx="172" cy="178" r="13" fill="#1F6FC9" /> : <rect x="159" y="164" width="26" height="26" rx="3" fill="#1F6FC9" />}
    <path d="M36 232 Q40 190 46 160" stroke="#8A5A34" strokeWidth="9" fill="none" /><g fill="#2F9E5B"><path d="M46 162 Q16 136 2 166 Q24 158 46 162Z" /><path d="M46 162 Q76 136 90 166 Q68 158 46 162Z" /><path d="M46 162 Q34 126 14 130 Q34 140 46 162Z" /><path d="M46 162 Q60 126 80 130 Q58 140 46 162Z" /></g>{!d('tree') && <g fill="#C9803C"><circle cx="40" cy="168" r="6" /><circle cx="52" cy="169" r="6" /></g>}
    <path d="M46 296 V272" stroke="#3DAA5C" strokeWidth="4" />{(d(tr('flower')) ? [0, 120, 240] : [0, 72, 144, 216, 288]).map((a) => <circle key={a} cx="46" cy="262" r="7" fill="#E8378C" transform={`rotate(${a} 46 271)`} />)}<circle cx="46" cy="271" r="5" fill="#FFC530" />
    <circle cx="226" cy="276" r="17" fill={d(tr('ball')) ? '#FFC530' : '#D93A3A'} /><path d="M212 268 q14 10 28 0" stroke="#fff" strokeWidth="4" fill="none" />
    <g transform={d(tr('fish')) ? 'translate(700 0) scale(-1 1)' : undefined}><ellipse cx="348" cy="262" rx="18" ry="11" fill="#F2703D" /><path d="M364 262 l13 -10 v20z" fill="#F2703D" /><circle cx="338" cy="259" r="2.500" fill="#1D2B53" /></g></>;
}
function Differences({ exit }: G) {
  const deal = () => sample(SPOTS.map((s) => s.id), 5);
  const [diff, setDiff] = useState(deal);
  const [found, setFound] = useState<string[]>([]);
  const [slips, setSlips] = useState(0);
  const [over, setOver] = useState(false);
  const { say, react } = useTeacher();
  const done = useFinish();
  const stars = slips <= 3 ? 3 : slips <= 8 ? 2 : 1;
  if (over) return <Finish stars={stars} note={tr('All five found. What sharp eyes!')} exit={exit} again={() => { setDiff(deal()); setFound([]); setSlips(0); setOver(false); }} />;
  const tap = (e: React.PointerEvent<SVGSVGElement>) => {
    const b = e.currentTarget.getBoundingClientRect(), x = ((e.clientX - b.left) / b.width) * 400, y = ((e.clientY - b.top) / b.height) * 310;
    const hit = SPOTS.filter((s) => diff.includes(s.id)).map((s) => ({ s, d: Math.hypot(s.x - x, s.y - y) })).sort((a, z) => a.d - z.d)[0];
    if (hit.d > 36) { setSlips((s) => s + 1); play('soft'); return; }
    if (found.includes(hit.s.id)) return;
    const f = [...found, hit.s.id]; setFound(f); play('right');
    if (f.length === 5) { setOver(true); done('brain:differences', stars, 'brain'); } else say(tr('Yes! {0} to go.', 5 - f.length), { emotion: 'excited', pose: 'jump' });
  };
  const hint = () => { const s = SPOTS.find((x) => diff.includes(x.id) && !found.includes(x.id))!; setSlips((n) => n + 2); react(false, tr('Look closely at the {0}.', { sun: tr('sun'), cloud: tr('clouds'), bird: tr('bird'), sail: tr('boat'), door: tr('door'), window: tr('window'), flower: tr('flower'), ball: tr('ball'), fish: tr('fish'), tree: tr('palm tree') }[s.id])); };
  return <div className="quiz"><p className="muted">{tr('Found: {0} of 5', found.length)}</p><div className="diffs"><svg viewBox="0 0 400 310" aria-label={tr('First picture')}><Scene2 diff={[]} /></svg><svg viewBox="0 0 400 310" aria-label={tr('Second picture. Tap the differences.')} className="tap" onPointerDown={tap}><Scene2 diff={diff} />{SPOTS.filter((s) => found.includes(s.id)).map((s) => <circle key={s.id} cx={s.x} cy={s.y} r="30" fill="none" stroke="#E8378C" strokeWidth="5" />)}</svg></div><Button tone="plain" onClick={hint}>{tr('Give me a clue')}</Button></div>;
}
