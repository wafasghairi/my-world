import { LangSwitch } from '../ui/LangSwitch';
import { tr } from '../i18n';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Character } from '../character/Character';
import { useProfile, useStore } from '../state/store';
import { useTeacher } from '../teacher/TeacherContext';
import { ISLANDS, islandById, isUnlocked } from '../state/islands';
import type { IslandId, Pose } from '../state/types';
import { HomeIsland, IslandArt } from './IslandArt';
import { BRIDGES, route, spot, TREASURE_SPOTS } from './paths';
import { dayNumber, levelFor } from '../state/rewards';
import { worldName } from './Profiles';
import { Button, Icon, Meter } from '../ui/ui';
import { play } from '../audio/sfx';

/** Extra sea at the bottom keeps the last island clear of the menu. */
const W = 1800, H = 1360, SPEED = 330;
export type Screen = 'talk' | 'missions' | 'treasures' | 'creator' | 'parents' | 'profiles';

export function WorldMap({ onEnter, onOpen }: { onEnter: (id: IslandId) => void; onOpen: (s: Screen) => void }) {
  const p = useProfile();
  const { update, findTreasure } = useStore();
  const t = useTeacher();
  const view = useRef<HTMLDivElement>(null);
  const hero = useRef<HTMLDivElement>(null);
  const pos = useRef({ ...spot(p.mapSpot) });
  const at = useRef(p.mapSpot);
  const raf = useRef(0);
  const [scale, setScale] = useState(1);
  /** Extra sea on each side when the window is wider than the map. */
  const [side, setSide] = useState(0);
  const sideRef = useRef(0);
  /** Height of the sea in map units: at least the map, at most the window. */
  const [sea, setSea] = useState(H);
  const scaleRef = useRef(1);
  const [walking, setWalking] = useState(false);
  const [flip, setFlip] = useState(false);
  const [here, setHere] = useState(p.mapSpot);
  const [whale, setWhale] = useState(false);
  const [target, setTarget] = useState<string | null>(null);

  const place = useCallback((follow = true, smooth = false) => {
    const h = hero.current, v = view.current;
    if (!h || !v) return;
    const s = scaleRef.current;
    h.style.transform = `translate(${pos.current.x * s}px, ${pos.current.y * s}px)`;
    if (follow) v.scrollTo({ left: sideRef.current + pos.current.x * s - v.clientWidth / 2, top: pos.current.y * s - v.clientHeight * 0.52, behavior: smooth ? 'smooth' : 'auto' });
  }, []);

  // Show the whole map when the window is big enough; on small screens it scrolls and follows the walk.
  useLayoutEffect(() => {
    const fit = () => {
      const v = view.current;
      if (!v) return;
      const s = Math.max(v.clientHeight > v.clientWidth ? v.clientHeight / H : Math.min(v.clientWidth / W, v.clientHeight / H), 0.6);
      const extra = Math.max(0, (v.clientWidth - W * s) / 2);
      scaleRef.current = s; setScale(s); sideRef.current = extra; setSide(extra); setSea(Math.max(H, v.clientHeight / s));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(view.current!);
    return () => { ro.disconnect(); cancelAnimationFrame(raf.current); };
  }, []);
  useLayoutEffect(() => place(), [scale, side, place]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (p.mapSpot === 'home') t.say(tr('Hello {0}! Where shall we go today? Tap an island and I will walk there with you.', p.name), { pose: 'wave', emotion: 'excited' });
      else t.say(tr('We are at {0}. Where shall we go next?', islandById(p.mapSpot as IslandId).name), { pose: 'point' });
    }, 500);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function walkTo(id: string) {
    if (walking) return;
    const island = id === 'home' ? null : islandById(id as IslandId);
    if (island && !isUnlocked(p, island.id)) {
      play('soft');
      const left = island.needs - p.stars;
      t.say(tr('{0} is still sleeping in the mist. We need {1} more {2} to wake it up!', island.name, left, left === 1 ? tr('star') : tr('stars')), { pose: 'think', emotion: 'thinking' });
      return;
    }
    if (at.current === id) { if (island) onEnter(island.id); return; }
    play('tap');
    t.hush();
    const pts = route(at.current, id).slice(1).map(spot);
    const land = () => {
      at.current = id; setHere(id); setWalking(false); setTarget(null);
      update((x) => ({ ...x, mapSpot: id }));
      t.say(island ? tr('Here we are! {0}: {1}. Shall we go in?', island.name, island.tagline.toLowerCase()) : tr('Home sweet home! Where shall we go next?'), { pose: 'celebrate', emotion: 'excited' });
    };
    setTarget(id);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { pos.current = { ...spot(id) }; place(); land(); return; }
    setWalking(true);
    let last = performance.now(), stepAt = 0;
    const tick = (now: number) => {
      // A background tab pauses frames: cap the jump when it comes back.
      let move = SPEED * Math.min(0.06, (now - last) / 1000);
      last = now;
      while (move > 0 && pts.length) {
        const dx = pts[0].x - pos.current.x, dy = pts[0].y - pos.current.y, d = Math.hypot(dx, dy);
        if (Math.abs(dx) > 1) setFlip(dx < 0);
        if (d <= move) { pos.current = { x: pts[0].x, y: pts[0].y }; pts.shift(); move -= d; }
        else { pos.current = { x: pos.current.x + (dx / d) * move, y: pos.current.y + (dy / d) * move }; move = 0; }
      }
      if (now - stepAt > 290) { play('step'); stepAt = now; }
      place();
      if (pts.length) raf.current = requestAnimationFrame(tick); else land();
    };
    raf.current = requestAnimationFrame(tick);
  }

  // Once the words have been read, the bubble steps aside so the islands stay visible.
  const [quiet, setQuiet] = useState(false);
  useEffect(() => {
    setQuiet(false);
    if (t.talking) return;
    const timer = setTimeout(() => setQuiet(true), 3500);
    return () => clearTimeout(timer);
  }, [t.talking, t.text]);

  // Drag the map with a mouse; touch scrolling is native.
  const drag = useRef<{ x: number; y: number; l: number; t: number } | null>(null);
  const spotToday = TREASURE_SPOTS[dayNumber(p.daily.date) % TREASURE_SPOTS.length];
  const lvl = levelFor(p.points);
  const missionsLeft = p.daily.missions.filter((m) => !m.claimed).length;
  const pose: Pose = walking ? 'walk' : t.pose;
  const inIsland = here !== 'home' && !walking;

  return (
    <div className="map-screen">
      <div className="map-view" dir="ltr" ref={view}
        onPointerDown={(e) => { if (e.pointerType === 'mouse') drag.current = { x: e.clientX, y: e.clientY, l: view.current!.scrollLeft, t: view.current!.scrollTop }; }}
        onPointerMove={(e) => { const d = drag.current; if (d && view.current && !walking) view.current.scrollTo(d.l - (e.clientX - d.x), d.t - (e.clientY - d.y)); }}
        onPointerUp={() => { drag.current = null; }} onPointerLeave={() => { drag.current = null; }}>
        <div className="map-world" style={{ width: W * scale + side * 2, height: sea * scale }}>
          <svg className="map-art" viewBox={`${-side / scale} 0 ${W + (side * 2) / scale} ${sea}`} aria-hidden>
            <defs>
              <radialGradient id="seaG" cx=".5" cy=".5" r=".75"><stop offset="0" stopColor="#5FD3D6" /><stop offset=".55" stopColor="#24ABC0" /><stop offset="1" stopColor="#0C6F95" /></radialGradient>
              <pattern id="ripple" width="220" height="130" patternUnits="userSpaceOnUse"><path d="M20 36 q14 -11 28 0 t28 0 M130 98 q14 -11 28 0 t28 0" stroke="#fff" strokeWidth="4.500" opacity=".28" fill="none" strokeLinecap="round" /></pattern>
            </defs>
            <rect x={-side / scale} width={W + (side * 2) / scale} height={sea} fill="url(#seaG)" /><rect className="ripples" x={-220 - side / scale} width={W + 440 + (side * 2) / scale} height={sea} fill="url(#ripple)" />
            {BRIDGES.map(([a, b]) => {
              const A = spot(a), B = spot(b);
              const open = [a, b].every((x) => x === 'home' || isUnlocked(p, x as IslandId));
              return <g key={a + b} opacity={open ? 1 : 0.35}>
                <path d={`M${A.x} ${A.y + 9} L${B.x} ${B.y + 9}`} stroke="#0A5E7E" strokeWidth="40" opacity=".28" />
                <path d={`M${A.x} ${A.y} L${B.x} ${B.y}`} stroke="#8A5A34" strokeWidth="38" />
                <path d={`M${A.x} ${A.y} L${B.x} ${B.y}`} stroke="#D9A566" strokeWidth="32" strokeDasharray="15 4" />
              </g>;
            })}
            <g transform="translate(900 590)"><HomeIsland /></g>
            {[...ISLANDS].sort((a, b) => a.y - b.y).map((i) => {
              const open = isUnlocked(p, i.id);
              return <g key={i.id} transform={`translate(${i.x} ${i.y - 10})`}>
                <g opacity={open ? 1 : 0.6} style={open ? undefined : { filter: 'saturate(.35)' }}><IslandArt id={i.id} /></g>
                {!open && <g className="mist" fill="#EAF6FB"><ellipse cx="-70" cy="10" rx="96" ry="34" opacity=".85" /><ellipse cx="70" cy="-22" rx="104" ry="36" opacity=".8" /><ellipse cx="20" cy="34" rx="120" ry="30" opacity=".9" /></g>}
              </g>;
            })}
          </svg>

          <div className="map-things" style={{ left: side }}>
          {ISLANDS.map((i) => {
            const open = isUnlocked(p, i.id);
            return <button key={i.id} className={`isle ${open ? '' : 'locked'} ${here === i.id && !walking ? 'here' : ''} ${target === i.id ? 'target' : ''}`} style={{ left: i.x * scale, top: i.y * scale, width: 330 * scale, height: 210 * scale }}
              onClick={() => walkTo(i.id)} aria-label={open ? tr('Go to {0}', i.name) : tr('{0}, locked, needs {1} stars', i.name, i.needs)}>
              <span className="isle-label" dir="auto">{open ? i.name : <><Icon name="lock" /> {i.name}<em>{i.needs} <Icon name="star" /></em></>}</span>
            </button>;
          })}
          <button className="isle" style={{ left: 900 * scale, top: 590 * scale, width: 300 * scale, height: 200 * scale }} onClick={() => walkTo('home')} aria-label={tr('Go home')}><span className="isle-label home">{tr('Home')}</span></button>

          {!p.daily.treasureFound && <button className="treasure" style={{ left: spotToday.x * scale, top: spotToday.y * scale }} aria-label={tr('A mystery bubble in the sea')}
            onClick={() => { findTreasure(); t.say(tr('You found today’s hidden treasure! A new one hides here every day.'), { pose: 'celebrate', emotion: 'surprised' }); }}><svg viewBox="0 0 80 80" aria-hidden><path d="M12 40 Q12 18 40 18 Q68 18 68 40Z" fill="#B9702F" /><rect x="12" y="40" width="56" height="26" rx="4" fill="#8A4F1D" /><path d="M12 40 H68" stroke="#FFC530" strokeWidth="7" /><rect x="33" y="34" width="14" height="17" rx="4" fill="#FFC530" /><circle cx="40" cy="42" r="2.500" fill="#8A4F1D" /></svg></button>}
          <button className={`whale ${whale ? 'up' : ''}`} style={{ left: 1500 * scale, top: 330 * scale }} aria-label={tr('A friendly whale')} onClick={() => { play('pop'); setWhale(true); setTimeout(() => setWhale(false), 1400); t.say(tr('A whale! Whales are not fish. They are mammals, and they come up to breathe air, just like us.'), { pose: 'point', emotion: 'surprised' }); }}>
            <svg viewBox="0 0 150 110" aria-hidden><path className="spout" d="M56 30 Q52 8 36 8 M56 30 Q60 8 76 8" stroke="#fff" strokeWidth="6" fill="none" strokeLinecap="round" /><path d="M10 78 Q12 34 62 34 Q104 36 118 66 Q132 58 126 36 Q142 40 146 26 Q152 58 132 78 Q120 92 92 94 H34 Q12 94 10 78Z" fill="#2C5AA8" /><path d="M12 80 Q40 84 76 94 H34 Q14 94 12 80Z" fill="#DCEBFA" /><circle cx="36" cy="64" r="4.500" fill="#fff" /><circle cx="35" cy="64" r="2.500" fill="#14182B" /></svg></button>
          <button className="balloon" style={{ left: 270 * scale, top: 330 * scale }} aria-label={tr('A hot-air balloon')} onClick={() => { play('pop'); t.say(tr('A hot-air balloon! Hot air is lighter than cold air, so it rises and carries the basket up.'), { pose: 'point', emotion: 'excited' }); }}>
            <svg viewBox="0 0 100 150" aria-hidden><path d="M50 4 Q96 6 94 50 Q88 82 62 104 H38 Q12 82 6 50 Q4 6 50 4Z" fill="#E8378C" /><path d="M50 4 Q74 10 72 50 Q70 84 58 104 H42 Q30 84 28 50 Q26 10 50 4Z" fill="#FFC530" /><path d="M40 104 L42 122 M60 104 L58 122" stroke="#8A5A34" strokeWidth="3" /><rect x="36" y="121" width="28" height="20" rx="5" fill="#B9702F" /></svg></button>

          <div className="hero" ref={hero}><div className="hero-in">
            <Character look={p.look!} pose={pose} emotion={walking ? 'happy' : t.emotion} talking={t.talking} flip={flip && walking} title={p.characterName} />
          </div></div>
          </div>
        </div>
      </div>

      <header className="hud">
        <button className="hud-me" onClick={() => onOpen('profiles')} aria-label={tr('Change player')}><span className="face"><Character look={p.look!} bust title="" /></span>
          <span><b dir="auto">{worldName(p.name)}</b><small>{tr('Level {0}, {1}', lvl.level, lvl.title)}</small><Meter value={lvl.into} max={lvl.size} label={tr('Progress to the next level')} /></span></button>
        <div className="hud-side"><span className="star-count" aria-label={tr('{0} stars', p.stars)}><Icon name="star" /> {p.stars}</span>
          <button className="round-btn" onClick={() => onOpen('parents')} aria-label={tr('For grown-ups')}><Icon name="parent" /></button></div>
      </header>
      <div className="map-lang"><LangSwitch /></div>

      <div className="map-foot">
        {t.text && !walking && (!quiet || inIsland) && <div className="bubble map-bubble" aria-live="polite">
          {quiet ? <b>{islandById(here as IslandId).name}</b> : <p dir="auto">{p.settings.subtitles ? t.text : p.characterName}</p>}
          {inIsland && <Button tone="pink" onClick={() => onEnter(here as IslandId)}>{tr('Go in')}</Button>}
          <button className="replay" onClick={t.replay} aria-label={tr('Hear it again')}><Icon name="sound" /></button></div>}
        <nav className="dock" aria-label={tr('Main menu')}>
          <button onClick={() => onOpen('talk')}><i style={{ background: '#E8378C' }}><Icon name="chat" /></i>{tr('Talk')}</button>
          <button onClick={() => onOpen('missions')}><i style={{ background: '#F2703D' }}><Icon name="flag" /></i>{tr('Missions')}{missionsLeft > 0 && <em>{missionsLeft}</em>}</button>
          <button onClick={() => onOpen('treasures')}><i style={{ background: '#7B4FC9' }}><Icon name="cup" /></i>{tr('Treasures')}</button>
          <button onClick={() => onOpen('creator')}><i style={{ background: '#1F86C9' }}><Icon name="shirt" /></i>{tr('My teacher')}</button>
        </nav>
      </div>
    </div>
  );
}
