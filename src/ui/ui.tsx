import { tr } from '../i18n';
import { LangSwitch } from './LangSwitch';
import { useEffect, useRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { play } from '../audio/sfx';

const PATHS: Record<string, ReactNode> = {
  back: <path d="M15 5l-7 7 7 7" />,
  sound: <><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" fill="currentColor" /><path d="M15.500 9a4 4 0 010 6M18 6.500a8 8 0 010 11" /></>,
  mic: <><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" /><path d="M5.500 11.500a6.500 6.500 0 0013 0M12 18v3" /></>,
  lock: <><rect x="5" y="10.500" width="14" height="10" rx="2.500" fill="currentColor" /><path d="M8 10V7.500a4 4 0 018 0V10" /></>,
  star: <path d="M12 2.500l2.900 6.200 6.800.9-5 4.700 1.300 6.700L12 17.700 6 21l1.300-6.700-5-4.700 6.800-.9z" fill="currentColor" strokeLinejoin="round" />,
  chat: <path d="M4 5h16v11H11l-5 4v-4H4z" fill="currentColor" strokeLinejoin="round" />,
  flag: <><path d="M6 21V4" /><path d="M6 4h12l-3 4 3 4H6z" fill="currentColor" strokeLinejoin="round" /></>,
  cup: <><path d="M7 4h10v5a5 5 0 01-10 0z" fill="currentColor" /><path d="M7 5H4c0 4 1 5 3.500 5.500M17 5h3c0 4-1 5-3.500 5.500M12 14v4M8 20h8" /></>,
  shirt: <path d="M8 4l-5 3 2 4 2-1v10h10V10l2 1 2-4-5-3c-1 2-7 2-8 0z" fill="currentColor" strokeLinejoin="round" />,
  parent: <><circle cx="9" cy="7" r="3.500" fill="currentColor" /><path d="M3 20c0-9 12-9 12 0z" fill="currentColor" /><circle cx="17.500" cy="11" r="2.500" fill="currentColor" /><path d="M17 20h4.500c0-4-2-5.500-4.500-5.500" /></>,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  check: <path d="M5 12.500l4.500 4.500L19 7" />,
  door: <><path d="M6 21V4h10v17" /><path d="M3 21h18M13 12.500v.1" /></>,
  dice: <><rect x="4" y="4" width="16" height="16" rx="4" /><path d="M8.500 8.500h.1M15.500 15.500h.1M12 12h.1M15.500 8.500h.1M8.500 15.500h.1" strokeWidth="3" /></>,
};
export function Icon({ name }: { name: string }) {
  return <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.400" strokeLinecap="round" aria-hidden>{PATHS[name]}</svg>;
}

interface BtnProps extends ButtonHTMLAttributes<HTMLButtonElement> { tone?: 'sun' | 'sea' | 'pink' | 'leaf' | 'plain'; big?: boolean }
export function Button({ tone = 'sun', big, className = '', onClick, type = 'button', ...rest }: BtnProps) {
  return <button type={type} className={`btn ${tone} ${big ? 'big' : ''} ${className}`} onClick={(e) => { play('tap'); onClick?.(e); }} {...rest} />;
}
export function TopBar({ title, onBack, children }: { title: string; onBack: () => void; children?: ReactNode }) {
  return <header className="topbar"><button className="round-btn" onClick={() => { play('tap'); onBack(); }} aria-label={tr('Go back')}><Icon name="back" /></button><h1>{title}</h1><div className="topbar-side">{children}</div><LangSwitch /></header>;
}
export function Stars({ n, of = 3 }: { n: number; of?: number }) {
  return <span className="stars" role="img" aria-label={tr('{0} of {1} stars', n, of)}>{Array.from({ length: of }, (_, i) => <span key={i} className={i < n ? 'on' : ''}><Icon name="star" /></span>)}</span>;
}
export function Meter({ value, max, label }: { value: number; max: number; label: string }) {
  return <div className="meter" role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemax={max}><i style={{ width: `${Math.min(100, (value / max) * 100)}%` }} /></div>;
}
export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current; if (d && !d.open) d.showModal(); return () => d?.close(); }, []);
  return (
    <dialog ref={ref} className={`modal ${wide ? 'wide' : ''}`} aria-label={title} onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => { if (e.target === ref.current) onClose(); }}>
      <div className="modal-in"><header><h2>{title}</h2><button className="round-btn small" onClick={onClose} aria-label={tr('Close')}><Icon name="close" /></button></header>{children}</div>
    </dialog>
  );
}
const CONFETTI = ['#FFC530', '#E8378C', '#1FA3B8', '#3DAA5C', '#7B4FC9', '#F2703D'];
export function Confetti({ n = 46 }: { n?: number }) {
  return <div className="confetti" aria-hidden>{Array.from({ length: n }, (_, i) => <i key={i} style={{ left: `${(i * 37) % 100}%`, background: CONFETTI[i % 6], animationDelay: `${(i % 12) * 0.08}s`, animationDuration: `${2 + (i % 5) * 0.35}s`, rotate: `${i * 47}deg` }} />)}</div>;
}
