import { LANG, tr } from '../i18n';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Character } from '../character/Character';
import { useProfile, useStore } from '../state/store';
import { useTeacher } from './TeacherContext';
import { opening, respond, isPrivate } from './brain';
import { askAi } from './ai';
import { canListen, listen, stopListening } from './voice';
import type { ChatMessage, Pose } from '../state/types';
import { Button, Icon, TopBar } from '../ui/ui';
import { GrownUpGate } from '../ui/GrownUpGate';
import { wordById } from '../data/words';

const POSE: Record<string, Pose> = { excited: 'celebrate', surprised: 'jump', thinking: 'think', happy: 'wave' };

/** Real conversation with the teacher: typed or spoken, remembered between visits. */
export function TalkScreen({ onBack }: { onBack: () => void }) {
  const p = useProfile();
  const { update, learnWord, mission } = useStore();
  const t = useTeacher();
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [hearing, setHearing] = useState(false);
  const [note, setNote] = useState('');
  const [askMic, setAskMic] = useState(false);
  const log = useRef<HTMLDivElement>(null);
  const alive = useRef(true);
  const latest = useRef(p);
  latest.current = p;

  const add = (...m: ChatMessage[]) => update((x) => ({ ...x, chat: [...x.chat, ...m].slice(-60) }));

  useEffect(() => {
    alive.current = true;
    const timer = setTimeout(() => {
      const o = opening(latest.current);
      update((x) => ({ ...x, lesson: o.lesson, chat: x.chat.at(-1)?.text === o.say ? x.chat : [...x.chat, { from: 'teacher' as const, text: o.say, emotion: o.emotion }].slice(-60) }));
      t.say(o.say, { emotion: o.emotion, pose: o.pose });
    }, 200);
    return () => { alive.current = false; clearTimeout(timer); stopListening(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { log.current?.scrollTo({ top: log.current.scrollHeight }); }, [p.chat.length, busy]);

  async function send(raw: string) {
    const msg = raw.trim().slice(0, 300);
    if (!msg || busy) return;
    const before = latest.current; // history without the new message
    setText(''); setNote('');
    const secret = isPrivate(msg); // never saved, never sent
    add({ from: 'child', text: secret ? '🔒 …' : msg });
    mission('talk');
    if (before.settings.ai && !secret) {
      setBusy(true); t.hush();
      try {
        const r = await askAi(before, msg);
        if (!alive.current) return;
        add({ from: 'teacher', text: r.say, emotion: r.emotion });
        t.say(r.say, { emotion: r.emotion, pose: POSE[r.emotion] ?? 'idle' });
        if (r.learned && before.daily.wordIds.includes(r.learned)) learnWord(r.learned);
        return;
      } catch (err) {
        console.warn('AI teacher unavailable, using the built-in teacher', err);
        if (!alive.current) return;
        setNote(tr('The AI helper is not answering, so your teacher is using the built-in lessons.'));
      } finally { if (alive.current) setBusy(false); }
    }
    const r = respond(before, msg);
    update((x) => ({ ...x, lesson: r.lesson, chat: [...x.chat, { from: 'teacher' as const, text: r.say, emotion: r.emotion }].slice(-60) }));
    if (r.learned) learnWord(r.learned);
    t.say(r.say, { emotion: r.emotion, pose: r.pose });
  }

  async function mic() {
    if (hearing) { stopListening(); return; }
    if (!canListen) { setNote(tr('This browser cannot listen here. You can type your answer instead!')); return; }
    if (!p.settings.mic) { setAskMic(true); return; }
    t.hush(); setHearing(true); setNote('');
    const r = await listen();
    if (!alive.current) return;
    setHearing(false);
    if (r.ok) void send(r.text); else setNote(r.message);
  }

  const word = p.lesson.step !== 'done' ? wordById(p.daily.wordIds[p.lesson.wordIndex]) : undefined;
  const submit = (e: FormEvent) => { e.preventDefault(); void send(text); };
  return (
    <div className="screen talk">
      <TopBar title={tr('Talk with {0}', p.characterName)} onBack={onBack} />
      <div className="talk-grid">
        <div className="talk-stage">
          {word && !p.settings.ai && <div className="word-chip"><span aria-hidden>{word.art}</span> {word.word[LANG]} <small>{tr('word {0} of {1}', p.lesson.wordIndex + 1, p.daily.wordIds.length)}</small></div>}
          <div className="talk-char"><Character look={p.look!} emotion={busy ? 'thinking' : hearing ? 'surprised' : t.emotion} pose={busy ? 'think' : t.pose} talking={t.talking} title={p.characterName} /></div>
        </div>
        <div className="talk-panel">
          <div className="talk-log" ref={log} role="log" aria-live="polite">
            {p.chat.map((m, i) => <p key={i} dir="auto" className={`msg ${m.from}`}>{m.text}</p>)}
            {busy && <p className="msg teacher">{tr('Hmm, let me think…')}</p>}
          </div>
          {note && <p className="note" role="status">{note}</p>}
          <div className="quick">
            {[tr('Tell me a joke'), tr('Why is the sky blue?'), tr('Tell me about octopus'), ...(word && !p.settings.ai ? [tr('Next word')] : [])].map((q) => <button key={q} onClick={() => void send(q)} disabled={busy}>{q}</button>)}
          </div>
          <form className="talk-form" onSubmit={submit}>
            <button type="button" className="round-btn" onClick={t.replay} aria-label={tr('Hear it again')}><Icon name="sound" /></button>
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder={hearing ? tr('I am listening…') : tr('Write your answer')} aria-label={tr('Your answer')} maxLength={300} autoComplete="off" dir="auto" />
            <button type="button" className={`round-btn mic ${hearing ? 'on' : ''}`} onClick={() => void mic()} aria-label={hearing ? tr('Stop listening') : tr('Answer with your voice')}><Icon name="mic" /></button>
            <Button type="submit" disabled={!text.trim() || busy}>{tr('Send')}</Button>
          </form>
        </div>
      </div>
      {askMic && <GrownUpGate title={tr('Turn on the microphone?')} onClose={() => setAskMic(false)}
        note={tr('The browser turns speech into text. In Chrome and Edge the recording is sent to the browser maker’s speech service to do this. My World does not keep any recording.')}
        onPass={() => { setAskMic(false); update((x) => ({ ...x, settings: { ...x.settings, mic: true } })); setNote(tr('The microphone is on. Tap it and speak!')); }} />}
    </div>
  );
}
