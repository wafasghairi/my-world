import { tr } from './i18n';
import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { StoreProvider, useStore } from './state/store';
import { TeacherProvider, useTeacher } from './teacher/TeacherContext';
import { Hello, Profiles } from './world/Profiles';
import { WorldMap, type Screen } from './world/WorldMap';
import { Missions, Parents, Treasures } from './world/Panels';
import { Creator } from './character/Creator';
import { TalkScreen } from './teacher/TalkScreen';
import { RewardLayer } from './ui/RewardLayer';
import { GrownUpGate } from './ui/GrownUpGate';
import { Button } from './ui/ui';
import { signedIn, signOut } from './state/account';
import { arrived, at, cameFrom, playing, resume } from './state/place';
import type { IslandId } from './state/types';

const PAGES = {
  vocabulary: lazy(() => import('./islands/Vocabulary')), science: lazy(() => import('./islands/Science')),
  animals: lazy(() => import('./islands/Animals')), space: lazy(() => import('./islands/Space')),
  geography: lazy(() => import('./islands/Geography')), brain: lazy(() => import('./islands/Brain')),
  creativity: lazy(() => import('./islands/Creativity')), lab: lazy(() => import('./islands/Lab')),
} satisfies Record<IslandId, unknown>;

type View = { at: 'hello' } | { at: 'map' } | { at: 'island'; id: IslandId } | { at: 'talk' } | { at: 'treasures' } | { at: 'creator' };

function Game() {
  const { profile, selectProfile, visit, saveFailed } = useStore();
  const { hush } = useTeacher();
  const [view, setView] = useState<View>(() => (cameFrom().view as View | undefined) ?? { at: 'hello' });
  const first = useRef(true);
  const [panel, setPanel] = useState<null | 'missions' | 'gate' | 'parents'>(null);
  useEffect(() => { if (first.current) { first.current = false; return; } setView({ at: 'hello' }); setPanel(null); }, [profile?.id]);
  playing(profile?.id ?? null);
  useEffect(() => { at({ view }); }, [view]);
  useEffect(() => { const t = setTimeout(arrived, 4000); return () => clearTimeout(t); }, []);
  const go = (v: View) => { hush(); setView(v); window.scrollTo(0, 0); };
  const map = () => go({ at: 'map' });
  const open = (s: Screen) => {
    if (s === 'profiles') { hush(); if (signedIn) void signOut(); else selectProfile(null); }
    else if (s === 'parents') setPanel('gate');
    else if (s === 'missions') setPanel('missions');
    else go({ at: s });
  };
  if (!profile) return <Profiles />;
  if (!profile.look) return <Creator onDone={() => go({ at: 'hello' })} onBack={() => (signedIn ? void signOut() : selectProfile(null))} />;
  const Page = view.at === 'island' ? PAGES[view.id] : null;
  return <>
    {saveFailed && <p className="save-warning" role="alert">{tr('This device could not save your progress. Its storage may be full: a grown-up can help.')}</p>}
    {view.at === 'hello' && <Hello onGo={() => go((resume(profile.id) as View | undefined) ?? { at: 'map' })} />}
    {view.at === 'map' && <WorldMap onOpen={open} onEnter={(id) => { visit(id); go({ at: 'island', id }); }} />}
    {view.at === 'talk' && <TalkScreen onBack={map} />}
    {view.at === 'treasures' && <Treasures onBack={map} />}
    {view.at === 'creator' && <Creator onDone={map} onBack={map} />}
    {Page && <Suspense fallback={<p className="loading">{tr('Sailing to the island…')}</p>}><Page onBack={map} /></Suspense>}
    {panel === 'missions' && <Missions onClose={() => setPanel(null)} onTalk={() => { setPanel(null); go({ at: 'talk' }); }} />}
    {panel === 'gate' && <GrownUpGate title={tr('Grown-ups only')} onClose={() => setPanel(null)} onPass={() => setPanel('parents')} />}
    {panel === 'parents' && <Parents onClose={() => setPanel(null)} />}
    <RewardLayer />
  </>;
}

/** A crash in one screen must never lose the child's world: progress is already saved. */
class Safety extends Component<{ children: ReactNode }, { broken: boolean }> {
  state = { broken: false };
  static getDerivedStateFromError() { return { broken: true }; }
  componentDidCatch(e: unknown) { console.error(e); }
  render() {
    if (!this.state.broken) return this.props.children;
    return <div className="screen welcome"><div className="welcome-in"><h1>{tr('A wave splashed the map!')}</h1><p className="lead">{tr('Your stars and your teacher are safe.')}</p><Button big onClick={() => location.reload()}>{tr('Open my world again')}</Button></div></div>;
  }
}
export function App() {
  return <Safety><StoreProvider><TeacherProvider><Game /></TeacherProvider></StoreProvider></Safety>;
}
