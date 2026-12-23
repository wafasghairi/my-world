import { LANG, LANG_NAMES, LANGS, tr } from '../i18n';
import { useEffect, useState } from 'react';
import { useProfile, useStore } from '../state/store';
import { ITEMS, levelFor, missionLabel, MISSION_STARS, TROPHIES } from '../state/rewards';
import { ISLANDS } from '../state/islands';
import { Button, Icon, Meter, Modal, TopBar } from '../ui/ui';
import { Companion } from '../teacher/Companion';
import { useGreeting } from '../teacher/TeacherContext';
import { wordById, WORDS } from '../data/words';
import { aiStatus, type AiStatus } from '../teacher/ai';
import { canListen, canSpeak, hasNaturalVoice, hasRecordings } from '../teacher/voice';
import { googleId, signedIn, webOnly } from '../state/account';
import { LanguagePick } from './SignIn';
import type { Settings } from '../state/types';

export function Missions({ onClose, onTalk }: { onClose: () => void; onTalk: () => void }) {
  const p = useProfile();
  return <Modal title={tr('Today’s missions')} onClose={onClose}>
    <ul className="missions">{p.daily.missions.map((m) => <li key={m.id} className={m.claimed ? 'done' : ''}>
      <span className="tick">{m.claimed ? <Icon name="check" /> : <Icon name="flag" />}</span>
      <div><b>{missionLabel(m)}</b><Meter value={m.progress} max={m.goal} label={missionLabel(m)} /></div>
      <span className="prize">+{MISSION_STARS} <Icon name="star" /></span></li>)}</ul>
    <p className="muted">{p.daily.missions.every((m) => m.claimed) ? tr('All done! New missions arrive tomorrow.') : tr('New missions arrive every day.')}</p>
    <Button onClick={onTalk}>{tr('Ask {0} for today’s words', p.characterName)}</Button>
  </Modal>;
}

export function Treasures({ onBack }: { onBack: () => void }) {
  const p = useProfile();
  useGreeting(p.items.length ? tr('Look at everything we have found together!') : tr('Our shelves are empty for now. Every adventure brings something new!'), { emotion: 'excited', pose: 'point' });
  const lvl = levelFor(p.points);
  return <div className="screen island-screen plain-bg"><TopBar title={tr('My treasures')} onBack={onBack} />
    <div className="island-grid"><Companion />
      <main className="panel">
        <section className="level-card"><b>{tr('Level {0}: {1}', lvl.level, lvl.title)}</b><Meter value={lvl.into} max={lvl.size} label={tr('Level progress')} /><small>{tr('{0} points to level {1}', lvl.size - lvl.into, lvl.level + 1)}</small></section>
        <h2>{tr('Trophies')}{' '}<small>{tr('{0} of {1}', p.trophies.length, TROPHIES.length)}</small></h2>
        <ul className="shelf">{TROPHIES.map((t) => { const on = p.trophies.includes(t.id); return <li key={t.id} className={on ? 'on' : ''}><span className="art">{t.art}</span><b>{t.name}</b><small>{t.how}</small></li>; })}</ul>
        <h2>{tr('Collection')}{' '}<small>{tr('{0} of {1}', p.items.length, ITEMS.length)}</small></h2>
        <ul className="shelf small">{ITEMS.map((i) => { const on = p.items.includes(i.id); return <li key={i.id} className={on ? 'on' : ''}><span className="art">{on ? i.art : '❔'}</span><b>{on ? i.name : i.from === 'treasure' ? tr('Hidden at sea') : ISLANDS.find((x) => x.id === i.from)?.name}</b></li>; })}</ul>
      </main></div></div>;
}

export function Parents({ onClose }: { onClose: () => void }) {
  const p = useProfile();
  const { update, deleteProfile } = useStore();
  const [ai, setAi] = useState<AiStatus>('unknown');
  const [sure, setSure] = useState(false);
  useEffect(() => { void aiStatus().then(setAi); }, []);
  const set = (patch: Partial<Settings>) => update((x) => ({ ...x, settings: { ...x.settings, ...patch } }));
  const row = (k: keyof Settings, title: string, text: string, disabled = false) => (
    <label className={`toggle ${disabled ? 'off' : ''}`}><span><b>{title}</b><small>{text}</small></span><input type="checkbox" role="switch" checked={p.settings[k] && !disabled} disabled={disabled} onChange={(e) => set({ [k]: e.target.checked })} /></label>);
  const doneBy = ISLANDS.map((i) => ({ i, n: Object.keys(p.done).filter((k) => k.startsWith(`${i.id}:`)).length })).filter((x) => x.n);
  return <Modal title={tr('For grown-ups')} onClose={onClose} wide>
    <div className="parents">
      <section><h3>{tr('Progress of {0}', p.name)}</h3>
        <p>{tr('{0} stars, {1} of {2} words learned, {3} {4} in a row.', p.stars, p.learned.length, WORDS.length, p.streak, p.streak === 1 ? tr('day') : tr('days'))}</p>
        {doneBy.length > 0 && <p>{tr('Activities finished: {0}.', doneBy.map((x) => `${x.i.name} (${x.n})`).join(', '))}</p>}
        {p.learned.length > 0 && <p className="muted">{tr('Latest words: {0}', p.learned.slice(-8).map((w) => wordById(w)?.word[LANG]).join(', '))}</p>}</section>
      <section><h3>{tr('Language')}</h3><LanguagePick /></section>
      <section><h3>{tr('Sound and voice')}</h3>
        {row('sound', tr('Sound effects'), tr('Little sounds when tapping and winning.'))}
        {row('speech', tr('Teacher speaks aloud'), hasRecordings() ? tr('A natural voice, recorded in advance. Stories your child writes use the voice of this device.') : hasNaturalVoice() ? tr('A natural voice made on your own computer. Nothing is sent to the internet.') : `${tr('The natural voice is not running, so this device’s own voices are used. They can sound robotic.')} ${LANGS.map((l) => `${LANG_NAMES[l]}: ${canSpeak(l) ? '✓' : '✗'}`).join('  ')}`)}
        {row('subtitles', tr('Subtitles'), tr('Show what the teacher says.'))}
        {row('mic', tr('Microphone answers'), canListen ? tr('In Chrome and Edge, recordings are sent to the browser maker’s speech service to become text. Nothing is kept by My World.') : tr('This browser cannot do speech recognition here. It needs Chrome, Edge or Safari, on this computer or over https.'), !canListen)}</section>
      <section><h3>{tr('AI teacher')}</h3>
        {row('ai', tr('Free conversation with AI'), ai === 'ready' ? tr('Chat messages are sent to Anthropic’s Claude to create replies. The child’s first name is replaced before sending. AI can make mistakes, so please stay nearby.') : ai === 'no-key' ? tr('Not set up yet. The built-in teacher is used instead. The README explains how to add an API key.') : ai === 'offline' ? tr('The My World server is not running, so the built-in teacher is used instead.') : 'Checking…', ai !== 'ready' && !p.settings.ai)}</section>
      <section><h3>{tr('World')}</h3>{row('unlockAll', tr('Unlock everything'), tr('Open all islands and outfits without collecting stars.'))}</section>
      <section><h3>{tr('Data')}</h3><p className="muted">{signedIn && webOnly ? tr('Progress is saved in this browser, under this Google account. The Google email address and photo are not kept.') : signedIn ? tr('Progress is saved in this browser and on the My World server, under a scrambled number. The email address and photo of the Google account are not kept.') : googleId ? tr('Everything is saved only in this browser. Clearing the browser’s data erases it.') : `${tr('Everything is saved only in this browser. Clearing the browser’s data erases it.')} ${tr('Google sign-in is not set up yet: the README explains how.')}`}</p>
        {!sure ? <Button tone="plain" onClick={() => setSure(true)}>{tr('Delete the world of {0}', p.name)}</Button>
          : <div className="danger"><p>{tr('This erases the teacher, stars, drawings and stories of {0}. It cannot be undone.', p.name)}</p><div className="row"><Button tone="pink" onClick={() => deleteProfile(p.id)}>{tr('Delete forever')}</Button><Button tone="plain" onClick={() => setSure(false)}>{tr('Keep it')}</Button></div></div>}</section>
    </div>
  </Modal>;
}
