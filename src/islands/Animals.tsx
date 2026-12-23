import { tr } from '../i18n';
import { useState } from 'react';
import { ANIMALS, GROUPS, HABITATS, type Animal, type Habitat } from '../data/animals';
import { sample, shuffle } from '../data/quiz';
import { IslandShell } from './IslandShell';
import { Finish, Quiz, useFinish, type QuizItem } from '../games/Quiz';
import { useTeacher } from '../teacher/TeacherContext';
import { Button, Icon } from '../ui/ui';
import { play } from '../audio/sfx';

const others = (a: Animal) => sample(ANIMALS.filter((x) => x.id !== a.id && !(a.id.endsWith('bear') && x.id.endsWith('bear'))), 2);
const who = (): QuizItem[] => sample(ANIMALS, 6).map((a) => ({ q: a.clue, say: a.clue, a: [`${a.art} ${a.name}`, ...others(a).map((x) => `${x.art} ${x.name}`)], why: a.facts[0] }));
const LOUD = ['lion', 'elephant', 'dolphin', 'owl', 'bee', 'cricket', 'monkey', 'penguin', 'crab', 'parrot'];
const sounds = (): QuizItem[] => { const pool = ANIMALS.filter((a) => LOUD.includes(a.id)); return sample(pool, 5).map((a) => ({ q: tr('Who says “{0}”', a.sound), say: a.sound, a: [`${a.art} ${a.name}`, ...sample(pool.filter((x) => x.id !== a.id && !(a.id === 'penguin' && x.id === 'elephant')), 2).map((x) => `${x.art} ${x.name}`)], why: tr('It is the {0}! {1}', a.name.toLowerCase(), a.facts[1]) })); };
const FACTS = (): QuizItem[] => shuffle<QuizItem>([
  { q: tr('How many hearts does an octopus have?'), art: '🐙', a: [tr('Three'), tr('One'), tr('Ten')], why: tr('Three hearts, and its blood is blue!') },
  { q: tr('What do butterflies taste with?'), art: '🦋', a: [tr('Their feet'), tr('Their wings'), tr('Their eyes')], why: tr('They land on a leaf and taste it with their feet.') },
  { q: tr('What does a camel keep in its hump?'), art: '🐪', a: [tr('Fat'), tr('Water'), tr('Sand')], why: tr('The hump is a store of fat, which gives energy.') },
  { q: tr('Which animal is a mammal?'), a: [tr('Dolphin'), tr('Shark'), tr('Crab')], why: tr('Dolphins breathe air and feed milk to their babies.') },
  { q: tr('Why are flamingos pink?'), art: '🦩', a: [tr('Because of their food'), tr('Because they are shy'), tr('Because of the sun')], why: tr('Colours in the tiny creatures they eat turn them pink.') },
  { q: tr('What is the biggest animal ever?'), a: [tr('The blue whale'), tr('The elephant'), tr('The giraffe')], why: tr('It is even bigger than the dinosaurs were.') },
]).slice(0, 5);

export default function Animals({ onBack }: { onBack: () => void }) {
  return <IslandShell id="animals" onBack={onBack} activities={[
    ...GROUPS.map((g) => ({ id: `meet-${g.id}`, title: g.name, art: g.art, blurb: tr('Meet them and hear their secrets'), view: (exit: () => void) => <Meet list={ANIMALS.filter((a) => a.group === g.id)} id={`animals:meet-${g.id}`} exit={exit} /> })),
    { id: 'habitats', title: tr('Where do I live?'), art: '🏡', blurb: tr('Take each animal home'), view: (exit) => <Homes exit={exit} /> },
    { id: 'who', title: tr('Who am I?'), art: '🕵️', blurb: tr('Read the clue, find the animal'), view: (exit) => <Quiz id="animals:who" make={who} exit={exit} /> },
    { id: 'sounds', title: tr('Animal sounds'), art: '🔊', blurb: tr('Who is making that noise?'), view: (exit) => <Quiz id="animals:sounds" make={sounds} exit={exit} /> },
    { id: 'facts', title: tr('Surprising facts'), art: '🤯', blurb: tr('Can you believe it?'), view: (exit) => <Quiz id="animals:facts" make={FACTS} exit={exit} /> },
  ]} />;
}
function Meet({ list, id, exit }: { list: Animal[]; id: string; exit: () => void }) {
  const [cur, setCur] = useState<Animal | null>(null);
  const [fact, setFact] = useState(0);
  const [met, setMet] = useState<string[]>([]);
  const [over, setOver] = useState(false);
  const { say } = useTeacher();
  const done = useFinish();
  const meet = (a: Animal) => { play('pop'); setCur(a); setFact(0); setMet((m) => (m.includes(a.id) ? m : [...m, a.id])); say(tr('{0} This is the {1}. {2}', a.sound, a.name.toLowerCase(), a.facts[0]), { pose: 'point', emotion: 'surprised' }); };
  if (over) return <Finish stars={3} note={tr('You met them all!')} exit={exit} />;
  return <div className="meet">
    <div className="animal-row">{list.map((a) => <button key={a.id} aria-label={a.name} className={`${met.includes(a.id) ? 'met' : ''} ${cur?.id === a.id ? 'on' : ''}`} onClick={() => meet(a)}>{a.art}</button>)}</div>
    {cur ? <article className={`animal-card home-${cur.home}`}><div className="animal-big" key={cur.id} aria-hidden>{cur.art}</div><h2>{cur.name}</h2>
      <p className="muted">{tr('Lives in: {0}. Says: {1}', HABITATS.find((h) => h.id === cur.home)!.name, cur.sound)}</p><p className="lesson-text">{cur.facts[fact]}</p>
      <div className="row"><Button tone="sea" onClick={() => say(cur.sound, { emotion: 'cheeky', pose: 'jump' })}><Icon name="sound" />{' '}{tr('Sound')}</Button><Button tone="plain" onClick={() => { const n = (fact + 1) % cur.facts.length; setFact(n); say(cur.facts[n], { pose: 'point' }); }}>{tr('Another secret')}</Button></div></article>
      : <p className="empty">{tr('Tap an animal to say hello.')}</p>}
    {met.length === list.length ? <Button big onClick={() => { setOver(true); done(id, 3); }}>{tr('I met them all!')}</Button> : <p className="muted">{tr('You have met {0} of {1}.', met.length, list.length)}</p>}</div>;
}
function Homes({ exit }: { exit: () => void }) {
  const [list] = useState(() => shuffle(HABITATS.flatMap((h) => sample(ANIMALS.filter((a) => a.home === h.id), 1))).concat(sample(ANIMALS.filter((a) => a.home === 'ocean'), 1)));
  const [i, setI] = useState(0);
  const [slips, setSlips] = useState(0);
  const [over, setOver] = useState(false);
  const { react } = useTeacher();
  const done = useFinish();
  const a = list[i];
  const stars = slips <= 1 ? 3 : slips <= 4 ? 2 : 1;
  if (over) return <Finish stars={stars} exit={exit} />;
  const choose = (h: Habitat) => {
    const right = HABITATS.find((x) => x.id === a.home)!;
    if (h !== a.home) { setSlips((s) => s + 1); react(false, tr('Think about the {0}. {1}', a.name.toLowerCase(), a.clue)); return; }
    react(true, tr('The {0} lives here. {1}', a.name.toLowerCase(), right.about));
    if (i + 1 < list.length) setI(i + 1); else { setOver(true); done('animals:habitats', stars); }
  };
  return <div className="quiz"><div className="animal-big" key={a.id} aria-hidden>{a.art}</div><h2 className="quiz-q">{tr('Where does the {0} live?', a.name.toLowerCase())}</h2>
    <div className="habitats">{HABITATS.map((h) => <button key={h.id} className={`home-${h.id}`} onClick={() => choose(h.id)}><span aria-hidden>{h.art}</span>{h.name}</button>)}</div></div>;
}
