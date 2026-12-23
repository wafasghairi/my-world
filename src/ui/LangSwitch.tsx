import { LANG, LANG_NAMES, LANGS, setLang, tr } from '../i18n';
import { current, keepPlace } from '../state/place';
import type { Lang } from '../state/types';

const SHORT: Record<Lang, string> = { ar: 'ع', fr: 'FR', en: 'EN' };
/** On every screen: the child picks a language and stays where they are. */
export function LangSwitch() {
  const pick = (l: Lang) => {
    if (l === LANG || (current().unsaved && !window.confirm(tr('Your work here is not saved yet. Change the language and start it again?')))) return;
    keepPlace(); setLang(l);
  };
  return <div className="lang-switch" dir="ltr" role="group" aria-label={tr('Language')}>{LANGS.map((l) => <button key={l} type="button" lang={l} aria-label={LANG_NAMES[l]} aria-pressed={LANG === l} onClick={() => pick(l)}><span className="long">{LANG_NAMES[l]}</span><span className="short">{SHORT[l]}</span></button>)}</div>;
}
