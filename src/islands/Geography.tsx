import { tr } from '../i18n';
import { useMemo, useState } from 'react';
import { geoNaturalEarth1, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import type { FeatureCollection, Geometry } from 'geojson';
import type { GeometryCollection, Topology } from 'topojson-specification';
import atlas from 'world-atlas/countries-110m.json';
import { CONTINENTS, COUNTRIES, GEO_QUIZ, OCEANS, type Country } from '../data/geography';
import { sample } from '../data/quiz';
import { IslandShell } from './IslandShell';
import { Finish, Quiz, useFinish, type QuizItem } from '../games/Quiz';
import { useTeacher } from '../teacher/TeacherContext';
import { useProfile } from '../state/store';
import { Character } from '../character/Character';
import { Button } from '../ui/ui';
import { play } from '../audio/sfx';

const FLAGS = import.meta.glob<string>('/node_modules/flag-icons/flags/4x3/{tn,dz,ma,eg,sn,ke,za,mg,fr,it,es,gb,de,gr,tr,sa,in,cn,jp,id,au,us,ca,mx,br,pe,ar}.svg', { eager: true, query: '?url', import: 'default' });
const flag = (code: string) => FLAGS[`/node_modules/flag-icons/flags/4x3/${code}.svg`];
const topo = atlas as unknown as Topology<{ countries: GeometryCollection<{ name: string }> }>;
const LAND = feature(topo, topo.objects.countries) as FeatureCollection<Geometry, { name: string }>;
const proj = geoNaturalEarth1().fitExtent([[6, 6], [994, 506]], { type: 'Sphere' });
const path = geoPath(proj);
const COLORS: Record<string, string> = Object.fromEntries(Object.entries({ Africa: '#F2A93D', Europe: '#7B8FE0', Asia: '#E8738C', 'North America': '#5FC46C', 'South America': '#B57EDC', Oceania: '#F2703D', Antarctica: '#EAF4FA' }).map(([k, v]) => [tr(k), v]));

const near = (c: Country, n: number) => sample(COUNTRIES.filter((x) => x !== c), n);
const flags = (): QuizItem[] => sample(COUNTRIES, 6).map((c) => ({ q: tr('Whose flag is this?'), img: flag(c.code), a: [c.name, ...near(c, 2).map((x) => x.name)], why: tr('{0} is in {1}.', c.name, c.continent) }));
const capitals = (): QuizItem[] => sample(COUNTRIES, 6).map((c) => ({ q: tr('What is the capital of {0}?', c.name), img: flag(c.code), a: [c.capital, ...near(c, 2).map((x) => x.capital)], why: tr('{0} is the capital of {1}.', c.capital, c.name) }));
const landmarks = (): QuizItem[] => sample(COUNTRIES, 6).map((c) => ({ q: tr('Where can you visit {0}?', c.landmark), art: c.art, a: [c.name, ...near(c, 2).map((x) => x.name)], why: tr('{0}{1}: in {2}!', c.landmark[0].toUpperCase(), c.landmark.slice(1), c.name) }));

export default function Geography({ onBack }: { onBack: () => void }) {
  return <IslandShell id="geography" onBack={onBack} activities={[
    { id: 'explore', title: tr('Explore the map'), art: '🗺️', blurb: tr('Travel to 27 countries'), intro: tr('Tap a flag pin and we will fly there! Visit five countries to finish the trip.'), view: (exit) => <Explore exit={exit} /> },
    { id: 'continents', title: tr('Find the continent'), art: '🌍', blurb: tr('Seven big pieces of land'), view: (exit) => <FindOnMap kind="continents" exit={exit} /> },
    { id: 'oceans', title: tr('Find the ocean'), art: '🌊', blurb: tr('Five giant oceans'), view: (exit) => <FindOnMap kind="oceans" exit={exit} /> },
    { id: 'flags', title: tr('Flag detective'), art: '🚩', blurb: tr('Match flags and countries'), view: (exit) => <Quiz id="geography:flags" make={flags} exit={exit} /> },
    { id: 'capitals', title: tr('Capital cities'), art: '🏙️', blurb: tr('Which city is the capital?'), view: (exit) => <Quiz id="geography:capitals" make={capitals} exit={exit} /> },
    { id: 'landmarks', title: tr('Famous places'), art: '🗼', blurb: tr('Where in the world?'), view: (exit) => <Quiz id="geography:landmarks" make={() => [...landmarks().slice(0, 5), ...sample(GEO_QUIZ, 1)]} exit={exit} /> },
  ]} />;
}
function Base({ children, zoom, label }: { children?: React.ReactNode; zoom?: [number, number, number]; label: string }) {
  const shapes = useMemo(() => LAND.features.map((f, i) => { const c = COUNTRIES.find((x) => x.id === String(f.id).padStart(3, '0')); return <path key={i} d={path(f) ?? ''} fill={f.properties.name === 'Antarctica' ? COLORS[tr('Antarctica')] : c ? COLORS[c.continent] : '#A9D08E'} stroke="#fff" strokeWidth=".7" />; }), []);
  const [x, y, k] = zoom ?? [500, 256, 1];
  return <div className="map-box"><svg viewBox="0 0 1000 512" role="group" aria-label={label}><path d={path({ type: 'Sphere' }) ?? ''} fill="#8AD4F0" /><g style={{ transition: 'transform .9s ease', transform: `translate(${500 - x * k}px, ${256 - y * k}px) scale(${k})` }}>{shapes}{children}</g></svg></div>;
}
function Explore({ exit }: { exit: () => void }) {
  const p = useProfile();
  const [cur, setCur] = useState<Country | null>(null);
  const [seen, setSeen] = useState<string[]>([]);
  const [over, setOver] = useState(false);
  const { say } = useTeacher();
  const done = useFinish();
  const at = (c: Country) => proj(c.at)!;
  const k = cur ? 2.6 : 1;
  const visit = (c: Country) => { play('flip'); setCur(c); setSeen((s) => (s.includes(c.id) ? s : [...s, c.id])); say(tr('Welcome to {0}! The capital is {1}. Here you can see {2}. {3}', c.name, c.capital, c.landmark, c.culture), { pose: 'point', emotion: 'excited' }); };
  if (over) return <Finish stars={3} note={tr('You visited {0} countries!', seen.length)} exit={exit} />;
  return <div className="explore">
    <Base label={tr('World map')} zoom={cur ? [at(cur)[0], at(cur)[1], k] : undefined}>
      {COUNTRIES.map((c) => { const [x, y] = at(c), s = 1 / k; return <g key={c.id} className="pin" transform={`translate(${x} ${y}) scale(${s})`} onClick={() => visit(c)} role="button" tabIndex={0} aria-label={c.name} onKeyDown={(e) => { if (e.key === 'Enter') visit(c); }}><circle cy="-14" r="24" fill="transparent" /><path d="M0 0 L-6 -10 H6Z" fill="#1D2B53" /><rect x="-15" y="-31" width="30" height="22" rx="4" fill={seen.includes(c.id) ? '#FFC530' : '#fff'} stroke="#1D2B53" strokeWidth="2" /><image href={flag(c.code)} x="-12" y="-28.500" width="24" height="17" preserveAspectRatio="none" /></g>; })}
      {cur && <svg x={at(cur)[0] + 5} y={at(cur)[1] - 25} width="26" height="40" viewBox="0 -30 240 370" className="no-tap"><Character look={p.look!} pose="celebrate" title="" /></svg>}
    </Base>
    {cur ? <article className="country"><img src={flag(cur.code)} alt={tr('Flag of {0}', cur.name)} /><div><h2>{cur.name} <span aria-hidden>{cur.art}</span></h2><p><b>{tr('Capital:')}</b> {cur.capital}. <b>{tr('Continent:')}</b> {cur.continent}.</p><p>{tr('You can visit {0}. {1}', cur.landmark, cur.culture)}</p></div></article>
      : <div className="chips">{COUNTRIES.map((c) => <button key={c.id} className={seen.includes(c.id) ? 'met' : ''} onClick={() => visit(c)}><img src={flag(c.code)} alt="" />{c.name}</button>)}</div>}
    <div className="row">{cur && <Button tone="plain" onClick={() => setCur(null)}>{tr('See the whole world')}</Button>}{seen.length >= 5 ? <Button onClick={() => { setOver(true); done('geography:explore', 3); }}>{tr('Finish the trip')}</Button> : <span className="muted">{tr('{0} of 5 countries visited', seen.length)}</span>}</div></div>;
}
function FindOnMap({ kind, exit }: { kind: 'continents' | 'oceans'; exit: () => void }) {
  const all = kind === 'continents' ? CONTINENTS : OCEANS;
  const [list] = useState(() => sample(all, all.length));
  const [i, setI] = useState(0);
  const [found, setFound] = useState<string[]>([]);
  const [slips, setSlips] = useState(0);
  const { react } = useTeacher();
  const done = useFinish();
  const stars = slips <= 1 ? 3 : slips <= 4 ? 2 : 1;
  if (i >= list.length) return <Finish stars={stars} exit={exit} />;
  const tap = (name: string) => {
    if (name === list[i].name) { react(true, list[i].fact); setFound((f) => [...f, name]); if (i + 1 === list.length) done(`geography:${kind}`, stars); setI(i + 1); }
    else { setSlips((s) => s + 1); react(false, tr('That one is {0}. Look for {1}.', name, list[i].name)); }
  };
  return <div className="explore"><h2 className="quiz-q">{tr('Where is {0}{1}?', kind === 'oceans' ? tr('the ') : '', list[i].name)}</h2>
    <Base label={tr('Find {0}', list[i].name)}>{all.map((c, n) => { const [x, y] = proj(c.at)!; const ok = found.includes(c.name); return <g key={c.name} className="pin" role="button" tabIndex={0} aria-label={ok ? c.name : tr('Spot {0}', n + 1)} transform={`translate(${x} ${y})`} onClick={() => !ok && tap(c.name)} onKeyDown={(e) => { if (e.key === 'Enter' && !ok) tap(c.name); }}><circle r="30" fill={ok ? '#3DAA5C' : '#FFC530'} stroke="#fff" strokeWidth="5" />{ok ? <path d="M-11 1 l8 9 l15 -18" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" /> : <text y="10" textAnchor="middle" fontSize="29" fontWeight="800" fill="#1D2B53">?</text>}{ok && <text y="52" textAnchor="middle" fontSize="21" fontWeight="800" fill="#1D2B53" stroke="#fff" strokeWidth="5" paintOrder="stroke">{c.name}</text>}</g>; })}</Base>
    <p className="muted">{tr('{0} of {1} found', found.length, list.length)}</p></div>;
}
