import type { Metadata } from 'next';
import styles from '../../personal.module.css';
import { PersonalNavigation, PersonalFooter } from '@/components/PersonalNavigation';

export const metadata: Metadata = {
  title: 'Dr. DoLo Dorsey — Atlanta Hospitality Entrepreneur & Founder',
  description: 'Official biography of Dr. DoLo Dorsey (DoloDorsey), Atlanta hospitality entrepreneur, founder and author. Explore documented restaurant and nightclub ownership history and event promotion.',
  alternates: { canonical: '/author/dr-dorsey' },
  openGraph: { images: ['/dorsey/approved-portraits/IMG_9439.webp'] },
  twitter: { card: 'summary_large_image', images: ['/dorsey/approved-portraits/IMG_9439.webp'] },
};

const focus = [
  ['Entrepreneurship', 'Building repeatable systems, operating discipline and portfolio leverage.'],
  ['Hospitality', 'Restaurants, nightclub operations, event promotion, service and culture-led experiences.'],
  ['Brand Architecture', 'Keeping each company distinct while sharing enterprise-level infrastructure.'],
  ['Leadership', 'Pressure, accountability, decision-making, team design and execution.'],
  ['Publishing', 'Hakuna Matata, founder frameworks, essays and attributable first-hand perspective.'],
  ['Community', 'Public impact work documented at the program level before it becomes a media claim.'],
] as const;

export default function AuthorProfilePage() {
  const profileSchema = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    name: 'Dr. DoLo Dorsey — Author & Founder Profile',
    url: 'https://doctordorsey.com/author/dr-dorsey',
    mainEntity: {
      '@id': 'https://doctordorsey.com/author/dr-dorsey#person',
      '@type': 'Person',
      name: 'Dr. DoLo Dorsey',
      alternateName: ['Dr. Dorsey', 'DoLo Dorsey', 'DoloDorsey', 'Bryan Dorsey', 'Bryan “Dolo” Dorsey'],
      mainEntityOfPage: 'https://doctordorsey.com/author/dr-dorsey',
      url: 'https://doctordorsey.com',
      jobTitle: 'Founder & CEO',
      description: 'Atlanta hospitality entrepreneur, founder and author with documented restaurant, nightclub and event promotion history.',
      worksFor: {
        '@type': 'Organization',
        name: 'The Kollective',
        url: 'https://thekollectivehospitality.com',
      },
      sameAs: [
        'https://www.instagram.com/dolodorsey',
        'https://www.linkedin.com/in/dolodorsey',
        'https://www.biographies.net/biography/dr.-dolo-dorsey/b/5e95b350',
      ],
      knowsAbout: ['Entrepreneurship', 'Hospitality', 'Atlanta nightlife', 'Restaurant operations', 'Nightclub operations', 'Event promotion', 'Brand Strategy', 'Enterprise Systems', 'Culture', 'Leadership'],
    },
  };

  return <main className={styles.page}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(profileSchema)}} />
    <PersonalNavigation active="/author/dr-dorsey"/>
    <header className={styles.mediumHero}>
      <div><p className={styles.kicker}>Biography</p><h1>Dr. DoLo<br/><i>Dorsey.</i></h1><p className={styles.heroDeck}>Atlanta hospitality entrepreneur, founder, author and operator behind The Kollective.</p><div className={styles.actions}><a className={styles.primary} href="/forms/speaking">Speaking & appearances ↗</a><a className={styles.secondary} href="/press">Press & media ↗</a></div></div>
      <figure className={styles.heroPortrait}><img src="/dorsey/approved-portraits/IMG_9439.webp" alt="Dr. DoLo Dorsey in a black formal jacket" width={1365} height={2048} fetchPriority="high"/></figure>
    </header>
    <section className={styles.section}><div className={styles.sectionHeader}><div><p className={styles.kicker}>Professional profile</p><h2>Areas of expertise.</h2></div><p>Business, hospitality, culture and enterprise operating systems.</p></div><div className={styles.articleGrid}>{focus.map(([title,copy])=><article key={title}><h3>{title}</h3><p>{copy}</p></article>)}</div><div className={styles.actions}><a className={styles.primary} href="/insights">Read published insights ↗</a><a className={styles.secondary} href="/companies">Explore companies ↗</a><a className={styles.secondary} href="/atlanta-hospitality">Atlanta hospitality & nightlife ↗</a></div></section>
    <section className={styles.section}><div className={styles.sectionHeader}><div><p className={styles.kicker}>Public identity</p><h2>Dr. Dorsey.<br/>DoloDorsey.</h2></div><p>Dr. DoLo Dorsey is the professional name used on this official founder and author platform. DoloDorsey is the public-facing account name used on the linked Instagram and LinkedIn profiles. Both refer to the same person. Historical reporting also identifies Bryan “Dolo” Dorsey.</p></div><div className={styles.actions}><a className={styles.primary} href="/dolodorsey">DoloDorsey profile ↗</a><a className={styles.secondary} href="https://www.linkedin.com/in/dolodorsey">LinkedIn ↗</a><a className={styles.secondary} href="https://www.biographies.net/biography/dr.-dolo-dorsey/b/5e95b350">Contributed biography ↗</a></div></section>
    <section className={styles.section}><div className={styles.sectionHeader}><div><p className={styles.kicker}>Independent reporting</p><h2>Selected coverage.</h2></div></div><article className={styles.coverage}><time dateTime="2020-10-22">October 22, 2020</time><div><h3>What Now Atlanta — GoodFellas expansion</h3><p>What Now Atlanta identified Bryan “Dolo” Dorsey among the new owners of GoodFellas Pizza Midtown and described plans for a second location. This is historical reporting, not a statement about present-day ownership.</p></div><a className={styles.secondary} href="https://whatnow.com/atlanta/restaurants/goodfellas-grand-re-opening-in-midtown-includes-new-home-park-pizzeria/">Original report ↗</a></article></section>
    <PersonalFooter/>
  </main>;
}
