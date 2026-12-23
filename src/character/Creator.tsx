import { tr } from '../i18n';
import { useEffect, useState } from 'react';
import type { Look, Pose, Emotion } from '../state/types';
import { useProfile, useStore } from '../state/store';
import { DEFAULT_LOOK } from '../state/storage';
import { Character } from './Character';
import * as O from './options';
import { Button, Icon, TopBar } from '../ui/ui';
import { aloud, speak } from '../teacher/voice';
import { at as keepDraft, cameFrom } from '../state/place';
import { play } from '../audio/sfx';

type Tab = 'face' | 'eyes' | 'hair' | 'clothes' | 'shoes' | 'extras' | 'voice';
const TABS: { id: Tab; name: string; art: string }[] = [
  { id: 'face', name: tr('Face'), art: '🙂' }, { id: 'eyes', name: tr('Eyes'), art: '👀' }, { id: 'hair', name: tr('Hair'), art: '💇' }, { id: 'clothes', name: tr('Clothes'), art: '👕' },
  { id: 'shoes', name: tr('Shoes'), art: '👟' }, { id: 'extras', name: tr('Extras'), art: '🎒' }, { id: 'voice', name: tr('Mood and voice'), art: '🎤' }];

export function Creator({ onDone, onBack }: { onDone: () => void; onBack: () => void }) {
  const p = useProfile();
  const { update } = useStore();
  const [draft] = useState(() => cameFrom().draft as { look: Look; name: string } | undefined);
  const [look, setLook] = useState<Look>(draft?.look ?? p.look ?? DEFAULT_LOOK);
  const [name, setName] = useState(draft?.name ?? p.characterName);
  const [tab, setTab] = useState<Tab>('face');
  const [act, setAct] = useState<{ pose: Pose; emotion?: Emotion }>({ pose: 'wave' });
  const [naming, setNaming] = useState(false);
  const first = !p.look;
  useEffect(() => { keepDraft({ draft: { look, name } }); return () => keepDraft({ draft: undefined }); }, [look, name]);

  const set = (patch: Partial<Look>) => { play('pop'); setLook((l) => ({ ...l, ...patch })); setAct({ pose: 'idle' }); };
  /** Every choice is shown on the child's own character, not as a generic icon. */
  const picks = (label: string, key: keyof Look, list: O.Option[], bust = true) => (
    <fieldset className="picks"><legend>{label}</legend><div className="pick-row">
      {list.map((o) => {
        const locked = (o.needs ?? 0) > p.stars && !p.settings.unlockAll;
        return <button key={o.id} disabled={locked} className={look[key] === o.id ? 'on' : ''} aria-pressed={look[key] === o.id} aria-label={locked ? tr('{0}, needs {1} stars', o.name, o.needs) : o.name} onClick={() => set({ [key]: o.id })}>
          <span className={`thumb ${bust ? '' : 'full'}`}><Character look={{ ...look, [key]: o.id }} bust={bust} title="" /></span>
          <span>{locked ? <><Icon name="star" /> {o.needs}</> : o.name}</span>
        </button>;
      })}
    </div></fieldset>
  );
  const colors = (label: string, key: keyof Look, list: string[]) => (
    <fieldset className="picks"><legend>{label}</legend><div className="swatches">
      {list.map((c, i) => <button key={c} style={{ background: c }} className={look[key] === c ? 'on' : ''} aria-pressed={look[key] === c} aria-label={`${label} ${i + 1}`} onClick={() => set({ [key]: c })} />)}
    </div></fieldset>
  );
  const save = () => {
    if (!name.trim()) { setNaming(true); return; }
    update((x) => ({ ...x, look, characterName: name.trim().slice(0, 16) }));
    play('win');
    onDone();
  };

  return (
    <div className="screen creator">
      <TopBar title={first ? tr('Create your teacher') : tr('Change how {0} looks', p.characterName)} onBack={onBack}>
        <Button tone="plain" onClick={() => { setLook(O.randomLook(p.settings.unlockAll ? 999 : p.stars, look)); setAct({ pose: 'jump', emotion: 'surprised' }); }}><Icon name="dice" />{' '}{tr('Surprise me')}</Button>
      </TopBar>
      <div className="creator-grid">
        <section className="creator-stage" aria-label={tr('Preview')}>
          <div className="creator-char"><Character look={look} pose={act.pose} emotion={act.emotion} title={name || tr('Your teacher')} /></div>
          <div className="acts" aria-label={tr('Try a move')}>
            {([['wave', '👋', tr('Wave')], ['jump', '🦘', tr('Jump')], ['celebrate', '🎉', tr('Celebrate')], ['think', '🤔', tr('Think')], ['walk', '🚶', tr('Walk')]] as [Pose, string, string][]).map(([pose, art, label]) => (
              <button key={pose} aria-label={label} title={label} className={act.pose === pose ? 'on' : ''} onClick={() => { play('tap'); setAct({ pose, emotion: pose === 'think' ? 'thinking' : pose === 'celebrate' ? 'excited' : undefined }); }}>{art}</button>))}
          </div>
          <label className={`char-name ${naming && !name.trim() ? 'need' : ''}`}>
            <span>{naming && !name.trim() ? tr('Your teacher needs a name!') : tr('My teacher’s name is')}</span>
            <input value={name} maxLength={16} onChange={(e) => setName(e.target.value)} placeholder={tr('Choose a name')} autoComplete="off" dir="auto" />
          </label>
          <Button big tone="pink" onClick={save}>{first ? tr('Bring to life!') : tr('Save my teacher')}</Button>
        </section>
        <section className="creator-panel">
          <div className="tabs" role="tablist">{TABS.map((t) => <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => { play('tap'); setTab(t.id); }}><span aria-hidden>{t.art}</span>{t.name}</button>)}</div>
          <div className="creator-options" role="tabpanel">
            {tab === 'face' && <>{picks(tr('Face shape'), 'face', O.FACES)}{colors(tr('Skin tone'), 'skin', O.SKINS)}</>}
            {tab === 'eyes' && <>{picks(tr('Eye shape'), 'eyes', O.EYES)}{colors(tr('Eye colour'), 'eyeColor', O.EYE_COLORS)}{picks(tr('Eyebrows'), 'brows', O.BROWS)}</>}
            {tab === 'hair' && <>{colors(look.hair === 'hijab' ? tr('Hijab colour') : tr('Hair colour'), 'hairColor', O.HAIR_COLORS)}{picks(tr('Hairstyle'), 'hair', O.HAIRS)}</>}
            {tab === 'clothes' && <>{colors(tr('Colour'), 'outfitColor', O.CLOTH_COLORS)}{picks(tr('Outfit'), 'outfit', O.OUTFITS, false)}</>}
            {tab === 'shoes' && <>{colors(tr('Shoe colour'), 'shoeColor', O.CLOTH_COLORS)}{picks(tr('Shoes'), 'shoes', O.SHOES, false)}</>}
            {tab === 'extras' && <>{picks(tr('On the head'), 'headwear', O.HEADWEAR)}{picks(tr('Glasses'), 'eyewear', O.EYEWEAR)}{picks(tr('Something special'), 'extra', O.EXTRAS, false)}</>}
            {tab === 'voice' && <>
              <fieldset className="picks"><legend>{tr('Usual mood')}</legend><div className="pick-row">{O.EXPRESSIONS.map((e) => <button key={e.id} className={look.expression === e.id ? 'on' : ''} aria-pressed={look.expression === e.id} onClick={() => set({ expression: e.id })}><span className="thumb"><Character look={look} emotion={e.id} bust title="" /></span><span>{e.name}</span></button>)}</div></fieldset>
              <fieldset className="picks"><legend>{tr('Voice (tap to listen)')}</legend><div className="voice-row">{O.VOICES.map((v) => <button key={v.id} className={look.voice === v.id ? 'on' : ''} aria-pressed={look.voice === v.id} onClick={() => { set({ voice: v.id }); speak(aloud(tr('Hello {0}! This is my voice.', p.name), [p.name]), v.id, () => setAct({ pose: 'idle' })); setAct({ pose: 'wave' }); }}><Icon name="sound" /> {v.name}</button>)}</div></fieldset>
            </>}
          </div>
        </section>
      </div>
    </div>
  );
}
