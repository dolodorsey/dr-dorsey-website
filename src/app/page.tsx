import type { Metadata } from 'next';
import styles from './personal.module.css';
import { PersonalNavigation, PersonalFooter } from '@/components/PersonalNavigation';
import { BOOK_URL } from '@/lib/enterprise';
import { departments } from '@/lib/departments';

const portraits = '/dorsey/approved-portraits/';
export const metadata: Metadata = {
  alternates: { canonical: '/' },
  openGraph: { title: 'Dr. DoLo Dorsey — Founder, Author & Lifestyle Specialist', description: 'The official platform of Dr. DoLo Dorsey.', type: 'website', images: [portraits + 'IMG_9431.webp'] },
  twitter: { card: 'summary_large_image', images: [portraits + 'IMG_9431.webp'] },
};

const currentMoves = [
  ['ICONIC', 'Live entertainment', 'https://iconic-atl.com'],
  ['BEVCO INTL.', 'Beverage portfolio', 'https://bevco-intl.vercel.app'],
  ['FĚNYX', 'Fashion and performance', 'https://fenyx-gules.vercel.app'],
  ['GOOD TIMES', 'Culture and experience discovery', 'https://www.thegoodtimesworldwide.com'],
  ['STUSH', 'Fashion', 'https://stushusa.com'],
  ['Pronto Energy', 'Energy drinks', 'https://prontoenergydrink.com'],
  ['Infinity Water', 'Premium water', 'https://watertoinfinity.com'],
  ['Sole Exchange', 'Community impact', 'https://soleexchangeworldwide.com'],
  ['S.O.S.', 'Roadside assistance', 'https://sos-app-website.vercel.app'],
  ['Mission 365', 'Productivity platform', 'https://mission-365.vercel.app'],
  ['Hakuna Matata', 'Publishing', BOOK_URL],
] as const;

const access = [
  ['Private strategy', 'Consultation', '/consult'],
  ['Speaking', 'Keynotes and appearances', '/forms/speaking'],
  ['Partnership', 'Enterprise and brand inquiries', '/forms/sponsor'],
  ['Press & interviews', 'Media requests', '/forms/media'],
  ['The enterprise', 'Explore The Kollective', '/kollective'],
  ['All access', 'Every link and form', '/access'],
] as const;

export default function HomePage() {
  return <main className={styles.page}>
    <PersonalNavigation />
    <header className={styles.hero} id="top">
      <div className={styles.heroCopy}>
        <p className={styles.kicker}>Founder · Author · Lifestyle Specialist</p>
        <h1>Dr.<br/>Dorsey.</h1>
        <p className={styles.heroDeck}>Building businesses at the intersection of culture, hospitality, technology and experiences.</p>
        <div className={styles.actions}><a className={styles.primary} href="/author/dr-dorsey">Meet Dr. Dorsey <span>↗</span></a><a className={styles.secondary} href="/forms/speaking">Speaking & appearances <span>↗</span></a></div>
      </div>
      <figure className={styles.heroPortrait}><img src={portraits + 'IMG_9431.webp'} alt="Dr. Dorsey seated in a white studio portrait" width={1365} height={2048} fetchPriority="high" /></figure>
    </header>
    <div className={styles.inlineBar}><a href="/companies">Companies ↗</a><a href="/directory">Directory ↗</a><a href="/network">Network ↗</a><a href="/links">All links ↗</a><a href="/app?install=1">Download app ↗</a></div>
    <section className={styles.editorial} id="architect">
      <figure><img loading="lazy" src={portraits + 'IMG_9439.webp'} alt="Dr. Dorsey wearing a black formal jacket and sunglasses" width={1365} height={2048} /></figure>
      <div><p className={styles.kicker}>The entrepreneur</p><h2>Separate brands.<br/><i>Shared leverage.</i></h2><p>Dr. Dorsey is the founder of The Kollective, a portfolio built across hospitality, culture, consumer brands, services and technology. Each company maintains its own identity, audience and operations.</p><div className={styles.actions}><a className={styles.primary} href="/kollective">Explore The Kollective ↗</a><a className={styles.secondary} href="/companies">Portfolio ↗</a></div><a href="https://thekollectivehospitality.com/entities">Open Entity Universe ↗</a></div>
    </section>
    <section className={`${styles.section} ${styles.darkSection}`} id="departments">
      <div className={styles.sectionHeader}><div><p className={styles.kicker}>The portfolio</p><h2>Current ventures.</h2></div><p>Explore each brand independently.</p></div>
      <div className={styles.linkGrid}>{currentMoves.map(([name,kind,href])=><a key={name} href={href}><h3>{name}</h3><small>{kind}<span>↗</span></small></a>)}</div>
      <details className={styles.departments}><summary>Explore the departments and operating divisions</summary><ul>{departments.map(({title,href})=><li key={title}><a href={href}>{title}<span>↗</span></a></li>)}</ul></details>
      <div className={styles.actions}><a className={styles.primary} href="/companies">All companies ↗</a><a className={styles.secondary} href="/directory">Full directory ↗</a><a className={styles.secondary} href="/events">Current events ↗</a></div>
    </section>
    <section className={`${styles.editorial} ${styles.book}`} id="book">
      <div><p className={styles.kicker}>The author</p><h2>Hakuna<br/><i>Matata.</i></h2><p>The founder’s field manual on pressure, ambition, discipline, leadership and building for tomorrow without losing today.</p><div className={styles.actions}><a className={styles.primary} href={BOOK_URL}>Buy the book ↗</a><a className={styles.secondary} href="/insights">Read insights ↗</a></div><a href="/forms/bulk_orders">Bulk orders ↗</a> &nbsp; <a href="/forms/book_club">Book clubs ↗</a></div>
      <figure><img loading="lazy" src={portraits + 'IMG_9430.webp'} alt="Dr. Dorsey in a seated studio portrait" width={1365} height={2048}/></figure>
    </section>
    <section className={styles.section} id="access">
      <div className={styles.sectionHeader}><div><p className={styles.kicker}>Connect</p><h2>Direct access.</h2></div><p>For business inquiries, speaking engagements, collaborations and media requests.</p></div>
      <div className={styles.linkGrid}>{access.map(([name,kind,href])=><a key={href} href={href}><h3>{name}</h3><small>{kind}<span>↗</span></small></a>)}</div>
    </section>
    <PersonalFooter />
  </main>;
}
