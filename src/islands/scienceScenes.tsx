import { tr } from '../i18n';
import { useEffect, useRef, useState, type ReactElement } from 'react';
import { useTeacher } from '../teacher/TeacherContext';
import { play } from '../audio/sfx';

/** step is -1 while playing freely, then 0..3 while the teacher explains. */
type Scene = (p: { step: number }) => ReactElement;
const Slider = ({ label, value, set, a, b }: { label: string; value: number; set: (n: number) => void; a: string; b: string }) =>
  <label className="slide"><span>{a}</span><input type="range" min={0} max={100} value={value} aria-label={label} onChange={(e) => set(+e.target.value)} /><span>{b}</span></label>;

const Rain: Scene = ({ step }) => {
  const [own, setOwn] = useState(20);
  const heat = step < 0 ? own : [55, 75, 100, 85][step];
  const cloud = Math.min(1, Math.max(0, (heat - 20) / 50)), rain = heat > 80;
  return <><svg viewBox="0 0 600 340"><rect width="600" height="340" fill="#BDE8FA" />
    <g transform={`translate(80 74) scale(${0.7 + heat / 160})`}><circle r="34" fill="#FFC530" /><g className="spin slow" style={{ transformOrigin: '0 0' }} stroke="#FFC530" strokeWidth="7" strokeLinecap="round">{[...Array(10)].map((_, i) => <path key={i} d="M0 -44 V-54" transform={`rotate(${i * 36})`} />)}</g></g>
    <path d="M360 250 L450 120 L540 250Z" fill="#8FA3BD" /><path d="M424 158 L450 120 L476 158 Q462 150 450 164 Q438 150 424 158Z" fill="#fff" /><path d="M330 250 Q470 214 600 250 V340 H330Z" fill="#6DBE5B" />
    <path d="M0 262 Q90 246 180 262 T350 262 Q390 300 420 340 H0Z" fill="#1FA3B8" />{(rain || step === 3) && <path className="river" d="M452 164 Q430 220 380 250 Q340 270 320 276" stroke="#4CC3E8" strokeWidth="11" fill="none" strokeLinecap="round" />}
    {heat > 15 && [40, 95, 150, 205, 260].map((x, i) => <path key={x} className="vapour" style={{ animationDuration: `${5.2 - heat / 30}s`, animationDelay: `${-i * 0.8}s` }} d={`M${x} 250 q12 -14 0 -28 t0 -28`} stroke="#fff" strokeWidth="7" fill="none" strokeLinecap="round" opacity=".8" />)}
    <g opacity={cloud} fill={rain ? '#8FA0B8' : '#fff'} transform="translate(330 78)"><circle cx="-60" r="32" /><circle cx="-20" cy="-20" r="42" /><circle cx="34" cy="-10" r="38" /><circle cx="72" cy="6" r="28" /><rect x="-88" y="-4" width="186" height="38" rx="19" /></g>
    {rain && [...Array(16)].map((_, i) => <path key={i} className="drop" style={{ animationDelay: `${-(i * 37 % 100) / 100}s` }} d={`M${252 + i * 11} 120 v14`} stroke="#2E8FD6" strokeWidth="5" strokeLinecap="round" />)}</svg>
    {step < 0 && <Slider label={tr('Heat from the sun')} value={own} set={setOwn} a={tr('Cool')} b={tr('Hot')} />}</>;
};

const Planes: Scene = ({ step }) => {
  const [own, setOwn] = useState(0);
  const speed = step < 0 ? own : [35, 55, 60, 95][step];
  const lift = Math.max(0, speed - 58) / 42;
  return <><svg viewBox="0 0 600 340"><rect width="600" height="340" fill="#BDE8FA" /><g className={speed > 5 ? 'whoosh' : ''} style={{ animationDuration: `${4.5 - speed / 28}s` }} fill="#fff" opacity=".9">{[60, 330, 600, 870].map((x, i) => <g key={x} transform={`translate(${x} ${60 + (i % 2) * 60})`}><circle r="22" /><circle cx="26" cy="-8" r="28" /><circle cx="54" r="20" /></g>)}</g>
    <rect y="290" width="600" height="50" fill="#7C8AA0" /><g className={speed > 5 ? 'whoosh' : ''} style={{ animationDuration: `${4.5 - speed / 28}s` }}><path d="M0 315 H1200" stroke="#fff" strokeWidth="6" strokeDasharray="50 40" /></g>
    <g style={{ transition: 'transform .8s', transform: `translateY(${-lift * 150}px) rotate(${-lift * 11}deg)`, transformOrigin: '300px 250px' }}>
      <path d="M150 236 Q150 206 210 204 H410 Q470 208 486 240 Q470 262 400 262 H196 Q160 260 150 236Z" fill="#FFFDF7" /><path d="M160 214 L128 150 H168 L212 206Z" fill="#E8378C" /><path d="M452 218 Q470 224 478 236 H444Z" fill="#3D9BE0" />{[230, 262, 294, 326, 358, 390].map((x) => <circle key={x} cx={x} cy="226" r="8" fill="#7FD6FF" />)}
      <path d="M270 244 H372 L316 292 H280Z" fill="#1F86C9" /><rect x="296" y="262" width="56" height="20" rx="10" fill="#28335A" />{speed > 5 && <path className="c-talk" d={`M296 272 h-${20 + speed / 2}`} stroke="#FF8A1F" strokeWidth="9" strokeLinecap="round" />}
      {(speed > 40) && <g strokeWidth="9" strokeLinecap="round" fill="none"><path d={`M320 196 V${190 - speed * 0.7} m-13 15 l13 -15 l13 15`} stroke="#3DAA5C" /></g>}
      {lift < 0.1 && <g fill="#28335A"><circle cx="230" cy="280" r="11" /><circle cx="430" cy="280" r="11" /></g>}</g>
    {speed > 40 && <text x="344" y={150 - lift * 110} fontSize="24" fontWeight="700" fill="#22773E">{tr('lift')}</text>}</svg>
    {step < 0 && <Slider label={tr('Speed')} value={own} set={setOwn} a={tr('Stop')} b={tr('Fast')} />}{step < 0 && <p className="read-out">{lift > 0 ? tr('We are flying!') : speed > 35 ? tr('Faster, we need more lift!') : tr('Speed up along the runway.')}</p>}</>;
};

const mix = (a: number[], b: number[], t: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',')})`;
const Sky: Scene = ({ step }) => {
  const [own, setOwn] = useState(0);
  const t = (step < 0 ? own : [0, 0, 5, 95][step]) / 100;
  const x = 300 + t * 220, y = 60 + t * t * 190;
  const rays = ['#D93A3A', '#F2703D', '#FFC530', '#3DAA5C', '#2F7FE0', '#7B4FC9'];
  return <><svg viewBox="0 0 600 340"><defs><linearGradient id="skyg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={mix([64, 156, 240], [70, 66, 130], t)} /><stop offset="1" stopColor={mix([190, 228, 252], [255, 146, 74], t)} /></linearGradient></defs>
    <rect width="600" height="340" fill="url(#skyg)" /><circle cx={x} cy={y} r={34 + t * 12} fill={mix([255, 240, 170], [255, 110, 50], t)} /><path d="M0 290 Q300 236 600 290 V340 H0Z" fill={mix([109, 190, 91], [62, 96, 70], t)} />
    {step === 0 && <g><path d={`M${x} ${y + 30} L250 190`} stroke="#fff" strokeWidth="10" /><path d="M250 176 L272 212 H228Z" fill="#fff" opacity=".85" stroke="#28335A" strokeWidth="3" />{rays.map((c, i) => <path key={c} d={`M240 202 L${70 + i * 18} ${250 + i * 7}`} stroke={c} strokeWidth="7" strokeLinecap="round" />)}</g>}
    {step !== 0 && [...Array(18)].map((_, i) => { const cx = 40 + ((i * 97) % 520), cy = 50 + ((i * 61) % 180); return <g key={i} className="twinkle" style={{ animationDelay: `${-i * 0.23}s` }} opacity={1 - t * 0.8}><circle cx={cx} cy={cy} r="4" fill="#fff" />{(step === 2 || step < 0) && [0, 90, 180, 270].map((a) => <path key={a} d={`M${cx} ${cy - 9} v-11`} transform={`rotate(${a + i * 20} ${cx} ${cy})`} stroke="#1F5FE0" strokeWidth="4" strokeLinecap="round" />)}</g>; })}
    {t > 0.5 && <path d={`M${x - 40} ${y} L90 262`} stroke="#FF9A4A" strokeWidth="9" strokeDasharray="4 16" strokeLinecap="round" opacity=".8" />}</svg>
    {step < 0 && <Slider label={tr('Time of day')} value={own} set={setOwn} a={tr('Noon')} b={tr('Sunset')} />}</>;
};

const Plants: Scene = ({ step }) => {
  const [water, setWater] = useState(0), [sun, setSun] = useState(0);
  const g = step < 0 ? Math.min(water, sun) + Math.min(1, Math.abs(water - sun)) * 0.2 : [0.2, 1, 2, 4][step];
  const { say } = useTeacher();
  const cheer = useRef(false);
  useEffect(() => { if (step < 0 && Math.min(water, sun) >= 4 && !cheer.current) { cheer.current = true; say(tr('Look, a flower! Water and sunlight together made it grow.'), { pose: 'celebrate', emotion: 'excited' }); } }, [water, sun, step, say]);
  const h = Math.max(0, g - 0.8) * 40;
  return <><svg viewBox="0 0 600 340"><rect width="600" height="340" fill="#CDEFFC" /><circle cx="510" cy="64" r={26 + Math.min(4, sun) * 5} fill="#FFC530" /><rect y="220" width="600" height="120" fill="#9A6A3C" /><path d="M0 220 Q150 208 300 220 T600 220 V234 H0Z" fill="#6DBE5B" />
    <ellipse cx="300" cy="258" rx="17" ry="12" fill="#5B3A1E" />
    <g stroke="#F7E3B4" strokeWidth="6" fill="none" strokeLinecap="round" style={{ transition: 'opacity .5s' }} opacity={g > 0.5 ? 1 : 0}><path d="M300 268 V310" />{g >= 2 && <path d="M300 280 Q276 290 262 312 M300 284 Q326 294 340 314" />}</g>
    <g className="grow">{g > 0.8 && <path d={`M300 250 V${224 - h}`} stroke="#3DAA5C" strokeWidth="10" strokeLinecap="round" />}{g >= 1.6 && <g fill="#4DB36A"><path d="M300 216 Q256 204 246 172 Q292 176 300 216Z" /><path d="M300 206 Q344 194 354 162 Q308 166 300 206Z" /></g>}{g >= 3 && <g fill="#5FC46C"><path d={`M300 ${250 - h} Q262 ${236 - h} 256 ${210 - h} Q294 ${214 - h} 300 ${250 - h}Z`} /><path d={`M300 ${244 - h} Q338 ${230 - h} 344 ${204 - h} Q306 ${208 - h} 300 ${244 - h}Z`} /></g>}
      {g >= 4 && <g transform={`translate(300 ${216 - h})`}>{[...Array(8)].map((_, i) => <ellipse key={i} cy="-26" rx="12" ry="20" fill="#E8378C" transform={`rotate(${i * 45})`} />)}<circle r="16" fill="#FFC530" /></g>}</g>
    {step === 3 && <g fontWeight="700" fontSize="19" fill="#1D2B53"><path d="M478 84 L352 156" stroke="#FFC530" strokeWidth="7" strokeDasharray="4 13" strokeLinecap="round" /><text x="388" y="164">{tr('sunlight')}</text><text x="356" y="306">{tr('water')}</text><text x="120" y="126">{tr('oxygen out')}</text><path d="M246 160 Q214 150 206 134" stroke="#fff" strokeWidth="6" fill="none" strokeLinecap="round" /></g>}</svg>
    {step < 0 && <div className="row"><button className="tool" onClick={() => { play('pop'); setWater((n) => Math.min(4, n + 1)); if (water - sun >= 2) say(tr('That is a lot of water! I think it is missing some sunshine.'), { emotion: 'thinking', pose: 'think' }); }}>{tr('💧 Water')}{' '}<small>{water}/4</small></button><button className="tool" onClick={() => { play('pop'); setSun((n) => Math.min(4, n + 1)); if (sun - water >= 2) say(tr('So much sun! The plant looks thirsty.'), { emotion: 'thinking', pose: 'think' }); }}>{tr('☀️ Sunshine')}{' '}<small>{sun}/4</small></button></div>}</>;
};

const ORGANS = [
  { id: 'brain', name: tr('Brain'), job: tr('Your brain is the captain. It thinks, remembers and sends messages to your whole body.'), step: 0 },
  { id: 'heart', name: tr('Heart'), job: tr('Your heart pumps blood all around your body. It beats about 100,000 times a day!'), step: 1 },
  { id: 'lungs', name: tr('Lungs'), job: tr('Your lungs fill with air and pass oxygen into your blood.'), step: 2 },
  { id: 'stomach', name: tr('Stomach'), job: tr('Your stomach mixes your food into a soft soup, so your body can use it.'), step: 3 },
  { id: 'bones', name: tr('Bones'), job: tr('Bones hold you up. A grown-up has 206 of them!'), step: 3 },
];
const Body: Scene = ({ step }) => {
  const [pick, setPick] = useState('');
  const { say } = useTeacher();
  const on = (id: string) => (step < 0 ? pick === id : ORGANS.find((o) => o.id === id)!.step === step);
  const tap = (o: typeof ORGANS[number]) => { if (step >= 0) return; play('pop'); setPick(o.id); say(o.job, { pose: 'point' }); };
  const cls = (id: string) => tr('organ {0}', on(id) ? 'on' : '');
  return <><svg viewBox="0 0 600 340"><rect width="600" height="340" fill="#FBE6EF" /><g fill="#F2C29B"><circle cx="300" cy="66" r="50" /><rect x="284" y="108" width="32" height="26" /><path d="M236 140 Q300 116 364 140 Q386 200 372 340 H228 Q214 200 236 140Z" /><path d="M240 144 Q190 180 176 270 L202 276 Q216 210 250 182Z M360 144 Q410 180 424 270 L398 276 Q384 210 350 182Z" /></g>
    <g className={cls('brain')} style={{ transformOrigin: '300px 50px' }}><path d="M262 56 Q258 24 296 26 Q340 22 340 56 Q336 72 300 70 Q264 72 262 56Z" fill="#F08BB4" /><path d="M300 28 V68 M276 40 q10 8 0 18 M324 40 q-10 8 0 18" stroke="#C75A88" strokeWidth="4" fill="none" strokeLinecap="round" /></g>
    <g className={cls('lungs')} style={{ transformOrigin: '300px 190px' }}><path d="M292 150 Q250 150 246 216 Q262 232 290 218Z M308 150 Q350 150 354 216 Q338 232 310 218Z" fill="#7FB9E8" /><path d="M300 128 V168" stroke="#4F87B8" strokeWidth="7" strokeLinecap="round" /></g>
    <g className={cls('heart')} style={{ transformOrigin: '312px 196px' }}><g className="beat" style={{ transformOrigin: '312px 196px' }}><path d="M312 218 Q286 198 290 184 Q300 170 312 184 Q324 170 334 184 Q338 198 312 218Z" fill="#D93A3A" /></g></g>
    <g className={cls('stomach')} style={{ transformOrigin: '300px 262px' }}><path d="M306 236 Q346 236 340 268 Q330 296 288 288 Q270 280 276 268 Q300 274 306 236Z" fill="#F2A03D" /></g>
    <g className={cls('bones')} style={{ transformOrigin: '192px 240px' }} stroke="#fff" strokeWidth="10" strokeLinecap="round"><path d="M224 194 L200 236 M197 246 L190 268" /><path d="M376 194 L400 236 M403 246 L410 268" /></g></svg>
    {step < 0 && <div className="chips">{ORGANS.map((o) => <button key={o.id} aria-pressed={pick === o.id} onClick={() => tap(o)}>{o.name}</button>)}</div>}</>;
};

const Magnets: Scene = ({ step }) => {
  const [flip, setFlip] = useState(false), [near, setNear] = useState(10);
  const f = step < 0 ? flip : false, n = step < 0 ? near : [40, 40, 85, 85][step];
  const pull = !f; // the left magnet shows its south end to the other's north end
  const force = Math.max(0, n - 35) / 65;
  const lx = 60 + n * 1.35, rx = pull ? 420 - force * 62 : 420 + force * 70;
  const mag = (x: number, a: string, b: string) => <g transform={`translate(${x} 130)`} style={{ transition: 'transform .3s' }}><rect width="80" height="66" rx="8" fill={a === 'N' ? '#D93A3A' : '#1F6FC9'} /><rect x="76" width="80" height="66" rx="8" fill={b === 'N' ? '#D93A3A' : '#1F6FC9'} /><g fill="#fff" fontSize="36" fontWeight="800" textAnchor="middle"><text x="38" y="46">{a}</text><text x="118" y="46">{b}</text></g></g>;
  return <><svg viewBox="0 0 640 340"><rect width="640" height="340" fill="#E6F3EE" /><rect y="250" width="640" height="90" fill="#C9B08A" />
    {(step === 0 || step === 1) && <g fill="none" stroke="#7B8AA6" strokeWidth="3" strokeDasharray="7 8" className="field">{[40, 70, 100].map((r) => <path key={r} d={`M${lx + 6} 134 Q${lx + 78} ${134 - r * 1.3} ${lx + 150} 134 M${lx + 6} 194 Q${lx + 78} ${194 + r * 1.1} ${lx + 150} 194`} />)}</g>}
    {mag(lx, f ? 'S' : 'N', f ? 'N' : 'S')}{step !== 0 && step !== 1 && step !== 3 && mag(rx, 'N', 'S')}
    {step === 3 && <g>{[[372, 160, '📎'], [372, 190, '📎'], [470, 236, '🥄'], [540, 236, '🧸']].map(([x, y, a], i) => <text key={i} x={x} y={y} fontSize="38">{a}</text>)}<text x="440" y="290" fontSize="18" fontWeight="700" fill="#5b4a2c">{tr('wood and cloth stay still')}</text></g>}
    {step !== 0 && step !== 1 && step !== 3 && force > 0.1 && <text x="330" y="100" textAnchor="middle" fontSize="28" fontWeight="800" fill={pull ? '#22773E' : '#B94E22'}>{pull ? tr('They pull together!') : tr('They push apart!')}</text>}</svg>
    {step < 0 && <><Slider label={tr('Distance')} value={near} set={setNear} a={tr('Far')} b={tr('Close')} /><button className="tool" onClick={() => { play('flip'); setFlip((x) => !x); }}>{tr('🔄 Flip the magnet')}</button></>}</>;
};
export const SCENES: Record<string, Scene> = { rain: Rain, planes: Planes, sky: Sky, plants: Plants, body: Body, magnets: Magnets };
