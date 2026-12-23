import { LANG, tr } from '../i18n';
import { homeWorlds } from '../state/storage';
import { signedIn, signOut } from '../state/account';
import { LangSwitch } from '../ui/LangSwitch';
import { LanguagePick } from './SignIn';
import { useState } from 'react';
import { useStore } from '../state/store';
import { Character } from '../character/Character';
import { DEFAULT_LOOK } from '../state/storage';
import { Button, Icon } from '../ui/ui';
import { levelFor } from '../state/rewards';
import { HomeIsland } from './IslandArt';

/** "Aziz's World", "Le monde d’Aziz" or "عالم عزيز". An Arabic name gives an Arabic title. */
export function worldName(n: string) {
  if (LANG === 'ar' || /[\u0600-\u06FF]/.test(n)) return `عالم ${n}`;
  if (LANG === 'fr') return /^[aeiouyàâéèêëîïôûh]/i.test(n) ? `Le monde d’${n}` : `Le monde de ${n}`;
  return `${n}${/s$/i.test(n) ? '’' : '’s'} World`;
}

export function Profiles() {
  const { profiles, addProfile, bringProfile, selectProfile } = useStore();
  const [earlier] = useState(() => (signedIn ? homeWorlds() : []));
  const [name, setName] = useState('');
  const [adding, setAdding] = useState(profiles.length === 0);
  const same = profiles.some((p) => p.name.toLowerCase() === name.trim().toLowerCase());
  return (
    <div className="screen welcome">
      <Sea />
      <div className="welcome-in">
        <h1 className="logo"><span lang="ar" dir="rtl">عالمي</span>{tr('My World')}</h1>
        <LanguagePick />
        {!adding ? <>
          <p className="lead">{tr('Who is playing today?')}</p>
          <div className="who">
            {profiles.map((p) => <button key={p.id} onClick={() => selectProfile(p.id)}><span className="who-face"><Character look={p.look ?? DEFAULT_LOOK} bust title="" /></span><b dir="auto">{p.name}</b><small>{tr('{0} stars', p.stars)}</small></button>)}
            {profiles.length < 8 && <button className="new" onClick={() => setAdding(true)}><span className="who-face plus">+</span><b>{tr('New player')}</b></button>}
          </div>
        </> : <form className="new-form" onSubmit={(e) => { e.preventDefault(); if (name.trim() && !same) addProfile(name.trim()); }}>
          <label htmlFor="kid">{tr('What is your first name?')}</label>
          <input id="kid" autoFocus value={name} onChange={(e) => setName(e.target.value)} maxLength={14} autoComplete="off" dir="auto" placeholder={tr('Aziz')} />
          <p className="world-preview" aria-live="polite">{same ? tr('This name already has a world. Choose another one.') : name.trim() ? tr('{0} is waiting for you', worldName(name.trim())) : tr('Your world will have your name')}</p>
          <div className="row"><Button type="submit" big tone="pink" disabled={!name.trim() || same}>{tr('Open my world')}</Button>{signedIn && <Button tone="plain" onClick={() => void signOut()}>{tr('Use another account')}</Button>}{profiles.length > 0 && <Button tone="plain" onClick={() => setAdding(false)}>{tr('Go back')}</Button>}</div>
          {earlier.length > 0 && <><p>{tr('Have you played here before? Tap your picture to bring your world.')}</p><div className="who small">{earlier.map((p) => <button key={p.id} type="button" onClick={() => bringProfile(p)}><span className="who-face"><Character look={p.look ?? DEFAULT_LOOK} bust title="" /></span><b dir="auto">{p.name}</b></button>)}</div></>}
        </form>}
      </div>
    </div>
  );
}
export function Sea() {
  return <div className="sea-view" aria-hidden>
    <svg className="sea-sun" viewBox="0 0 200 200"><circle cx="100" cy="100" r="62" fill="#FFC530" /><g stroke="#FFC530" strokeWidth="9" strokeLinecap="round">{Array.from({ length: 12 }, (_, i) => <path key={i} d="M100 22v-12" transform={`rotate(${i * 30} 100 100)`} />)}</g></svg>
    <svg className="sea-isle" viewBox="-190 -230 380 380"><HomeIsland /></svg>
    <svg className="sea-water" viewBox="0 0 1200 260" preserveAspectRatio="none">
      <path className="w1" d="M-120 60 Q-60 30 0 60 T120 60 T240 60 T360 60 T480 60 T600 60 T720 60 T840 60 T960 60 T1080 60 T1200 60 T1320 60 V260 H-120Z" fill="#4CC3CF" />
      <path className="w2" d="M-120 110 Q-60 80 0 110 T120 110 T240 110 T360 110 T480 110 T600 110 T720 110 T840 110 T960 110 T1080 110 T1200 110 T1320 110 V260 H-120Z" fill="#1FA3B8" />
      <path className="w1" d="M-120 170 Q-60 140 0 170 T120 170 T240 170 T360 170 T480 170 T600 170 T720 170 T840 170 T960 170 T1080 170 T1200 170 T1320 170 V260 H-120Z" fill="#0F7F98" />
    </svg>
  </div>;
}

/** The first thing the child sees after choosing their name or coming back. */
export function Hello({ onGo }: { onGo: () => void }) {
  const { profile: p } = useStore();
  if (!p?.look) return null;
  const lvl = levelFor(p.points);
  return (
    <div className="screen welcome">
      <Sea />
      <div className="lang-top"><LangSwitch /></div>
      <div className="hello">
        <div className="hello-char"><Character look={p.look} pose="wave" emotion="excited" title={p.characterName} /></div>
        <div className="hello-text"><h1>{tr('Welcome to your world, {0}!', p.name)}</h1>
          <p>{p.streak > 1 ? `${tr('{0} days in a row!', p.streak)} ` : ''}{tr('{0} is ready for today’s adventure.', p.characterName)}</p>
          <p className="hello-level"><Icon name="star" /> {p.stars} <span>{tr('Level {0}, {1}', lvl.level, lvl.title)}</span></p>
          <Button big tone="pink" onClick={onGo}>{tr('Let’s go!')}</Button></div>
      </div>
    </div>
  );
}
