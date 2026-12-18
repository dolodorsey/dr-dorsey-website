import type { Metadata } from 'next';
import styles from '../personal.module.css';
import { PersonalNavigation, PersonalFooter } from '@/components/PersonalNavigation';

export const metadata: Metadata = {
  title: 'Press & Media — Dr. Dorsey',
  description: 'Official media center for Dr. DoLo Dorsey. Atlanta hospitality, restaurant and nightclub ownership history, event promotion, interview topics and press requests.',
  alternates: { canonical: '/press' },
  openGraph: { images: ['/dorsey/approved-portraits/IMG_9440.webp'] },
  twitter: { card: 'summary_large_image', images: ['/dorsey/approved-portraits/IMG_9440.webp'] },
};

const lanes = [
  ['Founder & Enterprise Systems', 'Entrepreneurship, operating systems, portfolio design, leadership and building repeatable infrastructure.'],
  ['Hospitality & Culture', 'Atlanta restaurants, nightclub operations, nightlife promotion, event strategy and culture-led hospitality.'],
  ['Brand Architecture', 'How independent brands keep distinct identities while sharing enterprise-level capabilities and leverage.'],
  ['Hakuna Matata', 'Leadership, ambition, pressure, discipline, enjoying the present and building deliberately for tomorrow.'],
  ['Community Impact', 'Verified public programs and community work only; impact claims are tied to program-level evidence before publication.'],
  ['Technology & Automation', 'Practical use of automation, agents and operating intelligence to reduce friction across a multi-brand organization.'],
] as const;

const standards = [
  ['Verified', 'Current factual claims are checked against a source record before public use.'],
  ['Dated', 'Milestones, roles and historical claims are tied to a time period instead of presented as timeless facts.'],
  ['Separated', 'Dr. Dorsey, The Kollective and every operating brand maintain separate identities, sources and media narratives.'],
  ['Controlled', 'Prelaunch plans, confidential ownership details and legal-sensitive topics stay restricted until cleared.'],
] as const;

export default function PressPage() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Press & Media — Dr. Dorsey',
    url: 'https://doctordorsey.com/press',
    about: { '@id': 'https://doctordorsey.com/author/dr-dorsey#person' },
    isPartOf: { '@id': 'https://doctordorsey.com/#website' },
  };

  return <main className={styles.page}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(schema)}} />
    <PersonalNavigation active="/press"/>
    <header className={styles.mediumHero}>
      <div><p className={styles.kicker}>Official media center</p><h1>Press &<br/><i>Media.</i></h1><p className={styles.heroDeck}>Interview requests, speaking engagements, official biography and source materials for Dr. DoLo Dorsey.</p><div className={styles.actions}><a className={styles.primary} href="/forms/media">Request an interview ↗</a><a className={styles.secondary} href="/author/dr-dorsey">Official biography ↗</a></div></div>
      <figure className={styles.heroPortrait}><img src="/dorsey/approved-portraits/IMG_9440.webp" alt="Dr. Dorsey in a black formal portrait looking to the side" width={1365} height={2048} fetchPriority="high"/></figure>
    </header>
    <section className={styles.section}><div className={styles.sectionHeader}><div><p className={styles.kicker}>Editorial & speaking</p><h2>Interview topics.</h2></div><p>First-hand perspectives across entrepreneurship, leadership, culture and business.</p></div><div className={styles.articleGrid}>{lanes.map(([title,copy])=><article key={title}><h3>{title}</h3><p>{copy}</p></article>)}</div></section>
    <section className={styles.section}><div className={styles.sectionHeader}><div><p className={styles.kicker}>Independent coverage</p><h2>In the news.</h2></div><p>Dated external reporting, distinct from official first-party materials.</p></div><article className={styles.coverage}><time dateTime="2020-10-22">October 22, 2020</time><div><h3>What Now Atlanta — GoodFellas expansion</h3><p>Reported Bryan “Dolo” Dorsey among the new owners of the Midtown pizzeria and described a planned second location. The article also mentioned Alibi ATL and Opium ATL ownership at the time. It does not establish present-day ownership.</p></div><a className={styles.secondary} href="https://whatnow.com/atlanta/restaurants/goodfellas-grand-re-opening-in-midtown-includes-new-home-park-pizzeria/">Original report ↗</a></article></section>
    <section className={styles.section}><div className={styles.sectionHeader}><div><p className={styles.kicker}>Media resources</p><h2>Official materials.</h2></div><p>For factual verification or interview requests, use the official channels below. Owned materials are not independent coverage.</p></div><div className={styles.linkGrid}><a href="/author/dr-dorsey"><h3>Official biography</h3><small>Author profile ↗</small></a><a href="/insights"><h3>Published insights</h3><small>First-party writing ↗</small></a><a href="/dolodorsey"><h3>Portrait gallery</h3><small>Official public profile ↗</small></a><a href="/atlanta-hospitality"><h3>Atlanta hospitality & nightlife</h3><small>Documented work and interview topics ↗</small></a><a href="https://www.biographies.net/biography/dr.-dolo-dorsey/b/5e95b350"><h3>Biographies.net profile</h3><small>Affiliated contributor entry, not independent press ↗</small></a></div><details className={styles.departments}><summary>Editorial and factual standards</summary><div className={styles.articleGrid}>{standards.map(([title,copy])=><article key={title}><h3>{title}</h3><p>{copy}</p></article>)}</div></details><div className={styles.actions}><a className={styles.primary} href="/forms/media">Media requests ↗</a><a className={styles.secondary} href="/forms/speaking">Speaking inquiries ↗</a></div></section>
    <PersonalFooter/>
  </main>;
}
