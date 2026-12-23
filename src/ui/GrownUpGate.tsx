import { tr } from '../i18n';
import { useState } from 'react';
import { Button, Modal } from './ui';

/** Keeps settings that need an adult's decision out of a child's reach. */
export function GrownUpGate({ title, note, onPass, onClose }: { title: string; note?: string; onPass: () => void; onClose: () => void }) {
  const fresh = () => ({ a: 12 + Math.floor(Math.random() * 8), b: 6 + Math.floor(Math.random() * 4) });
  const [q, setQ] = useState(fresh);
  const [v, setV] = useState('');
  const [msg, setMsg] = useState('');
  return (
    <Modal title={title} onClose={onClose}>
      <form className="gate" onSubmit={(e) => {
        e.preventDefault();
        if (Number(v) === q.a * q.b) onPass(); else { setMsg(tr('That is not it. Here is a new one.')); setQ(fresh()); setV(''); }
      }}>
        {note && <p>{note}</p>}
        <p>{tr('This part is for a grown-up. To continue, answer:')}</p>
        <label className="gate-q"><b>{q.a} × {q.b} =</b><input autoFocus inputMode="numeric" value={v} onChange={(e) => setV(e.target.value.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/\D/g, ''))} aria-label={tr('{0} times {1}', q.a, q.b)} /></label>
        {msg && <p className="note">{msg}</p>}
        <Button type="submit" disabled={!v}>{tr('Continue')}</Button>
      </form>
    </Modal>
  );
}
