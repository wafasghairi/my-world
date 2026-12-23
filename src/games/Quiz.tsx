import { tr } from '../i18n';
import { useMemo, useState } from 'react';
import { shuffle, starsFor, type Question } from '../data/quiz';
import { useStore } from '../state/store';
import { useTeacher } from '../teacher/TeacherContext';
import type { MissionKind } from '../state/types';
import { Button, Confetti, Icon, Stars } from '../ui/ui';
import type { SpeechPart } from '../teacher/voice';

/** Ends every activity the same way: stars for trying, a cheer, and a way to go again. */
export function Finish({ stars, note, again, exit }: { stars: number; note?: string; again?: () => void; exit: () => void }) {
  return <div className="finish"><Confetti n={30} /><h2>{stars === 3 ? tr('Superstar!') : stars === 2 ? tr('Great work!') : tr('You did it!')}</h2><Stars n={stars} />{note && <p>{note}</p>}
    <div className="row">{again && <Button tone="sea" onClick={again}>{tr('Play again')}</Button>}<Button onClick={exit}>{tr('Done')}</Button></div></div>;
}
/** Record a result and let the teacher cheer. */
export function useFinish() {
  const { finish } = useStore();
  const { say } = useTeacher();
  return (id: string, stars: number, mission?: MissionKind) => {
    finish({ id, stars, mission });
    say(stars === 3 ? tr('Superstar! That was perfect!') : stars === 2 ? tr('Great work! You are getting really good at this.') : tr('You did it! Every try makes your brain stronger.'), { pose: 'celebrate', emotion: 'excited' });
  };
}

export interface QuizItem extends Question { parts?: SpeechPart[]; dir?: 'rtl' }
interface Props { id: string; make: () => QuizItem[]; exit: () => void; mission?: MissionKind; picture?: boolean }
/** Multiple choice. A wrong choice fades out and the child tries again, so every question ends in success. */
export function Quiz({ id, make, exit, mission, picture }: Props) {
  const [round, setRound] = useState(0);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const items = useMemo(() => make().map((q) => ({ ...q, opts: shuffle(q.a) })), [round]);
  const [i, setI] = useState(0);
  const [wrong, setWrong] = useState<string[]>([]);
  const [solved, setSolved] = useState(false);
  const [first, setFirst] = useState(0);
  const [over, setOver] = useState(false);
  const { react, pronounce } = useTeacher();
  const done = useFinish();
  const q = items[i];

  if (over) return <Finish stars={starsFor(first, items.length)} note={tr('{0} of {1} right on the first try.', first, items.length)} exit={exit}
    again={() => { setRound((r) => r + 1); setI(0); setFirst(0); setWrong([]); setSolved(false); setOver(false); }} />;
  const choose = (o: string) => {
    if (solved || wrong.includes(o)) return;
    if (o === q.a[0]) { setSolved(true); if (!wrong.length) setFirst((n) => n + 1); react(true, q.why); }
    else { setWrong((w) => [...w, o]); react(false, tr('Have another go!')); }
  };
  const next = () => {
    if (i + 1 < items.length) { setI(i + 1); setWrong([]); setSolved(false); }
    else { setOver(true); done(id, starsFor(first, items.length), mission); }
  };
  return (
    <div className="quiz">
      <div className="dots" aria-label={tr('Question {0} of {1}', i + 1, items.length)}>{items.map((_, k) => <i key={k} className={k < i ? 'past' : k === i ? 'now' : ''} />)}</div>
      {q.img && <img className="quiz-img" src={q.img} alt="" />}
      {q.art && <div className="quiz-art" aria-hidden>{q.art}</div>}
      <h2 className="quiz-q" dir="auto">{q.q}{(q.say || q.parts) && <button className="round-btn small" aria-label={tr('Listen')} onClick={() => pronounce(q.parts ?? [{ text: q.say! }])}><Icon name="sound" /></button>}</h2>
      <div className={`options ${picture ? 'pictures' : ''}`}>{q.opts.map((o) => (
        <button key={o} dir="auto" className={solved && o === q.a[0] ? 'right' : wrong.includes(o) ? 'gone' : ''} disabled={wrong.includes(o) || (solved && o !== q.a[0])} onClick={() => choose(o)}>{o}</button>))}</div>
      {solved && <div className="explain"><p>{q.why}</p><Button onClick={next}>{i + 1 < items.length ? tr('Next') : tr('Finish')}</Button></div>}
    </div>
  );
}
