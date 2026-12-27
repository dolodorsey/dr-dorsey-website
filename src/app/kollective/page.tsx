'use client';

import styles from './kollective.module.css';
import upgradeStyles from './kollective-upgrade.module.css';
import heroStyles from './kollective-hero-premium.module.css';
import { SB } from '@/lib/enterprise';
const EMBLEM = `${SB}/dr_dorsey/00-brand-assets/logos/kollective-emblem-gold-white.png`;
const HERO_VIDEO = '/brand/kollective-hero.mp4';
const HERO_POSTER = '/brand/kollective-hero-poster.png';

const brands = [
  { title: 'S.O.S.', category: 'Roadside assistance', action: 'Explore Atlanta services', href: 'https://superherosonstandby.com/', color: '#ff6653' },
  { title: 'American Track & Field', category: 'Sports', action: 'Explore the league', href: 'https://americantnf.com/', color: '#6edba7' },
  { title: 'Good Times', category: 'Atlanta nightlife', action: 'Find a night out', href: 'https://www.thegoodtimesworldwide.com/', color: '#bd9eff' },
  { title: 'Sole Exchange', category: 'Community', action: 'Donate sneakers', href: 'https://sole-exchange-website.vercel.app/', color: '#86cfff' },
];
const partner = '/app/forms/partnership?company=The%20Kollective';
const hiring = '/app/forms/hiring';

export default function KollectivePage() {
  return (
    <main className={styles.page}>
      <nav className={styles.nav}>
        <a className={styles.navBrand} href="#top"><img src={EMBLEM} alt="The Kollective" /></a>
        <div className={styles.navLinks}>
          <a href="#brands">Brands</a>
          <a href={hiring}>Join the team</a>
          <a href="https://doctordorsey.com/">Our founder ↗</a>
        </div>
        <a className={styles.navCta} href={partner}>Partner with us</a>
      </nav>

      <section className={`${styles.hero} ${upgradeStyles.compactHero}`} id="top" aria-label="The Kollective visual introduction">
        <video className={upgradeStyles.heroVideo} autoPlay muted loop playsInline preload="metadata" poster={HERO_POSTER} aria-label="The Kollective global enterprise animation">
          <source src={HERO_VIDEO} type="video/mp4" />
        </video>
        <div className={heroStyles.heroShade} aria-hidden="true" />
        <div className={heroStyles.heroGhost} aria-hidden="true">KOLLECTIVE</div>
        <div className={heroStyles.heroIdentity}>
          <p>THE KOLLECTIVE HOSPITALITY GROUP</p>
          <h1>Independent brands.<br /><em>Atlanta roots.</em></h1>
          <div><a href="#brands" style={{color:'white'}}>Explore our brands ↓</a></div>
        </div>
      </section>
      <section id="brands" style={{scrollMarginTop:90}} className={`${upgradeStyles.currentBand} k-surface k-edge`} aria-label="Active Kollective culture">
        <header className={upgradeStyles.currentBandHead}>
          <div>
            <p>The Kollective</p>
            <h2>Our brands</h2>
          </div>
        </header>
        <div className={upgradeStyles.currentGrid}>
          {brands.map((item) => (
            <a className={upgradeStyles.currentCard} href={item.href} key={item.title}>
              <div className={upgradeStyles.currentCopy} style={{borderTop:'3px solid '+item.color,display:'flex',flexDirection:'column',minHeight:220,height:'100%'}}>
                <small style={{color:item.color,fontSize:11}}>{item.category}</small>
                <strong style={{margin:'22px 0'}}>{item.title}</strong>
                <span style={{marginTop:'auto',color:'white',fontSize:12}}>{item.action} ↗</span>
              </div>
            </a>
          ))}
        </div>
      </section>
      <section className={`${styles.access} ${upgradeStyles.compactAccess} k-surface k-surface-deep k-edge`} id="access">
        <div><h2>Work with us</h2></div>
        <div className={upgradeStyles.bookActions}>
          <a className={upgradeStyles.goldButton} href={partner}>Propose a partnership</a>
          <a className={upgradeStyles.lineButton} href={hiring}>Apply or volunteer</a>
        </div>
      </section>
      <footer className={styles.footer}>
        <img src={EMBLEM} alt="The Kollective" />
        <a href="https://doctordorsey.com/">Meet our founder, Dr. Dorsey ↗</a>
      </footer>
    </main>
  );
}