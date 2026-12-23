import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { IslandId, MissionKind, Profile } from './types';
import { isOurSave, load, newProfile, refreshDay, save, type SaveFile } from './storage';
import { bumpMission, nextItem, settle, type Gain, type Item } from './rewards';
import type { Mission } from './types';
import { keep, whenNewer } from './account';
import { forget } from './place';
import { setSoundOn } from '../audio/sfx';

export interface FinishInput { id: string; stars: number; mission?: MissionKind }

interface Store {
  profiles: Profile[];
  profile: Profile | null;
  saveFailed: boolean;
  gains: Gain[];
  dismissGain: () => void;
  addProfile: (name: string) => void;
  /** Take a world made with only a name into the signed-in account. */
  bringProfile: (p: Profile) => void;
  selectProfile: (id: string | null) => void;
  deleteProfile: (id: string) => void;
  update: (fn: (p: Profile) => Profile) => void;
  /** Finish an activity: always pays at least one star, because trying counts. */
  finish: (input: FinishInput) => void;
  learnWord: (id: string) => void;
  mission: (kind: MissionKind, by?: number) => void;
  visit: (id: IslandId) => void;
  findTreasure: () => void;
}
const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<SaveFile>(() => {
    const d = load();
    return { ...d, profiles: d.profiles.map((p) => refreshDay(p)) };
  });
  const [gains, setGains] = useState<Gain[]>([]);
  const [saveFailed, setSaveFailed] = useState(false);
  const ref = useRef(data);

  const commit = useCallback((next: SaveFile) => {
    ref.current = next;
    setData(next);
    setSaveFailed(!save(next));
    keep(next);
  }, []);
  // The game can be open in two tabs: take over what the other one saved, so an old copy never overwrites progress.
  useEffect(() => {
    const other = (e: StorageEvent) => {
      if (!isOurSave(e)) return;
      const next = { profiles: load().profiles, activeId: ref.current.activeId };
      ref.current = next; setData(next);
    };
    window.addEventListener('storage', other);
    // Ask the browser not to clear the child's world when the device runs low on space.
    void navigator.storage?.persist?.().catch(() => {});
    return () => window.removeEventListener('storage', other);
  }, []);
  useEffect(() => whenNewer((p) => { const next = { profiles: [refreshDay(p)], activeId: p.id }; ref.current = next; setData(next); setSaveFailed(!save(next)); }), []);

  const change = useCallback((fn: (p: Profile) => { profile: Profile; items?: Item[]; missions?: Mission[] }) => {
    const cur = ref.current;
    const before = cur.profiles.find((p) => p.id === cur.activeId);
    if (!before) return;
    const out = fn(before);
    const { profile, gain } = settle(before, out.profile, out.items ?? [], out.missions ?? []);
    commit({ ...cur, profiles: cur.profiles.map((p) => (p.id === profile.id ? profile : p)) });
    if (gain.stars > 0 || gain.items.length || gain.trophies.length || gain.levelUp) setGains((g) => [...g, gain]);
  }, [commit]);

  const profile = data.profiles.find((p) => p.id === data.activeId) ?? null;

  // A tablet can stay open overnight: check for a new day whenever the app is looked at again.
  useEffect(() => {
    const check = () => {
      const cur = ref.current;
      const profiles = cur.profiles.map((p) => refreshDay(p));
      if (profiles.some((p, i) => p !== cur.profiles[i])) commit({ ...cur, profiles });
    };
    document.addEventListener('visibilitychange', check);
    const t = setInterval(check, 60000);
    return () => { document.removeEventListener('visibilitychange', check); clearInterval(t); };
  }, [commit]);

  useEffect(() => { setSoundOn(profile?.settings.sound ?? true); }, [profile?.settings.sound]);

  const store = useMemo<Store>(() => ({
    profiles: data.profiles, profile, saveFailed, gains,
    dismissGain: () => setGains((g) => g.slice(1)),
    addProfile: (name) => {
      const p = newProfile(name);
      commit({ profiles: [...ref.current.profiles, p], activeId: p.id });
    },
    bringProfile: (p) => commit({ profiles: [refreshDay(p)], activeId: p.id }),
    selectProfile: (id) => { setGains([]); commit({ ...ref.current, activeId: id }); },
    deleteProfile: (id) => { forget(id); commit({ profiles: ref.current.profiles.filter((p) => p.id !== id), activeId: ref.current.activeId === id ? null : ref.current.activeId }); },
    update: (fn) => change((p) => ({ profile: fn(p) })),
    finish: ({ id, stars, mission = 'quiz' }) => change((p) => {
      const s = Math.max(1, Math.min(3, Math.round(stars)));
      const prev = p.done[id];
      const item = prev ? undefined : nextItem(p, id.split(':')[0] as IslandId);
      const next: Profile = {
        ...p, stars: p.stars + s, points: p.points + s * 10,
        done: { ...p.done, [id]: { best: Math.max(prev?.best ?? 0, s), times: (prev?.times ?? 0) + 1 } },
        items: item ? [...p.items, item.id] : p.items,
      };
      let r = bumpMission(next, mission);
      const missions = [...r.finished];
      if (mission === 'brain') { r = bumpMission(r.profile, 'quiz'); missions.push(...r.finished); }
      return { profile: r.profile, items: item ? [item] : [], missions };
    }),
    learnWord: (id) => change((p) => {
      if (p.learned.includes(id)) return { profile: p };
      const r = bumpMission({ ...p, learned: [...p.learned, id], points: p.points + 5 }, 'word');
      return { profile: r.profile, missions: r.finished };
    }),
    mission: (kind, by) => change((p) => { const r = bumpMission(p, kind, by); return { profile: r.profile, missions: r.finished }; }),
    visit: (id) => change((p) => {
      if (p.daily.visited.includes(id)) return { profile: p };
      const r = bumpMission({ ...p, points: p.points + 5, daily: { ...p.daily, visited: [...p.daily.visited, id] } }, 'visit');
      return { profile: r.profile, missions: r.finished };
    }),
    findTreasure: () => change((p) => {
      if (p.daily.treasureFound) return { profile: p };
      const item = nextItem(p, 'treasure');
      const r = bumpMission({
        ...p, stars: p.stars + 2, points: p.points + 15,
        items: item ? [...p.items, item.id] : p.items, daily: { ...p.daily, treasureFound: true },
      }, 'treasure');
      return { profile: r.profile, items: item ? [item] : [], missions: r.finished };
    }),
  }), [data, profile, saveFailed, gains, commit, change]);

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore outside StoreProvider');
  return s;
}
/** For screens that only exist once a child has been chosen. */
export function useProfile(): Profile {
  const { profile } = useStore();
  if (!profile) throw new Error('No active profile');
  return profile;
}
