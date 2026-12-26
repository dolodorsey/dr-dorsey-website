import type { Metadata } from 'next';
import styles from '../authority.module.css';

export const metadata: Metadata = {
  title: 'DoloDorsey — Official Public Profiles',
  description: 'DoloDorsey is the public-facing account name of Dr. DoLo Dorsey. Find the official social profiles, author biography, and media source.',
  alternates: { canonical: '/dolodorsey' },
  openGraph: {
    title: 'DoloDorsey — Official Public Profiles',
    description: 'Find the official public profiles of Dr. DoLo Dorsey and the canonical founder and author biography.',
    url: 'https://doctordorsey.com/dolodorsey',
    type: 'website',
    images: ['/dorsey/book-office.png'],
  },
};

const profiles = [
  { name: 'Instagram', account: '@dolodorsey', description: 'Personal and public-facing social profile.', href: 'https://www.instagram.com/dolodorsey/' },
  { name: 'LinkedIn', account: 'Dr. Dorsey', description: 'Professional profile and business identity.', href: 'https://www.linkedin.com/in/dolodorsey' },
  { name: 'Official founder platform', account: 'Dr. DoLo Dorsey', description: 'Canonical professional identity, published ideas and official public information.', href: '/author/dr-dorsey' },
] as const;

const schema = {
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  name: 'DoloDorsey — Official Public Profiles',
  url: 'https://doctordorsey.com/dolodorsey',
  about: { '@id': 'https://doctordorsey.com/author/dr-dorsey#person' },
  mainEntity: { '@id': 'https://doctordorsey.com/author/dr-dorsey#person' },
};

export default function DoloDorseyProfileDirectory() {
  return (
    <main className={styles.page}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <nav className={styles.nav}>
        <a className={styles.navBrand} href="/">DoloDorsey</a>
        <div className={styles.navLinks}><a href="/author/dr-dorsey">Biography</a><a href="/press">Press</a><a href="/insights">Insights</a></div>
      </nav>

      <header className={styles.hero}>
        <h1>Dolo<em>Dorsey.</em></h1>
        <p className={styles.lead}>DoloDorsey is the public-facing account name of Dr. DoLo Dorsey. This official profile directory connects the personal social presence with the professional founder and author identity.</p>
        <div className={styles.actions}><a href="https://www.instagram.com/dolodorsey/">Instagram @dolodorsey ↗</a><a href="/author/dr-dorsey">Professional biography</a></div>
      </header>

      <section className={styles.section}>
        <div className={styles.sectionInner}>
          <div className={styles.sectionHeader}><p>Official profiles</p><div><h2>Find the right account.</h2><span>Use the public links below to find DoloDorsey directly. Company and project information is maintained separately on the appropriate brand websites.</span></div></div>
          <div className={styles.grid}>
            {profiles.map(({ name, account, description, href }) => (
              <article className={styles.card} key={href}><small>{name}</small><h3>{account}</h3><p>{description}</p><a href={href}>Open profile ↗</a></article>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionInner}>
          <div className={styles.sectionHeader}><p>Professional inquiries</p><div><h2>Biography and media.</h2><span>For professional background, byline attribution and interviews, use the canonical author profile and official media center. They distinguish first-party information from published independent reporting.</span></div></div>
          <div className={styles.actions}><a href="/press">Press and media</a><a href="/author/dr-dorsey">Author profile</a></div>
        </div>
      </section>

      <footer className={styles.footer}><span>© 2026 Dr. Dorsey · DoloDorsey public profile directory.</span><a href="/">Official website ↗</a></footer>
    </main>
  );
}
