import styles from './band.module.css';

/** Homepage band that sends visitors to the consultation request form (/consult). */
export default function ConsultBand({ theme = 'kollective' }: { theme?: 'dorsey' | 'kollective' }) {
  return (
    <section className={styles.band} data-theme={theme} id="consult" aria-label="Private strategy with Dr. Dorsey">
      <div>
        <p className={styles.kicker}>Private strategy</p>
        <h2>Work directly with <em>Dr. Dorsey.</em></h2>
        <p className={styles.copy}>Revenue, brand, operations, automation or expansion. Bring the one problem that matters most and leave with the next move.</p>
      </div>
      <div className={styles.side}>
        <ul>
          <li><b>Quick Strike</b><span>30 minutes</span></li>
          <li><b>Strategic Session</b><span>90 minutes</span></li>
          <li><b>Founder Day</b><span>Full day</span></li>
        </ul>
        <a className={styles.cta} href="/consult">Request a consultation</a>
      </div>
    </section>
  );
}
