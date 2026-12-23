import { useEffect, useRef, useState } from 'react';
import { LANG, LANG_NAMES, LANGS, setLang, tr } from '../i18n';
import { googleId, signIn } from '../state/account';
import { Button } from '../ui/ui';
import { Sea } from './Profiles';

export function LanguagePick() {
  return <div className="lang-pick home" role="group" aria-label={tr('Language')}>{LANGS.map((l) => <button key={l} type="button" lang={l} aria-pressed={LANG === l} onClick={() => { if (l !== LANG) setLang(l); }}>{LANG_NAMES[l]}</button>)}</div>;
}
interface Google { accounts: { id: { initialize(o: object): void; renderButton(el: HTMLElement, o: object): void } } }

/** The only part of the app that loads anything from Google, and only when sign-in is set up. */
export function SignIn() {
  const box = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'offline' | 'no'>('loading');
  const [turn, setTurn] = useState(0);
  useEffect(() => {
    setState('loading');
    const s = document.createElement('script');
    s.src = `https://accounts.google.com/gsi/client?hl=${LANG}`; s.async = true;
    s.onload = () => {
      const g = (window as unknown as { google?: Google }).google;
      if (!g || !box.current) return setState('offline');
      g.accounts.id.initialize({ client_id: googleId, callback: async (r: { credential: string }) => {
        const ok = await signIn(r.credential).catch(() => false);
        if (ok) location.reload(); else setState('no');
      } });
      g.accounts.id.renderButton(box.current, { theme: 'filled_blue', size: 'large', shape: 'pill', text: 'signin_with', width: 280, locale: LANG });
      setState('ready');
    };
    s.onerror = () => setState('offline');
    document.head.append(s);
    return () => s.remove();
  }, [turn]);
  return <div className="screen welcome"><Sea /><div className="welcome-in">
    <h1 className="logo"><span lang="ar" dir="rtl">عالمي</span>My World</h1>
    <LanguagePick />
    <p className="lead">{tr('Sign in to open your world')}</p>
    <div ref={box} className="google-box" />
    {state === 'loading' && <p>{tr('One moment…')}</p>}
    {state === 'no' && <p className="note" role="alert">{tr('Google could not confirm this account. Please try again.')}</p>}
    {state === 'offline' && <><p className="note" role="alert">{tr('Signing in needs the internet.')}</p><Button onClick={() => setTurn(turn + 1)}>{tr('Try again')}</Button></>}
    <p className="world-preview">{tr('A grown-up can help you sign in.')}</p>
  </div></div>;
}
