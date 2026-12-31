'use client';

import { useEffect, useState } from 'react';
import styles from './AppDownloadPrompt.module.css';

type InstallPrompt = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
};

const DOOR = 'https://dzlmtvodpyhetvektfuo.supabase.co/storage/v1/object/public/brand-graphics/app/backgrounds/app-background-09.jpg';

export default function AppDownloadPrompt() {
  const [open, setOpen] = useState(false);
  const [prompt, setPrompt] = useState<InstallPrompt | null>(null);
  const [apple, setApple] = useState(false);
  const [hidden, setHidden] = useState(true);

  useEffect(() => {
    if (window.location.pathname.startsWith('/app')) return;
    // Never cover the consultation request form with the app popup.
    if (/^\/(kollective\/)?consult(\/|$)/.test(window.location.pathname)) return;
    setHidden(false);
    setApple(/iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));
    const onPrompt = (event: Event) => { event.preventDefault(); setPrompt(event as InstallPrompt); };
    window.addEventListener('beforeinstallprompt', onPrompt);
    // The sheet opens only when a visitor taps the button. It never covers a page on its own.
    return () => window.removeEventListener('beforeinstallprompt', onPrompt);
  }, []);

  async function install() {
    if (prompt) {
      await prompt.prompt();
      await prompt.userChoice;
      setPrompt(null);
      setOpen(false);
      return;
    }
    window.location.href = '/app?install=1';
  }

  function close() {
    setOpen(false);
  }

  if (hidden) return null;

  return (
    <>
      <button className={styles.floating} onClick={() => setOpen(true)} type="button">Get the app</button>
      {open ? (
        <div className={styles.overlay} role="dialog" aria-modal="true" aria-labelledby="download-app-title" onMouseDown={(event) => event.target === event.currentTarget && close()}>
          <section className={styles.sheet}>
            <button className={styles.close} type="button" onClick={close} aria-label="Close">×</button>
            <div className={styles.visual} style={{ backgroundImage: `url("${DOOR}")` }}><span>Your access starts here</span></div>
            <div className={styles.copy}>
              <p>The Kollective app</p>
              <h2 id="download-app-title">One icon. Direct access.</h2>
              <span>RSVP, reserve, join, shop, and reach the right Kollective team without searching through multiple sites.</span>
              <button type="button" onClick={install}>{prompt ? 'Install now' : apple ? 'See iPhone steps' : 'Get the app'}</button>
              <small>{apple ? 'On iPhone: Safari → Share → Add to Home Screen.' : 'The browser will open its secure installation prompt when supported.'}</small>
            </div>
          </section>
        </div>
      ) : null}
    </>
  );
}
