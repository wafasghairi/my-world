import { useEffect, useState, type ReactNode } from 'react';
import type { IslandId } from '../state/types';
import { islandById } from '../state/islands';
import { useProfile } from '../state/store';
import { Companion } from '../teacher/Companion';
import { useGreeting, useTeacher } from '../teacher/TeacherContext';
import { THEME } from '../world/IslandArt';
import { Icon, Stars, TopBar } from '../ui/ui';
import { at, cameFrom } from '../state/place';
import { play } from '../audio/sfx';

export interface Activity { id: string; title: string; art: string; blurb: string; intro?: string; view: (exit: () => void) => ReactNode }

/** Shared frame for all islands: themed scenery, the teacher, a menu of activities, one open at a time. */
export function IslandShell({ id, activities, onBack, children }: { id: IslandId; activities: Activity[]; onBack: () => void; children?: ReactNode }) {
  const p = useProfile();
  const { say, hush } = useTeacher();
  const [open, setOpen] = useState<string | null>(() => { const o = cameFrom().open; return activities.some((a) => a.id === o) ? o! : null; });
  useEffect(() => { at({ open, unsaved: id === 'creativity' && (open === 'draw' || open === 'story' || open === 'colour') }); return () => at({ open: null, unsaved: false }); }, [open, id]);
  const island = islandById(id);
  const theme = THEME[id];
  useGreeting(island.hello, { pose: 'wave', emotion: 'excited' });
  const active = activities.find((a) => a.id === open);
  const exit = () => { hush(); setOpen(null); };
  return (
    <div className={`screen island-screen isl-${id}`} style={{ background: theme.sky, ['--accent' as string]: theme.accent }}>
      <Scenery id={id} hill={theme.hill} ground={theme.ground} />
      <TopBar title={active?.title ?? island.name} onBack={active ? exit : onBack}><span className="star-count"><Icon name="star" /> {p.stars}</span></TopBar>
      <div className="island-grid"><Companion />
        <main className="panel" key={open ?? 'menu'}>
          {active ? active.view(exit) : <>
            {children}
            <div className="activity-menu">{activities.map((a) => {
              const d = p.done[`${id}:${a.id}`];
              return <button key={a.id} onClick={() => { play('tap'); setOpen(a.id); say(a.intro ?? a.blurb, { pose: 'point' }); }}>
                <span className="art" aria-hidden>{a.art}</span><span><b>{a.title}</b><small>{a.blurb}</small></span>{d && <Stars n={d.best} />}</button>;
            })}</div></>}
        </main></div>
    </div>
  );
}
function Scenery({ id, hill, ground }: { id: IslandId; hill: string; ground: string }) {
  return <div className="scenery" aria-hidden>
    {id === 'space' ? <div className="stars-bg" /> : <><i className="cloud c1" /><i className="cloud c2" /></>}
    <svg viewBox="0 0 1200 300" preserveAspectRatio="none"><path d="M0 130 Q200 20 430 110 T860 90 T1200 120 V300 H0Z" fill={hill} /><path d="M0 210 Q260 130 560 200 T1200 180 V300 H0Z" fill={ground} /></svg>
  </div>;
}
