import { tr } from '../i18n';
import { useEffect } from 'react';
import { useStore } from '../state/store';
import { Character } from '../character/Character';
import { Button, Confetti, Icon, Modal } from './ui';
import { missionLabel } from '../state/rewards';
import { islandById } from '../state/islands';
import { play } from '../audio/sfx';

/** Shows what was just earned: a small toast for stars, a celebration for the big moments. */
export function RewardLayer() {
  const { gains, dismissGain, profile } = useStore();
  const g = gains[0];
  const big = !!g && (g.trophies.length > 0 || g.islands.length > 0 || g.levelUp !== null || g.missions.length > 0);
  useEffect(() => {
    if (!g) return;
    play(big ? 'unlock' : 'pop');
    if (big) return;
    const t = setTimeout(dismissGain, 2600);
    return () => clearTimeout(t);
  }, [g, big, dismissGain]);
  if (!g || !profile?.look) return null;
  if (!big) return (
    <div className="toast" role="status">
      {g.stars > 0 && <span className="toast-star"><Icon name="star" /> +{g.stars}</span>}
      {g.items.map((i) => <span key={i.id}><span aria-hidden>{i.art}</span> {i.name}</span>)}
    </div>
  );
  return (
    <Modal title={g.islands.length ? tr('A new island is open!') : g.levelUp ? tr('You reached level {0}!', g.levelUp) : g.trophies.length ? tr('You won a trophy!') : tr('Mission complete!')} onClose={dismissGain}>
      <Confetti />
      <div className="reward">
        <div className="reward-char"><Character look={profile.look} pose="celebrate" emotion="excited" title={profile.characterName} /></div>
        <ul>
          {g.stars > 0 && <li><span className="art star"><Icon name="star" /></span>{tr('{0} new {1}', g.stars, g.stars === 1 ? tr('star') : tr('stars'))}</li>}
          {g.missions.map((m) => <li key={m.id}><span className="art">🚩</span>{missionLabel(m)}</li>)}
          {g.islands.map((i) => <li key={i}><span className="art">🏝️</span>{islandById(i).name}</li>)}
          {g.trophies.map((t) => <li key={t.id}><span className="art">{t.art}</span>{t.name}</li>)}
          {g.items.map((i) => <li key={i.id}><span className="art">{i.art}</span>{i.name}</li>)}
        </ul>
        <Button big onClick={dismissGain}>{tr('Hooray!')}</Button>
      </div>
    </Modal>
  );
}
