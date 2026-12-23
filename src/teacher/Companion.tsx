import { tr } from '../i18n';
import { Character } from '../character/Character';
import { useProfile } from '../state/store';
import { useTeacher } from './TeacherContext';
import { Icon } from '../ui/ui';

/** The teacher standing beside the child on every island: character, subtitle and replay button. */
export function Companion() {
  const p = useProfile();
  const t = useTeacher();
  if (!p.look) return null;
  return (
    <aside className="companion" aria-label={tr('{0}, your teacher', p.characterName)}>
      {t.text && <div className="bubble" aria-live="polite">
        {p.settings.subtitles ? <p dir="auto">{t.text}</p> : <p className="muted">{tr('Subtitles are off. Tap replay to listen.')}</p>}
        <button className="replay" onClick={t.replay} aria-label={tr('Hear it again')}><Icon name="sound" /></button>
      </div>}
      <div className="companion-body">
        <Character look={p.look} emotion={t.emotion} pose={t.pose} talking={t.talking} title={p.characterName} />
      </div>
      <span className="name-tag">{p.characterName}</span>
    </aside>
  );
}
