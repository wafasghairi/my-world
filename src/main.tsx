import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/baloo-bhaijaan-2';
import './styles.css';
import './islands.css';
import { loadLanguage } from './i18n';

/** Language first: the lessons are translated once, while the rest of the app loads. */
async function start() {
  await loadLanguage().catch((e) => console.error('Language could not load, using English', e));
  const { startAccount } = await import('./state/account');
  const next = await startAccount();
  const root = createRoot(document.getElementById('root')!);
  if (next === 'sign-in') { const { SignIn } = await import('./world/SignIn'); root.render(<StrictMode><SignIn /></StrictMode>); }
  else { const { App } = await import('./App'); root.render(<StrictMode><App /></StrictMode>); }
}
void start();
