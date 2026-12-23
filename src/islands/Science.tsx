import { tr } from '../i18n';
import { useState } from 'react';
import { TOPICS, type Topic } from '../data/science';
import { SCENES } from './scienceScenes';
import { IslandShell } from './IslandShell';
import { Quiz } from '../games/Quiz';
import { useTeacher } from '../teacher/TeacherContext';
import { Button } from '../ui/ui';

export default function Science({ onBack }: { onBack: () => void }) {
  return <IslandShell id="science" onBack={onBack} activities={TOPICS.map((t) => ({ id: t.id, title: t.question, art: t.art, blurb: tr('Play, discover, then a quiz'), intro: t.play, view: (exit) => <Lesson topic={t} exit={exit} /> }))} />;
}
/** Play with the idea first, then hear it explained, then try the questions. */
function Lesson({ topic, exit }: { topic: Topic; exit: () => void }) {
  const [step, setStep] = useState(-1);
  const { say, hush } = useTeacher();
  const Scene = SCENES[topic.id];
  const go = (n: number) => { setStep(n); if (n >= topic.steps.length) { hush(); return; } say(n < 0 ? topic.play : topic.steps[n], { pose: 'point' }); };
  if (step >= topic.steps.length) return <Quiz id={`science:${topic.id}`} make={() => topic.quiz} exit={exit} />;
  return <div className="lesson">
    <div className="scene"><Scene step={step} /></div>
    <p className="lesson-text">{step < 0 ? topic.play : topic.steps[step]}</p>
    <div className="row">{step >= 0 && <Button tone="plain" onClick={() => go(step - 1)}>{tr('Back')}</Button>}<Button onClick={() => go(step + 1)}>{step < 0 ? tr('Tell me why') : step + 1 < topic.steps.length ? tr('Next') : tr('Quiz time!')}</Button></div>
  </div>;
}
