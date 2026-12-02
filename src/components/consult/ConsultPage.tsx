import ConsultationRequest from './ConsultationRequest';
import styles from './page.module.css';

const DORSEY_LOGO = '/dorsey/logo.png';
const KOLLECTIVE_EMBLEM = 'https://dzlmtvodpyhetvektfuo.supabase.co/storage/v1/object/public/brand-graphics/dr_dorsey/00-brand-assets/logos/kollective-emblem-gold-black.png';

const STEPS = [
  ['Request', 'Tell us about the business and the one problem that matters most.'],
  ['Review', 'The team reads every request and checks the fit.'],
  ['Schedule', 'You get the right session, times and next steps by email.'],
  ['Session', 'Strategic Sessions and Founder Days end with a written action map.'],
];

export default function ConsultPage({ theme }: { theme: 'dorsey' | 'kollective' }) {
  const k = theme === 'kollective';
  return (
    <main className={styles.page} data-theme={theme}>
      <nav className={styles.nav}>
        <a href="/" className={styles.brand}>
          {k ? <img src={KOLLECTIVE_EMBLEM} alt="The Kollective" className={styles.emblem} /> : <img src={DORSEY_LOGO} alt="Dr. Dorsey" className={styles.logo} />}
        </a>
        <div className={styles.navLinks}>
          <a href="#request">Request</a>
          {k ? <a href="https://doctordorsey.com">Dr. Dorsey</a> : <a href="https://thekollectivehospitality.com">The Kollective</a>}
        </div>
      </nav>

      <div className={styles.heroWrap}>
      <header className={styles.hero}>
        <p className={styles.kicker}>{k ? 'The Kollective · Private strategy with the founder' : 'Dr. Dorsey · Private strategy'}</p>
        <h1>
          Bring the <em>bottleneck.</em>
        </h1>
        <p className={styles.lead}>
          {k
            ? 'Work directly with Dr. Dorsey, founder of The Kollective Hospitality Group, on the move that matters most right now: revenue, brand, operations, automation or expansion.'
            : 'A private consultation with Dr. Dorsey on the move that matters most right now: revenue, brand, operations, automation or expansion.'}
        </p>
        <p className={styles.sub}>Built on the operating lessons behind Tulum, Sea Salt, Goodfellas, Hungry AF and Opium.</p>
        <a className={styles.cta} href="#request">Request a consultation</a>
      </header>
      <figure className={styles.visual} aria-hidden>
        <img src={k ? '/dorsey/kollective.png' : '/dorsey/profile.webp'} alt="" loading="eager" />
      </figure>
      </div>

      <section className={styles.steps} aria-label="How it works">
        {STEPS.map(([t, b], i) => (
          <div key={t}><span>{String(i + 1).padStart(2, '0')}</span><b>{t}</b><p>{b}</p></div>
        ))}
      </section>

      <section className={styles.formWrap} id="request" aria-label="Consultation request form">
        <div className={styles.formHead}>
          <p className={styles.kicker}>Consultation request</p>
          <h2>Tell us where you are.</h2>
          <p>Takes about five minutes. The more specific you are, the better the session.</p>
        </div>
        <ConsultationRequest theme={theme} />
      </section>

      <footer className={styles.footer}>
        <p>Dr. Dorsey shares business and operating experience. Not legal, tax or investment advice.</p>
        <div>
          <a href="https://doctordorsey.com">doctordorsey.com</a>
          <a href="https://thekollectivehospitality.com">thekollectivehospitality.com</a>
          <a href="/privacy">Privacy</a>
        </div>
      </footer>
    </main>
  );
}
