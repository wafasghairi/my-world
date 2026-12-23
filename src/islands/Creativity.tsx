import { tr } from '../i18n';
import { useEffect, useRef, useState } from 'react';
import { IslandShell } from './IslandShell';
import { Finish, useFinish } from '../games/Quiz';
import { CHALLENGES, HEROES, OBJECTS, PICTURES, PLACES, PROBLEMS } from '../data/creative';
import { sample } from '../data/quiz';
import { useTeacher } from '../teacher/TeacherContext';
import { useProfile, useStore } from '../state/store';
import { dayKey } from '../state/rewards';
import { has, normalise } from '../teacher/understand';
import { Character } from '../character/Character';
import { Button, Icon, Modal } from '../ui/ui';
import { play } from '../audio/sfx';
import { PictureScene } from './pictureScenes';

type G = { exit: () => void };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
export default function Creativity({ onBack }: { onBack: () => void }) {
  const p = useProfile();
  return <IslandShell id="creativity" onBack={onBack} activities={[
    { id: 'story', title: tr('Story maker'), art: '📖', blurb: tr('Write an adventure with me'), intro: tr('Let us write a story together! Choose what goes in it, and then your words make it special.'), view: (exit) => <StoryMaker exit={exit} /> },
    { id: 'draw', title: tr('Drawing studio'), art: '✏️', blurb: tr('Brushes, stamps and colours'), intro: tr('Here is your paper. What will you draw? You could even draw me!'), view: (exit) => <Draw exit={exit} /> },
    { id: 'colour', title: tr('Colouring'), art: '🖍️', blurb: tr('Tap to fill with colour'), view: (exit) => <Colour exit={exit} /> },
    { id: 'describe', title: tr('Describe the picture'), art: '🖼️', blurb: tr('What can you see?'), intro: tr('Look at the picture carefully and write what you see. Try to find lots of things!'), view: (exit) => <Describe exit={exit} /> },
    { id: 'imagine', title: tr('Imagination challenge'), art: '💭', blurb: tr('Wild ideas welcome'), view: (exit) => <Imagine exit={exit} /> },
    { id: 'gallery', title: tr('My gallery'), art: '🎨', blurb: tr('{0} drawings, {1} stories', p.drawings.length, p.stories.length), intro: tr('My gallery'), view: () => <Gallery /> },
  ]} />;
}
function useSaveStory() {
  const { update } = useStore();
  return (title: string, text: string) => update((x) => ({ ...x, stories: [{ id: uid(), date: dayKey(), title, text }, ...x.stories].slice(0, 40) }));
}
function StoryMaker({ exit }: G) {
  const p = useProfile();
  const { say } = useTeacher();
  const save = useSaveStory();
  const done = useFinish();
  const [parts] = useState(() => ({ hero: [p.characterName, ...sample(HEROES, 3)], place: sample(PLACES, 4), object: sample(OBJECTS, 4), problem: sample(PROBLEMS, 4) }));
  const KEYS = ['hero', 'place', 'object', 'problem'] as const;
  const ASK = { hero: tr('Who is the hero?'), place: tr('Where does it happen?'), object: tr('What do they find?'), problem: tr('Oh no! What goes wrong?') };
  const [pick, setPick] = useState<Partial<Record<typeof KEYS[number], string>>>({});
  const [mine, setMine] = useState(['', '']);
  const [title, setTitle] = useState('');
  const [over, setOver] = useState(false);
  const step = KEYS.find((k) => !pick[k]);
  useEffect(() => { if (step && step !== 'hero') say(ASK[step], { pose: 'think', emotion: 'thinking' }); else if (!step) say(tr('Now it is your turn. How do they solve the problem? And how does it end?'), { pose: 'point', emotion: 'excited' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);
  if (over) return <Finish stars={3} note={tr('Your story is in the gallery.')} exit={exit} />;
  if (step) return <div className="quiz"><div className="dots">{KEYS.map((k) => <i key={k} className={pick[k] ? 'past' : k === step ? 'now' : ''} />)}</div><h2 className="quiz-q">{ASK[step]}</h2><div className="options">{parts[step].map((o) => <button key={o} onClick={() => { play('pop'); setPick({ ...pick, [step]: o }); }}>{o}</button>)}</div></div>;
  const start = tr('Once upon a time, {0} lived in {1}. One morning, they found {2}. But then something strange happened: {3}!', pick.hero, pick.place, pick.object, pick.problem);
  const full = `${start} ${mine[0].trim()} ${mine[1].trim()}`;
  const ready = mine.every((m) => m.trim().length > 4);
  return <div className="story"><p className="story-start">{start}</p>
    <label>{tr('How do they solve it?')}<textarea value={mine[0]} onChange={(e) => setMine([e.target.value, mine[1]])} rows={3} maxLength={600} dir="auto" placeholder={tr('First, they…')} /></label>
    <label>{tr('How does it end?')}<textarea value={mine[1]} onChange={(e) => setMine([mine[0], e.target.value])} rows={2} maxLength={400} dir="auto" placeholder={tr('In the end…')} /></label>
    <label>{tr('Give your story a title')}<input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={50} dir="auto" /></label>
    <div className="row"><Button tone="sea" onClick={() => say(full, { emotion: 'excited' })}><Icon name="sound" />{' '}{tr('Read it to me')}</Button><Button disabled={!ready} onClick={() => { save(title.trim() || tr('The story of {0}', pick.hero), full); setOver(true); done('creativity:story', 3, 'create'); }}>{tr('Save my story')}</Button></div>{!ready && <p className="muted">{tr('Write a little in both boxes to save your story.')}</p>}</div>;
}
const INK = ['#1D2B53', '#D93A3A', '#F2703D', '#FFC530', '#3DAA5C', '#1FA3B8', '#1F6FC9', '#7B4FC9', '#E8378C', '#8A5A34', '#F2C29B', '#FFFFFF'];
const STAMPS = ['⭐', '🌸', '🐟', '🦋', '🌳', '☀️', '🏠', '❤️'];
function Draw({ exit }: G) {
  const { update } = useStore();
  const done = useFinish();
  const ref = useRef<HTMLCanvasElement>(null);
  const [color, setColor] = useState(INK[1]);
  const [size, setSize] = useState(10);
  const [stamp, setStamp] = useState('');
  const [undo, setUndo] = useState<ImageData[]>([]);
  const [drawn, setDrawn] = useState(false);
  const [over, setOver] = useState(false);
  const pts = useRef(new Map<number, { x: number; y: number }>());
  useEffect(() => { const c = ref.current?.getContext('2d', { willReadFrequently: true }); if (c && !over) { c.fillStyle = '#fff'; c.fillRect(0, 0, 900, 600); } }, [over]);
  const at = (e: React.PointerEvent) => { const b = ref.current!.getBoundingClientRect(); return { x: ((e.clientX - b.left) / b.width) * 900, y: ((e.clientY - b.top) / b.height) * 600 }; };
  const line = (a: { x: number; y: number }, b: { x: number; y: number }) => { const c = ref.current!.getContext('2d')!; c.strokeStyle = color; c.lineWidth = size; c.lineCap = 'round'; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y + 0.01); c.stroke(); };
  const keep = () => { const c = ref.current!.getContext('2d')!; const img = c.getImageData(0, 0, 900, 600); setUndo((u) => [...u.slice(-9), img]); };
  if (over) return <Finish stars={3} note={tr('Your drawing is in the gallery.')} exit={exit} again={() => { setOver(false); setDrawn(false); setUndo([]); }} />;
  return <div className="draw"><canvas ref={ref} width={900} height={600} aria-label={tr('Drawing paper')}
    onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); keep(); const p = at(e); setDrawn(true); if (stamp) { const c = ref.current!.getContext('2d')!; c.font = `${40 + size * 3}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(stamp, p.x, p.y); play('pop'); return; } pts.current.set(e.pointerId, p); line(p, p); }}
    onPointerMove={(e) => { const last = pts.current.get(e.pointerId); if (!last) return; const p = at(e); line(last, p); pts.current.set(e.pointerId, p); }}
    onPointerUp={(e) => pts.current.delete(e.pointerId)} onPointerCancel={(e) => pts.current.delete(e.pointerId)} />
    <div className="swatches">{INK.map((c, i) => <button key={c} style={{ background: c }} className={color === c && !stamp ? 'on' : ''} aria-label={i === 11 ? tr('Eraser') : tr('Colour {0}', i + 1)} aria-pressed={color === c && !stamp} onClick={() => { setColor(c); setStamp(''); }} />)}</div>
    <div className="tools">{[5, 10, 22, 44].map((s) => <button key={s} aria-label={tr('Brush size {0}', s)} aria-pressed={size === s} onClick={() => setSize(s)}><i style={{ width: s / 1.6 + 4, height: s / 1.6 + 4 }} /></button>)}<span className="sep" />{STAMPS.map((s) => <button key={s} aria-label={tr('Stamp {0}', s)} aria-pressed={stamp === s} onClick={() => setStamp(stamp === s ? '' : s)}>{s}</button>)}</div>
    <div className="row"><Button tone="plain" disabled={!undo.length} onClick={() => { const c = ref.current!.getContext('2d')!; c.putImageData(undo[undo.length - 1], 0, 0); setUndo((u) => u.slice(0, -1)); }}>{tr('Undo')}</Button><Button disabled={!drawn} onClick={() => {
      // Stored small: the browser gives each site only a few megabytes.
      const s = document.createElement('canvas'); s.width = 480; s.height = 320; s.getContext('2d')!.drawImage(ref.current!, 0, 0, 480, 320);
      const image = s.toDataURL('image/jpeg', 0.75);
      update((x) => ({ ...x, drawings: [{ id: uid(), date: dayKey(), image }, ...x.drawings].slice(0, 24) })); setOver(true); done('creativity:draw', 3, 'create');
    }}>{tr('Save my drawing')}</Button></div></div>;
}
const PAGES: { id: string; name: string; parts: [string, string][] }[] = [
  { id: 'fish', name: tr('Fish'), parts: [['bg', 'M0 0H400V300H0Z'], ['sand', 'M0 250 Q100 230 200 250 T400 245 V300 H0Z'], ['tail', 'M292 150 L364 92 Q350 150 364 208Z'], ['fin', 'M160 78 Q210 28 250 92Z'], ['body', 'M50 150 Q110 62 210 78 Q280 92 300 150 Q280 208 210 222 Q110 238 50 150Z'], ['s1', 'M140 82 Q176 150 140 218 Q160 224 176 224 Q210 150 176 76 Q158 76 140 82Z'], ['s2', 'M216 80 Q248 150 216 220 Q236 216 250 206 Q274 150 250 94 Q236 84 216 80Z'], ['eye', 'M88 138 a13 13 0 1 0 26 0 a13 13 0 1 0 -26 0Z'], ['weed', 'M340 262 Q320 236 340 214 Q356 236 352 262Z'], ['bub', 'M36 80 a12 12 0 1 0 24 0 a12 12 0 1 0 -24 0Z']] },
  { id: 'castle', name: tr('Castle'), parts: [['sky', 'M0 0H400V300H0Z'], ['hill', 'M0 230 Q200 170 400 230 V300 H0Z'], ['wall', 'M120 130 H280 V250 H120Z'], ['t1', 'M80 100 H136 V250 H80Z'], ['t2', 'M264 100 H320 V250 H264Z'], ['r1', 'M70 100 L108 40 L146 100Z'], ['r2', 'M254 100 L292 40 L330 100Z'], ['keep', 'M166 84 H234 V130 H166Z'], ['r3', 'M156 84 L200 24 L244 84Z'], [tr('door'), 'M176 250 V206 A24 26 0 0 1 224 206 V250Z'], ['w1', 'M98 136 a10 12 0 0 1 20 0 v18 h-20Z'], ['w2', 'M282 136 a10 12 0 0 1 20 0 v18 h-20Z'], [tr('sun'), 'M30 50 a22 22 0 1 0 44 0 a22 22 0 1 0 -44 0Z']] },
  { id: 'rocket', name: tr('Rocket'), parts: [['space', 'M0 0H400V300H0Z'], ['planet', 'M286 220 a56 56 0 1 0 112 0 a56 56 0 1 0 -112 0Z'], ['moon', 'M34 60 a26 26 0 1 0 52 0 a26 26 0 1 0 -52 0Z'], ['fire', 'M176 216 Q200 296 224 216Z'], ['finl', 'M152 140 L108 216 L160 204Z'], ['finr', 'M248 140 L292 216 L240 204Z'], ['body', 'M156 216 Q130 104 200 28 Q270 104 244 216Z'], ['nose', 'M168 82 Q180 52 200 28 Q220 52 232 82 Q200 70 168 82Z'], ['win', 'M178 126 a22 22 0 1 0 44 0 a22 22 0 1 0 -44 0Z'], ['belt', 'M151 178 Q200 192 249 178 L247 198 Q200 212 153 198Z']] },
];
function Colour({ exit }: G) {
  const done = useFinish();
  const { update } = useStore();
  const [page, setPage] = useState(PAGES[0]);
  const [fills, setFills] = useState<Record<string, string>>({});
  const [color, setColor] = useState(INK[3]);
  const [over, setOver] = useState(false);
  const count = Object.keys(fills).length;
  if (over) return <Finish stars={3} note={tr('Your picture is in the gallery.')} exit={exit} again={() => { setFills({}); setOver(false); }} />;
  const save = () => {
    const c = document.createElement('canvas'); c.width = 480; c.height = 360;
    const x = c.getContext('2d')!; x.scale(1.2, 1.2); x.lineWidth = 4; x.lineJoin = 'round'; x.strokeStyle = '#1D2B53';
    for (const [id, d] of page.parts) { const s = new Path2D(d); x.fillStyle = fills[id] ?? '#fff'; x.fill(s); x.stroke(s); }
    const image = c.toDataURL('image/jpeg', 0.8);
    update((p) => ({ ...p, drawings: [{ id: uid(), date: dayKey(), image }, ...p.drawings].slice(0, 24) }));
    setOver(true); done('creativity:colour', 3, 'create');
  };
  return <div className="draw"><div className="chips">{PAGES.map((q) => <button key={q.id} aria-pressed={q === page} onClick={() => { setPage(q); setFills({}); }}>{q.name}</button>)}</div>
    <svg className="colour-page" viewBox="0 0 400 300">{page.parts.map(([id, d], i) => <path key={id} d={d} fill={fills[id] ?? '#fff'} stroke="#1D2B53" strokeWidth="4" strokeLinejoin="round" role="button" aria-label={tr('Colour part {0}', i + 1)} onClick={() => { play('pop'); setFills({ ...fills, [id]: color }); }} />)}</svg>
    <div className="swatches">{INK.map((c, i) => <button key={c} style={{ background: c }} className={color === c ? 'on' : ''} aria-pressed={color === c} aria-label={tr('Colour {0}', i + 1)} onClick={() => setColor(c)} />)}</div>
    <Button disabled={count < 4} onClick={save}>{tr('Save my picture')}</Button></div>;
}
function Describe({ exit }: G) {
  const [pic] = useState(() => sample([...PICTURES], 1)[0]);
  const [text, setText] = useState('');
  const [told, setTold] = useState<{ found: string[]; missed: string[] } | null>(null);
  const [over, setOver] = useState(false);
  const { say } = useTeacher();
  const save = useSaveStory();
  const done = useFinish();
  const check = () => {
    const t = normalise(text);
    const found: string[] = [], missed: string[] = [];
    for (const [name, keys] of Object.entries(pic.words)) (has(t, keys as readonly string[]) ? found : missed).push(tr(name));
    setTold({ found, missed });
    say(found.length ? tr('You saw {0} things: {1}! {2}', found.length, found.join('! '), missed.length ? tr('Can you also spot the {0}?', missed[0]) : tr('You saw everything!')) : tr('I like how you write! Look again: can you find the {0}?', missed[0]), { emotion: 'excited', pose: 'point' });
  };
  const stars = !told ? 1 : told.found.length >= 5 ? 3 : told.found.length >= 2 ? 2 : 1;
  if (over) return <Finish stars={stars} note={tr('Your description is in the gallery.')} exit={exit} />;
  return <div className="story"><div className="scene"><PictureScene id={pic.id} /></div>
    <label>{tr('What do you see? What is happening?')}<textarea rows={4} maxLength={600} value={text} onChange={(e) => setText(e.target.value)} placeholder={tr('I can see…')} dir="auto" /></label>
    {told && <p className="note">{told.found.length ? tr('You described: {0}.', told.found.join(', ')) : tr('Keep looking!')} {told.missed.length > 0 && tr('Still hiding: {0}.', told.missed.length)}</p>}
    <div className="row"><Button tone="sea" disabled={text.trim().length < 5} onClick={check}>{tr('Show my teacher')}</Button><Button disabled={!told} onClick={() => { save(tr(pic.title), text.trim()); setOver(true); done('creativity:describe', stars, 'create'); }}>{tr('Finish')}</Button></div></div>;
}
function Imagine({ exit }: G) {
  const [i, setI] = useState(() => Math.floor(Math.random() * CHALLENGES.length));
  const [text, setText] = useState('');
  const [over, setOver] = useState(false);
  const { say } = useTeacher();
  const save = useSaveStory();
  const done = useFinish();
  const c = CHALLENGES[i];
  useEffect(() => { say(c.text, { emotion: 'cheeky', pose: 'think' }); }, [c, say]);
  if (over) return <Finish stars={3} note={tr('What an imagination! Your idea is in the gallery.')} exit={exit} />;
  return <div className="story"><div className="quiz-art" aria-hidden>{c.art}</div><h2 className="quiz-q">{c.text}</h2><label>{tr('My idea')}<textarea rows={4} maxLength={600} value={text} onChange={(e) => setText(e.target.value)} dir="auto" /></label>
    <div className="row"><Button tone="plain" onClick={() => setI((i + 1) % CHALLENGES.length)}>{tr('Another challenge')}</Button><Button disabled={text.trim().length < 10} onClick={() => { save(c.text, text.trim()); setOver(true); done('creativity:imagine', 3, 'create'); }}>{tr('Save my idea')}</Button></div></div>;
}
function Gallery() {
  const p = useProfile();
  const { say } = useTeacher();
  const [big, setBig] = useState<string | null>(null);
  if (!p.drawings.length && !p.stories.length) return <div className="empty"><div className="empty-char"><Character look={p.look!} emotion="calm" title="" /></div><p>{tr('The gallery is waiting for your first masterpiece. Draw something or write a story!')}</p></div>;
  return <div className="gallery">{p.drawings.length > 0 && <><h2>{tr('Drawings')}</h2><div className="frames">{p.drawings.map((d) => <button key={d.id} onClick={() => setBig(d.image)}><img src={d.image} alt={tr('Drawing from {0}', d.date)} /></button>)}</div></>}
    {p.stories.length > 0 && <><h2>{tr('Stories and ideas')}</h2>{p.stories.map((s) => <article key={s.id} className="story-item"><h3 dir="auto">{s.title}</h3><p dir="auto">{s.text}</p><Button tone="sea" onClick={() => say(s.text, { emotion: 'happy' })}><Icon name="sound" />{' '}{tr('Read it to me')}</Button></article>)}</>}
    {big && <Modal title={tr('My drawing')} wide onClose={() => setBig(null)}><img className="big-pic" src={big} alt={tr('My drawing')} /></Modal>}</div>;
}
