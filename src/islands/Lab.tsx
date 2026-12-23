import { tr } from '../i18n';
import { useEffect, useState } from 'react';
import { EXPERIMENTS, type Experiment } from '../data/lab';
import { IslandShell } from './IslandShell';
import { Finish, useFinish } from '../games/Quiz';
import { useTeacher } from '../teacher/TeacherContext';
import { Button } from '../ui/ui';
import { play } from '../audio/sfx';

export default function Lab({ onBack }: { onBack: () => void }) {
  return <IslandShell id="lab" onBack={onBack} activities={EXPERIMENTS.map((x) => ({ id: x.id, title: x.name, art: x.art, blurb: x.time, intro: tr('{0}! First, find a grown-up. Real scientists always work as a team.', x.name), view: (exit) => <Run x={x} exit={exit} /> }))}>
    <p className="note adult">{tr('Always do experiments with a grown-up next to you.')}</p></IslandShell>;
}
/** Safety, materials, steps, prediction, then the explanation. The grown-up tick comes first. */
function Run({ x, exit }: { x: Experiment; exit: () => void }) {
  const [stage, setStage] = useState<'safe' | 'need' | 'guess' | 'steps' | 'saw' | 'why' | 'end'>('safe');
  const [adult, setAdult] = useState(false);
  const [got, setGot] = useState<number[]>([]);
  const [i, setI] = useState(0);
  const [guess, setGuess] = useState('');
  const { say } = useTeacher();
  const done = useFinish();
  useEffect(() => {
    if (stage === 'need') say(tr('Let us collect our tools. Tick each one when you have it.'), { pose: 'point' });
    if (stage === 'guess') say(tr('{0} Scientists always make a guess first. It is called a prediction!', x.guess.q), { pose: 'think', emotion: 'thinking' });
    if (stage === 'steps') say(x.steps[i].text, { pose: 'point' });
    if (stage === 'saw') say(tr('What really happened? Look carefully!'), { pose: 'think', emotion: 'surprised' });
    if (stage === 'why') say(x.why, { pose: 'point', emotion: 'excited' });
  }, [stage, i, x, say]);
  if (stage === 'end') return <Finish stars={3} note={tr('Wash your hands and tidy the table. A great scientist always does!')} exit={exit} />;
  return <div className="lab" style={{ ['--lab' as string]: x.color }}><div className="lab-art" key={stage + i} aria-hidden>{stage === 'steps' ? x.steps[i].art : x.art}</div>
    {stage === 'safe' && <><h2>{tr('Safety first')}</h2><p className="lesson-text">{x.safety}</p><label className="adult-check"><input type="checkbox" checked={adult} onChange={(e) => setAdult(e.target.checked)} />{' '}{tr('A grown-up is here with me')}</label><Button big disabled={!adult} onClick={() => setStage('need')}>{tr('Start')}</Button></>}
    {stage === 'need' && <><h2>{tr('What we need')}</h2><ul className="needs">{x.need.map(([a, n], k) => <li key={n}><button aria-pressed={got.includes(k)} onClick={() => { play('pop'); setGot(got.includes(k) ? got.filter((g) => g !== k) : [...got, k]); }}><span aria-hidden>{a}</span>{n}</button></li>)}</ul><Button disabled={got.length < x.need.length} onClick={() => setStage('guess')}>{tr('I have everything')}</Button></>}
    {stage === 'guess' && <><h2 className="quiz-q">{x.guess.q}</h2><div className="options">{x.guess.a.map((o) => <button key={o} onClick={() => { play('tap'); setGuess(o); setStage('steps'); }}>{o}</button>)}</div></>}
    {stage === 'steps' && <><h2>{tr('Step {0} of {1}', i + 1, x.steps.length)}</h2><p className="lesson-text">{x.steps[i].text}</p><div className="row">{i > 0 && <Button tone="plain" onClick={() => setI(i - 1)}>{tr('Back')}</Button>}<Button onClick={() => (i + 1 < x.steps.length ? setI(i + 1) : setStage('saw'))}>{i + 1 < x.steps.length ? tr('Done, next step') : tr('Done!')}</Button></div></>}
    {stage === 'saw' && <><h2 className="quiz-q">{tr('What did you see?')}</h2><p className="muted">{tr('Your prediction: {0}', guess)}</p><div className="options">{x.guess.a.map((o) => <button key={o} onClick={() => { play('tap'); setStage('why'); }}>{o}</button>)}<button onClick={() => { play('tap'); setStage('why'); }}>{tr('Something else')}</button></div></>}
    {stage === 'why' && <><h2>{tr('Why does it work?')}</h2><p className="lesson-text">{x.why}</p><p className="muted">{tr('You predicted “{0}”. {1}', guess, guess === x.guess.a[0] ? tr('That is what usually happens. Great thinking!') : tr('Usually the answer is “{0}”. Surprises are how scientists learn!', x.guess.a[0]))}</p><Button big onClick={() => { setStage('end'); done(`lab:${x.id}`, 3); }}>{tr('Finish')}</Button></>}
  </div>;
}
