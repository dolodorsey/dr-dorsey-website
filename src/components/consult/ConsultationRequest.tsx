'use client';

/**
 * Consultation request form for Dr. Dorsey.
 * Used on doctordorsey.com/consult and thekollectivehospitality.com/consult.
 * Saves through the site's own form route (/api/forms/submit) into the
 * gateway form_submissions table as form_type "consultation", brand dr_dorsey.
 * No prices are shown here until Dr. Dorsey approves them; the team replies
 * with the right session, times and next steps.
 */
import { useMemo, useState } from 'react';
import styles from './consult.module.css';

type Theme = 'dorsey' | 'kollective';

const SESSIONS = [
  { key: 'quick_strike', name: 'Quick Strike', length: '30 minutes', body: 'One sharp call. Bring one problem. Leave with one decision and one move to make this week.' },
  { key: 'strategic_session', name: 'Strategic Session', length: '90 minutes', body: 'A deep dive on operations, brand architecture or scaling, with prep before the call and an action map after it.' },
  { key: 'founder_day', name: 'Founder Day', length: 'Full day', body: 'We map your business, find the choke points and rebuild your 90-day execution plan, with follow-up calls at 30 and 60 days.' },
  { key: 'not_sure', name: 'Not sure yet', length: 'We will help you choose', body: 'Tell us where you are and we will recommend the right session.' },
];

const TOPICS = [
  'Starting or forming a business',
  'Revenue and business development',
  'Marketing and brand',
  'Automation and AI',
  'Expansion or restructuring',
  'Hospitality, nightlife and events',
  'Strategic partnerships',
  'Growing as an entrepreneur',
];

const REVENUE = ['Not started yet', 'Under $100K a year', '$100K to $500K a year', '$500K to $2M a year', 'Over $2M a year', 'Prefer not to say'];
const SOURCES = ['Instagram', 'A referral', 'An event', 'Hakuna Matata (the book)', 'Press or a podcast', 'Google', 'Other'];

type Data = Record<string, string | boolean | string[]>;

export default function ConsultationRequest({ theme = 'dorsey' }: { theme?: Theme }) {
  const [data, setData] = useState<Data>({ topics: [] });
  const [status, setStatus] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [error, setError] = useState('');
  const [ref, setRef] = useState('');
  const set = (k: string, v: string | boolean | string[]) => setData((d) => ({ ...d, [k]: v }));
  const topics = (data.topics as string[]) || [];
  const toggleTopic = (t: string) => set('topics', topics.includes(t) ? topics.filter((x) => x !== t) : [...topics, t]);
  const str = (k: string) => (typeof data[k] === 'string' ? (data[k] as string) : '');

  const missing = useMemo(() => {
    const need: [string, string][] = [
      ['full_name', 'your name'], ['email', 'your email'], ['phone', 'your phone'], ['business_name', 'your business name'],
      ['session', 'a session'], ['business_summary', 'what the business does'], ['bottleneck', 'the problem to solve'], ['win_90_days', 'what a win looks like'],
    ];
    const out = need.filter(([k]) => !str(k).trim()).map(([, label]) => label);
    if (!topics.length) out.push('at least one topic');
    if (data.acknowledged !== true) out.push('the acknowledgment');
    return out;
  }, [data]); // eslint-disable-line react-hooks/exhaustive-deps

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (str('company_website_hp')) { setStatus('done'); return; }
    if (missing.length) { setError(`Please add ${missing.join(', ')}.`); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(str('email').trim())) { setError('Please check your email address.'); return; }
    setStatus('sending');
    const session = SESSIONS.find((s) => s.key === str('session'));
    const params = new URLSearchParams(window.location.search);
    const utm: Record<string, string> = {};
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'ref'].forEach((k) => { const v = params.get(k); if (v) utm[k] = v.slice(0, 120); });
    try {
      const res = await fetch('/api/forms/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          form_type: 'consultation',
          full_name: str('full_name').trim(),
          email: str('email').trim(),
          phone: str('phone').trim(),
          source: theme === 'kollective' ? 'kollective-consult' : 'doctordorsey-consult',
          form_data: {
            business_name: str('business_name').trim(),
            website_or_social: str('website_or_social').trim(),
            session: session ? `${session.name} (${session.length})` : str('session'),
            session_key: str('session'),
            topics,
            business_summary: str('business_summary').trim(),
            revenue_range: str('revenue_range'),
            bottleneck: str('bottleneck').trim(),
            already_tried: str('already_tried').trim(),
            win_90_days: str('win_90_days').trim(),
            decision_makers: str('decision_makers').trim(),
            atlanta_hospitality_conflict: str('conflict'),
            conflict_details: str('conflict_details').trim(),
            confidential_needs_nda: data.nda === true,
            best_times: str('best_times').trim(),
            heard_from: str('heard_from'),
            acknowledged_no_legal_tax_investment_advice: true,
            site: theme === 'kollective' ? 'thekollectivehospitality.com' : 'doctordorsey.com',
            page_url: window.location.href.slice(0, 500),
            utm,
          },
        }),
      });
      const payload = await res.json().catch(() => null);
      if (!res.ok || payload?.success !== true) throw new Error(payload?.error || 'Your request could not be saved.');
      setRef(payload.submission_ref || '');
      setStatus('done');
      requestAnimationFrame(() => document.getElementById('request')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    } catch (err) {
      setStatus('error');
      setError(err instanceof Error ? err.message : 'Your request could not be saved. Please try again.');
    }
  }

  if (status === 'done') {
    return (
      <div className={styles.done} data-theme={theme}>
        <div className={styles.check} aria-hidden>✓</div>
        <h2>Request received.</h2>
        <p>Thank you{str('full_name') ? `, ${str('full_name').split(' ')[0]}` : ''}. The Dr. Dorsey team reads every request and will reply by email with the right session, times and next steps.</p>
        {ref ? <p className={styles.ref}>Your reference: {ref}</p> : null}
        <a className={styles.ghost} href="/">Back to the site</a>
      </div>
    );
  }

  return (
    <form className={styles.form} data-theme={theme} onSubmit={submit} noValidate>
      <fieldset>
        <legend><span>01</span>Who you are</legend>
        <div className={styles.grid2}>
          <Field label="Full name" required><input autoComplete="name" value={str('full_name')} onChange={(e) => set('full_name', e.target.value)} maxLength={120} /></Field>
          <Field label="Business name" required><input autoComplete="organization" value={str('business_name')} onChange={(e) => set('business_name', e.target.value)} maxLength={160} /></Field>
          <Field label="Email" required><input type="email" autoComplete="email" inputMode="email" value={str('email')} onChange={(e) => set('email', e.target.value)} maxLength={254} /></Field>
          <Field label="Phone" required><input type="tel" autoComplete="tel" inputMode="tel" value={str('phone')} onChange={(e) => set('phone', e.target.value)} maxLength={40} /></Field>
        </div>
        <Field label="Website or main social page"><input value={str('website_or_social')} onChange={(e) => set('website_or_social', e.target.value)} placeholder="yourbusiness.com or @yourpage" maxLength={300} /></Field>
        <div className={styles.hp} aria-hidden><label>Company website<input tabIndex={-1} autoComplete="off" value={str('company_website_hp')} onChange={(e) => set('company_website_hp', e.target.value)} /></label></div>
      </fieldset>

      <fieldset>
        <legend><span>02</span>The session</legend>
        <div className={styles.sessions} role="radiogroup" aria-label="Session">
          {SESSIONS.map((s) => (
            <label key={s.key} className={`${styles.session} ${str('session') === s.key ? styles.on : ''}`}>
              <input type="radio" name="session" value={s.key} checked={str('session') === s.key} onChange={() => set('session', s.key)} />
              <b>{s.name}</b><em>{s.length}</em><small>{s.body}</small>
            </label>
          ))}
        </div>
        <p className={styles.label}>What do you want help with? <i>*</i></p>
        <div className={styles.chips}>
          {TOPICS.map((t) => (
            <button type="button" key={t} className={topics.includes(t) ? styles.chipOn : styles.chip} aria-pressed={topics.includes(t)} onClick={() => toggleTopic(t)}>{t}</button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend><span>03</span>The business</legend>
        <Field label="What does the business do, and how long has it been running?" required><textarea rows={3} value={str('business_summary')} onChange={(e) => set('business_summary', e.target.value)} maxLength={1500} /></Field>
        <Field label="Yearly revenue (optional)">
          <select value={str('revenue_range')} onChange={(e) => set('revenue_range', e.target.value)}>
            <option value="">Choose one</option>{REVENUE.map((r) => <option key={r}>{r}</option>)}
          </select>
        </Field>
        <Field label="The one problem you want solved" hint="Not the symptom. The bottleneck." required><textarea rows={3} value={str('bottleneck')} onChange={(e) => set('bottleneck', e.target.value)} maxLength={1500} /></Field>
        <Field label="What have you already tried?"><textarea rows={2} value={str('already_tried')} onChange={(e) => set('already_tried', e.target.value)} maxLength={1500} /></Field>
        <Field label="What does a win look like 90 days after the session?" required><textarea rows={2} value={str('win_90_days')} onChange={(e) => set('win_90_days', e.target.value)} maxLength={1500} /></Field>
        <Field label="Who else makes decisions in the business?"><input value={str('decision_makers')} onChange={(e) => set('decision_makers', e.target.value)} maxLength={300} /></Field>
      </fieldset>

      <fieldset>
        <legend><span>04</span>Before we talk</legend>
        <Field label="Do you work with, or compete against, a hospitality, events or nightlife business in Atlanta?">
          <select value={str('conflict')} onChange={(e) => set('conflict', e.target.value)}>
            <option value="">Choose one</option><option>No</option><option>Yes</option>
          </select>
        </Field>
        {str('conflict') === 'Yes' ? <Field label="Which business?"><input value={str('conflict_details')} onChange={(e) => set('conflict_details', e.target.value)} maxLength={300} /></Field> : null}
        <label className={styles.tick}><input type="checkbox" checked={data.nda === true} onChange={(e) => set('nda', e.target.checked)} /><span>Some of this is confidential. Send me a non-disclosure agreement before we talk.</span></label>
        <div className={styles.grid2}>
          <Field label="Best days and times for you"><input value={str('best_times')} onChange={(e) => set('best_times', e.target.value)} placeholder="Weekday mornings, Eastern time" maxLength={200} /></Field>
          <Field label="How did you hear about Dr. Dorsey?">
            <select value={str('heard_from')} onChange={(e) => set('heard_from', e.target.value)}>
              <option value="">Choose one</option>{SOURCES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </Field>
        </div>
        <label className={styles.tick}><input type="checkbox" checked={data.acknowledged === true} onChange={(e) => set('acknowledged', e.target.checked)} /><span>I understand Dr. Dorsey shares business and operating experience. This is not legal, tax or investment advice, and no result is guaranteed. <i>*</i></span></label>
      </fieldset>

      {error ? <p className={styles.error} role="alert">{error}</p> : null}
      <button className={styles.submit} type="submit" disabled={status === 'sending'}>{status === 'sending' ? 'Sending…' : 'Request my consultation'}</button>
      <p className={styles.fine}>We reply by email. Your answers go only to the Dr. Dorsey team.</p>
    </form>
  );
}

function Field({ label, hint, required, children }: { label: string; hint?: string; required?: boolean; children: React.ReactNode }) {
  return (
    <label className={styles.field}>
      <span className={styles.label}>{label}{required ? <i> *</i> : null}{hint ? <small>{hint}</small> : null}</span>
      {children}
    </label>
  );
}
