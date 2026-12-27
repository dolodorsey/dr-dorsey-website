'use client';

import { useEffect, useState } from 'react';
import styles from './home.module.css';
import { BOOK_URL } from '@/lib/enterprise';
import MotionCover from '@/components/MotionCover';
import { motion, ENTITY_MOTION } from '@/lib/motion';

/** Founder landing film. Explicit hero assignment, not a name lookup. */
const founderHero = ENTITY_MOTION['dr-dorsey'].hero;
export default function HomePage() {
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    document.body.style.overflow = menu ? 'hidden' : '';
    const close = (event: KeyboardEvent) => event.key === 'Escape' && setMenu(false);
    window.addEventListener('keydown', close);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', close);
    };
  }, [menu]);

  return (
    <main className={styles.page}>
      <nav className={styles.nav}>
        <a className={styles.navBrand} href="#top" aria-label="Dr. Dorsey home">
          <img src="/dorsey/logo.png" alt="Dr. Dorsey" />
        </a>
        <div className={styles.navLinks}>
          <a href="#architect">About</a>
          <a href="#book">Book</a>
          <a href="https://thekollectivehospitality.com/">The Kollective ↗</a>
        </div>
        <a className={styles.navCta} href="/forms/speaking">Book Dr. Dorsey ↗</a>
        <button
          className={styles.menuButton}
          onClick={() => setMenu((open) => !open)}
          aria-label={menu ? 'Close menu' : 'Open menu'}
          aria-expanded={menu}
          type="button"
        >
          <span />
          <span />
        </button>
      </nav>

      <div className={`${styles.mobileMenu} ${menu ? styles.open : ''}`}>
        <p>Dr. Dorsey / Direct access</p>
        <a href="#architect" onClick={() => setMenu(false)}>About <span>01</span></a>
        <a href="#book" onClick={() => setMenu(false)}>Hakuna Matata <span>02</span></a>
        <a href="/consult" onClick={() => setMenu(false)}>Consulting <span>03</span></a>
        <a href="/forms/speaking" onClick={() => setMenu(false)}>Speaking <span>04</span></a>
        <a href="https://thekollectivehospitality.com/" onClick={() => setMenu(false)}>The Kollective <span>05</span></a>
      </div>

      <section className={styles.hero} id="top">
        <video
          className={styles.heroFilm}
          autoPlay
          muted
          loop
          playsInline
          poster={founderHero.poster}
        >
          <source src={founderHero.src} type="video/mp4" />
        </video>
        <div className={styles.heroFilmShade} />
      </section>
      <section className={`${styles.architect} k-surface k-emblem k-emblem-left`} id="architect">
        <div className={styles.architectCopy}>
          <p className={styles.kicker}>Founder & CEO · The Kollective Hospitality Group</p>
          <h1 style={{fontSize:'clamp(36px, 6vw, 94px)', lineHeight:1}}>Dr. DoLo Dorsey</h1>
          <div className={styles.architectBody}>
            <p>Dr. Dorsey got his start in Atlanta nightlife. His work has taken him from running restaurants and clubs to producing live experiences like the Parking Lot Concerts.</p>
            <p>Today he leads The Kollective and works with founders on opening venues, building teams and bringing people through the door.</p>
          </div>
          <div className={styles.architectActions}>
            <a href="/consult">Private strategy ↗</a>
            <a href="/forms/speaking">Speaking & appearances ↗</a>
          </div>
        </div>
        <div className={styles.architectVisual}>
          <img src="/dorsey/architect.webp" alt="Dr. Dorsey — The Architect" />
          <span>Atlanta · Washington, D.C.</span>
        </div>
      </section>
      <section className={`${styles.book} k-surface k-emblem`} id="book">
        <div className={styles.bookCopy}>
          <p className={styles.kicker}>A book by Dr. Dorsey</p>
          <h2>
            HAKUNA
            <br />
            <em>MATATA.</em>
          </h2>
          <p>
            A direct look at pressure, ambition, discipline, leadership,
            enjoying the present, and building something that lasts.
          </p>
          <div>
            <a href={BOOK_URL}>Buy the book ↗</a>
            <a href="/forms/bulk_orders">Bulk orders ↗</a>
            <a href="/forms/book_club">Book clubs ↗</a>
          </div>
        </div>
        <div className={styles.bookVisual}>
          <MotionCover animation={motion.hakunaMatata} alt="Hakuna Matata by Dr. Dorsey" />
        </div>
      </section>
      <footer className={styles.footer}>
        <img src="/dorsey/logo.png" alt="Dr. Dorsey" />
        <p>LIVE FOR TODAY. PLAN FOR TOMORROW. PARTY TONIGHT.</p>
        <div>
          <a href="https://thekollectivehospitality.com/">The Kollective</a>
          <a href="https://instagram.com/dolodorsey">Instagram</a>
        </div>
      </footer>
    </main>
  );
}