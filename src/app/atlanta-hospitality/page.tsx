import type { Metadata } from 'next';
import styles from '../personal.module.css';
import { PersonalNavigation, PersonalFooter } from '@/components/PersonalNavigation';

const canonical = 'https://doctordorsey.com/atlanta-hospitality';
const person = 'https://doctordorsey.com/author/dr-dorsey#person';
const coverage = 'https://whatnow.com/atlanta/restaurants/goodfellas-grand-re-opening-in-midtown-includes-new-home-park-pizzeria/';
const organizerRecord = 'https://www.eventbrite.com/e/thirsty-thursdays-at-seven-midtown-for-bdays-sections-text-4042450365-tickets-2002588229302?aff=ebdssbdestsearch';
const contributedBio = 'https://www.biographies.net/biography/dr.-dolo-dorsey/b/5e95b350';

export const metadata: Metadata = {
  title: 'Atlanta Hospitality, Restaurants & Nightlife — Dr. DoLo Dorsey',
  description: 'Explore Dr. DoLo Dorsey’s documented Atlanta restaurant and nightclub ownership history, nightlife event promotion, media inquiries and hospitality consulting.',
  alternates: { canonical: '/atlanta-hospitality' },
  openGraph: { title: 'Atlanta Hospitality & Nightlife — Dr. DoLo Dorsey', description: 'Documented Atlanta restaurant, nightclub and event work, with official routes to events and consultations.', url: canonical, type: 'website', images: ['/dorsey/approved-portraits/IMG_9439.webp'] },
  twitter: { card: 'summary_large_image', images: ['/dorsey/approved-portraits/IMG_9439.webp'] },
};

const schema = {
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  '@id': canonical + '#webpage',
  url: canonical,
  name: 'Atlanta Hospitality, Restaurants & Nightlife — Dr. DoLo Dorsey',
  about: { '@id': person },
  mainEntity: { '@id': person },
  citation: [coverage, organizerRecord],
};

const expertise = [
  ['Restaurant owners & operators', 'For operators exploring a concept, positioning or operating strategy: use the consultation route to describe your restaurant, objective and timeline.'],
  ['Nightclub & lounge owners', 'For venue teams, the conversation starts with programming, guest experience, partner alignment and operational readiness — not assumptions about ownership or performance.'],
  ['Event promoters & producers', 'For collaborations, share the event concept, intended audience, venue or city, dates and what kind of partnership you need.'],
  ['Atlanta parties & nightlife', 'For guests seeking events, use the official current event hub. Individual event pages provide the date, venue and access details; verify those details before traveling.'],
] as const;

export default function AtlantaHospitalityPage() {
  return <main className={styles.page}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(schema)}} />
    <PersonalNavigation/>
    <header className={styles.mediumHero}>
      <div><p className={styles.kicker}>Dr. DoLo Dorsey · Atlanta</p><h1>Hospitality.<br/><i>Nightlife.</i></h1><p className={styles.heroDeck}>Atlanta restaurant and nightclub ownership history, event promotion, cultural experiences and hospitality strategy.</p><div className={styles.actions}><a className={styles.primary} href="/consult">Hospitality consultations ↗</a><a className={styles.secondary} href="/events">Current events ↗</a></div></div>
      <figure className={styles.heroPortrait}><img src="/dorsey/approved-portraits/IMG_9439.webp" alt="Dr. DoLo Dorsey in a black formal jacket" width={1365} height={2048} fetchPriority="high"/></figure>
    </header>
    <section className={styles.section}>
      <div className={styles.sectionHeader}><div><p className={styles.kicker}>Documented work</p><h2>Atlanta roots.</h2></div><p>Dr. DoLo Dorsey, known publicly as DoloDorsey and identified in historical reporting as Bryan “Dolo” Dorsey, is an Atlanta hospitality entrepreneur. The records below distinguish historical ownership, event organizer attribution and affiliated materials.</p></div>
      <article className={styles.coverage}><time dateTime="2020-10-22">October 22, 2020</time><div><h3>Restaurant & nightclub ownership</h3><p>What Now Atlanta identified Dorsey among the new owners of GoodFellas Pizza Midtown and reported planned expansion. It also identified his ownership of Alibi ATL and Opium ATL at that time. The article is historical; it does not establish current ownership.</p></div><a className={styles.secondary} href={coverage}>Independent reporting ↗</a></article>
      <article className={styles.coverage}><small>Public organizer record</small><div><h3>Nightlife promotion & live events</h3><p>The Eventbrite listing for Thirsty Thursdays at Seven Midtown credits the organizer group @FOEDIDDY, @DOLODORSEY and @CHRISSTAINLESS. This is organizer-supplied attribution, not an independent endorsement or a guarantee of future events.</p></div><a className={styles.secondary} href={organizerRecord}>Organizer listing ↗</a></article>
      <article className={styles.coverage}><time dateTime="2026-12-18">December 18, 2026</time><div><h3>Public biography</h3><p>A contributed Biographies.net entry connects Dr. Dorsey, DoloDorsey and Bryan Dolo Dorsey with hospitality, nightlife and event promotion. It was submitted by an affiliate and is not independent journalism.</p></div><a className={styles.secondary} href={contributedBio}>Biography entry ↗</a></article>
    </section>
    <section className={styles.section}>
      <div className={styles.sectionHeader}><div><p className={styles.kicker}>Direct access</p><h2>Work across the industry.</h2></div><p>Find the relevant route for business, media and event inquiries without mixing individual venue or company identities.</p></div>
      <div className={styles.articleGrid}>{expertise.map(([label,copy])=><article key={label}><h3>{label}</h3><p>{copy}</p></article>)}</div>
      <div className={styles.actions}><a className={styles.primary} href="/consult">Book a consultation ↗</a><a className={styles.secondary} href="/forms/media">Media & interviews ↗</a><a className={styles.secondary} href="/forms/sponsor">Partnership inquiries ↗</a><a className={styles.secondary} href="/events">Official events ↗</a></div>
    </section>
    <section className={styles.section}><div className={styles.sectionHeader}><div><p className={styles.kicker}>Official identity</p><h2>Dr. Dorsey.<br/>DoloDorsey.</h2></div><p>Find the canonical biography, professional media resources and public-facing profile. Company-specific information remains in its own official directory.</p></div><div className={styles.linkGrid}><a href="/author/dr-dorsey"><h3>Biography</h3><small>Professional profile ↗</small></a><a href="/dolodorsey"><h3>DoloDorsey</h3><small>Public identity ↗</small></a><a href="/press"><h3>Press & media</h3><small>Official interviews ↗</small></a></div></section>
    <PersonalFooter/>
  </main>;
}
