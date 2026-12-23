import { LANG, tr } from '../i18n';
import { useEffect, useMemo, useState } from 'react';
import { LANG_NAMES, plainExample, wordById, WORDS, type Word } from '../data/words';
import { sample, shuffle, starsFor } from '../data/quiz';
import type { Lang } from '../state/types';
import { useProfile, useStore } from '../state/store';
import { useTeacher } from '../teacher/TeacherContext';
import { canSpeak } from '../teacher/voice';
import { Button, Icon } from '../ui/ui';
import { IslandShell } from './IslandShell';
import { Finish, Quiz, useFinish, type QuizItem } from '../games/Quiz';
import { play } from '../audio/sfx';

/** The child's own language first. */
const LANGS = (['en', 'fr', 'ar'] as Lang[]).sort((a, b) => Number(b === LANG) - Number(a === LANG));

export default function Vocabulary({ onBack }: { onBack: () => void }) {
  const p = useProfile();
  const [lang, setLang] = useState<Lang>(LANG);
  const today = useMemo(() => p.daily.wordIds.map(wordById).filter((w): w is Word => !!w), [p.daily.wordIds]);
  /** Games use today's words plus a few older ones for review. */
  const deck = () => { const old = WORDS.filter((w) => p.learned.includes(w.id) && !today.includes(w)); return shuffle([...today, ...sample(old, 3)]); };
  const others = (w: Word, n = 2) => sample(WORDS.filter((x) => x !== w), n);
  const noVoice = !canSpeak(lang);
  const name = { en: tr('English'), fr: tr('French'), ar: tr('Arabic') }[lang];
  const left = today.filter((w) => !p.learned.includes(w.id)).length;

  const q = {
    picture: () => deck().slice(0, 6).map((w): QuizItem => ({ q: tr('Which word goes with this picture?'), art: w.art, a: [w.word[lang], ...others(w).map((x) => x.word[lang])], why: `${w.word[LANG]}: ${w.meaning[LANG]}.` })),
    meaning: () => deck().slice(0, 6).map((w): QuizItem => ({ q: w.word[lang], parts: [{ text: w.word[lang], lang }], a: [w.meaning[lang], ...others(w).map((x) => x.meaning[lang])], why: tr('“{0}” means {1}.', w.word[LANG], w.meaning[LANG]) })),
    sentence: () => deck().slice(0, 6).map((w): QuizItem => { const word = w.example[lang].match(/\{([^}]+)\}/)![1]; return { q: w.example[lang].replace(/\{[^}]+\}/, '_____'), a: [word, ...others(w).map((x) => x.example[lang].match(/\{([^}]+)\}/)![1])], why: tr('The full sentence is: {0}', plainExample(w.example[lang])) }; }),
    listen: () => deck().slice(0, 6).map((w): QuizItem => ({ q: tr('Tap the speaker. Which picture matches the word?'), parts: [{ text: w.word[lang], lang }], a: [w.art, ...others(w).map((x) => x.art)], why: tr('That was “{0}”: {1}.', w.word[lang], w.meaning[LANG]) })),
  };
  return (
    <IslandShell id="vocabulary" onBack={onBack} activities={[
      { id: 'today', title: tr('Today’s words'), art: '🌟', blurb: left ? tr('{0} new words to discover', left) : tr('All learned! Look again'), intro: tr('Here are today’s words. Listen, look, and then answer my little question.'), view: (exit) => <WordCards words={today} exit={exit} /> },
      { id: `picture-${lang}`, title: tr('Picture match'), art: '🖼️', blurb: tr('Choose the {0} word', name), view: (exit) => <Quiz id={`vocabulary:picture-${lang}`} make={q.picture} exit={exit} /> },
      { id: `meaning-${lang}`, title: tr('Guess the meaning'), art: '🤔', blurb: tr('What does the {0} word mean?', name), view: (exit) => <Quiz id={`vocabulary:meaning-${lang}`} make={q.meaning} exit={exit} /> },
      { id: `sentence-${lang}`, title: tr('Finish the sentence'), art: '🧩', blurb: tr('One word is missing'), view: (exit) => <Quiz id={`vocabulary:sentence-${lang}`} make={q.sentence} exit={exit} /> },
      ...(noVoice ? [] : [{ id: `listen-${lang}`, title: tr('Listen and choose'), art: '👂', blurb: tr('Open your ears'), view: (exit: () => void) => <Quiz id={`vocabulary:listen-${lang}`} make={q.listen} exit={exit} picture /> }]),
      { id: `bubbles-${lang}`, title: tr('Word bubbles'), art: '🫧', blurb: tr('Pop the right word'), view: (exit) => <Bubbles lang={lang} deck={deck} exit={exit} /> },
      { id: 'book', title: tr('My word book'), art: '📖', blurb: tr('{0} words so far', p.learned.length), intro: tr('My word book'), view: () => <WordBook /> },
    ]}>
      <div className="lang-pick" role="group" aria-label={tr('Language for the games')}><span>{tr('Play in')}</span>{LANGS.map((l) => <button key={l} lang={l} aria-pressed={lang === l} onClick={() => { play('tap'); setLang(l); }}>{LANG_NAMES[l]}</button>)}</div>
      {noVoice && <p className="note">{tr('This device has no {0} voice, so listening games are hidden. A grown-up can add one in the device’s language settings.', name)}</p>}
    </IslandShell>
  );
}

function WordCards({ words, exit }: { words: Word[]; exit: () => void }) {
  const p = useProfile();
  const { learnWord } = useStore();
  const { say, pronounce, react } = useTeacher();
  const done = useFinish();
  const [i, setI] = useState(() => Math.max(0, words.findIndex((w) => !p.learned.includes(w.id))));
  const [asking, setAsking] = useState(false);
  const [solved, setSolved] = useState(false);
  const [wrong, setWrong] = useState<string[]>([]);
  const [slips, setSlips] = useState(0);
  const [over, setOver] = useState(false);
  const w = words[i];
  const options = useMemo(() => shuffle([w.meaning[LANG], ...sample(WORDS.filter((x) => x.id !== w.id), 2).map((x) => x.meaning[LANG])]), [w]);
  useEffect(() => { say(tr('{0}! It means {1}. {2}', w.word[LANG], w.meaning[LANG], plainExample(w.example[LANG])), { pose: 'point', emotion: 'excited' }); }, [w, say]);
  if (over) return <Finish stars={starsFor(words.length - slips, words.length)} note={tr('Five words are now in your word book.')} exit={exit} />;
  const answer = (o: string) => {
    if (o === w.meaning[LANG]) { setSolved(true); learnWord(w.id); react(true, tr('Now “{0}” is in your word book!', w.word[LANG])); }
    else { if (!wrong.length) setSlips((s) => s + 1); setWrong((x) => [...x, o]); react(false, tr('Remember the sentence: {0}', plainExample(w.example[LANG]))); }
  };
  const next = () => {
    if (i + 1 < words.length) { setI(i + 1); setAsking(false); setSolved(false); setWrong([]); }
    else { setOver(true); done('vocabulary:today', starsFor(words.length - slips, words.length)); }
  };
  return <div className="word-card">
    <div className="dots">{words.map((x, k) => <i key={x.id} className={k < i ? 'past' : k === i ? 'now' : ''} />)}</div>
    {!asking ? <>
      <div className="word-art" aria-hidden>{w.art}</div>
      {LANGS.map((l) => <div key={l} className={`word-row ${l}`} dir={l === 'ar' ? 'rtl' : 'ltr'} lang={l}>
        <button className="round-btn small" disabled={!canSpeak(l)} aria-label={tr('Listen in {0}', { en: tr('English'), fr: tr('French'), ar: tr('Arabic') }[l])} title={canSpeak(l) ? undefined : tr('No voice for this language on this device')} onClick={() => pronounce([{ text: `${w.word[l]}. ${plainExample(w.example[l])}`, lang: l }])}><Icon name="sound" /></button>
        <div><b>{w.word[l]}</b><span>{w.meaning[l]}</span><q>{w.example[l].split(/[{}]/).map((s, k) => (k === 1 ? <mark key={k}>{s}</mark> : s))}</q></div></div>)}
      <Button big onClick={() => { setAsking(true); say(tr('What does “{0}” mean?', w.word[LANG]), { pose: 'think', emotion: 'thinking' }); }}>{tr('I am ready!')}</Button>
    </> : <>
      <div className="quiz-art" aria-hidden>{w.art}</div><h2 className="quiz-q">{tr('What does “{0}” mean?', w.word[LANG])}</h2>
      <div className="options">{options.map((o) => <button key={o} className={solved && o === w.meaning[LANG] ? 'right' : wrong.includes(o) ? 'gone' : ''} disabled={wrong.includes(o) || solved} onClick={() => answer(o)}>{o}</button>)}</div>
      {solved ? <Button onClick={next}>{i + 1 < words.length ? tr('Next word') : tr('Finish')}</Button> : <Button tone="plain" onClick={() => setAsking(false)}>{tr('Look at the word again')}</Button>}
    </>}
  </div>;
}

function Bubbles({ lang, deck, exit }: { lang: Lang; deck: () => Word[]; exit: () => void }) {
  const [words] = useState(() => deck().slice(0, 6));
  const [i, setI] = useState(0);
  const [slips, setSlips] = useState(0);
  const [popped, setPopped] = useState<string[]>([]);
  const [over, setOver] = useState(false);
  const { react, say } = useTeacher();
  const done = useFinish();
  const w = words[i];
  const bubbles = useMemo(() => shuffle([w, ...sample(WORDS.filter((x) => x !== w), 5)]), [w]);
  useEffect(() => { if (i > 0) say(tr('Find the word that means: {0}', w.meaning[LANG]), { pose: 'point' }); }, [i, w, say]);
  const stars = slips <= 1 ? 3 : slips <= 4 ? 2 : 1;
  if (over) return <Finish stars={stars} exit={exit} />;
  return <div className="bubbles-game"><h2 className="quiz-q" dir="auto">{w.art} {w.meaning[lang]}</h2><p className="muted">{tr('Pop the word that matches. {0} of {1}', i + 1, words.length)}</p>
    <div className="bubble-sea">{bubbles.map((b, k) => <button key={b.id} lang={lang} style={{ animationDelay: `${-k * 0.9}s` }} className={popped.includes(b.id) ? 'popped' : ''} disabled={popped.includes(b.id) || popped.includes(w.id)} onClick={() => {
      play('pop');
      if (b === w) { react(true); if (i + 1 < words.length) { setTimeout(() => { setPopped([]); setI(i + 1); }, 900); } else { setOver(true); done(`vocabulary:bubbles-${lang}`, stars); } }
      else { setSlips((s) => s + 1); react(false, tr('That one means: {0}.', b.meaning[LANG])); }
      setPopped((x) => [...x, b.id]);
    }}>{b.word[lang]}</button>)}</div></div>;
}

function WordBook() {
  const p = useProfile();
  const { pronounce } = useTeacher();
  const words = p.learned.map(wordById).filter((w): w is Word => !!w);
  if (!words.length) return <p className="empty">{tr('Your book is empty. Open “Today’s words” to collect your first five!')}</p>;
  return <ul className="word-book">{words.map((w) => <li key={w.id}><span className="art" aria-hidden>{w.art}</span>{LANGS.map((l) => <button key={l} lang={l} dir={l === 'ar' ? 'rtl' : 'ltr'} disabled={!canSpeak(l)} onClick={() => pronounce([{ text: w.word[l], lang: l }])}>{w.word[l]}</button>)}<small>{w.meaning[LANG]}</small></li>)}</ul>;
}
