import type { Metadata } from 'next';
import styles from '../personal.module.css';
import { PersonalNavigation, PersonalFooter } from '@/components/PersonalNavigation';

const portraits = '/dorsey/approved-portraits/';
export const metadata: Metadata = {
  title: 'DoloDorsey — Official Public Profiles',
  description: 'The official public-facing profile of DoloDorsey: Atlanta culture, nightlife, events, photography and professional inquiries.',
  alternates: { canonical: '/dolodorsey' },
  openGraph: {title:'DoloDorsey — Official Public Profiles',description:'Find the official social profiles and professional biography of Dr. DoLo Dorsey.',url:'https://doctordorsey.com/dolodorsey',type:'website',images:[portraits + 'A9AF7F6F-0CFF-4E7F-A10B-D01549336B9E.webp']},
  twitter:{card:'summary_large_image',images:[portraits + 'A9AF7F6F-0CFF-4E7F-A10B-D01549336B9E.webp']},
};
const schema = {
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  name: 'DoloDorsey — Official Public Profiles',
  url: 'https://doctordorsey.com/dolodorsey',
  about: { '@id': 'https://doctordorsey.com/author/dr-dorsey#person' },
  mainEntity: { '@id': 'https://doctordorsey.com/author/dr-dorsey#person' },
};
const gallery = [
  { file:'A2060DE0-44B3-42AC-AE2D-35DEAE21A09B.webp', alt:'DoloDorsey in black at an event', width:1149 },
  { file:'IMG_9434.webp', alt:'DoloDorsey standing beside a studio wall in white', width:1365 },
  { file:'photo-output.webp', alt:'DoloDorsey wearing a plaid sweater at an event', width:1637 },
  { file:'IMG_9432.webp', alt:'DoloDorsey sitting cross-legged in a white studio', width:1365 },
  { file:'ALM_7842.webp', alt:'DoloDorsey in a green sweater at an event', width:1301, credit:'Photo: Prince Williams / ATLpics.net' },
  { file:'IMG_9436.webp', alt:'DoloDorsey in a full-length white studio portrait', width:1365 },
];
const profiles = [
  ['Instagram', '@dolodorsey', 'https://www.instagram.com/dolodorsey/'],
  ['LinkedIn', 'Dr. Dorsey', 'https://www.linkedin.com/in/dolodorsey'],
  ['Professional biography', 'Dr. DoLo Dorsey', '/author/dr-dorsey'],
  ['Atlanta hospitality & nightlife', 'Documented work and events', '/atlanta-hospitality'],
  ['Contributed biography', 'Biographies.net', 'https://www.biographies.net/biography/dr.-dolo-dorsey/b/5e95b350'],
];
export default function DoloDorseyProfileDirectory(){
  return <main className={`${styles.page} ${styles.culture}`}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema)}}/>
    <PersonalNavigation culture />
    <header className={styles.cultureHero}>
      <div className={styles.heroCopy}><p className={styles.kicker}>The personal profile</p><h1>DOLO<br/><span>DORSEY.</span></h1><p className={styles.heroDeck}>Culture. Style. Life beyond the boardroom.</p><div className={styles.actions}><a className={styles.primary} href="https://www.instagram.com/dolodorsey/">Follow @dolodorsey ↗</a><a className={styles.secondary} href="#gallery">View gallery ↓</a></div></div>
      <figure className={styles.heroPortrait}><img src={portraits+'A9AF7F6F-0CFF-4E7F-A10B-D01549336B9E.webp'} alt="DoloDorsey in a black outfit in an event portrait" width={1325} height={2048} fetchPriority="high"/></figure>
    </header>
    <section className={styles.section} id="gallery">
      <div className={styles.sectionHeader}><div><p className={styles.kicker}>Photography</p><h2>In frame.</h2></div></div>
      <div className={styles.gallery}>{gallery.map(({file,alt,width,credit})=><figure key={file} className={credit?styles.fullCredit:undefined}><img src={portraits+file} width={width} height={2048} alt={alt} loading="lazy"/>{credit&&<figcaption>{credit}</figcaption>}</figure>)}</div>
    </section>
    <section className={styles.section} id="profiles"><div className={styles.sectionHeader}><div><p className={styles.kicker}>Official presence</p><h2>Find DoloDorsey.</h2></div><p>The public-facing account name of Dr. DoLo Dorsey.</p></div><div className={styles.linkGrid}>{profiles.map(([name,account,href])=><a href={href} key={href}><h3>{name}</h3><small>{account}<span>↗</span></small></a>)}</div><div className={styles.actions}><a className={styles.primary} href="/forms/media">Press & media inquiries ↗</a><a className={styles.secondary} href="/author/dr-dorsey">Professional biography ↗</a></div></section>
    <PersonalFooter culture />
  </main>;
}
