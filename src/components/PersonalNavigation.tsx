import styles from '../app/personal.module.css';

const executiveLinks = [
  { label: 'Biography', href: '/author/dr-dorsey' },
  { label: 'Companies', href: '/companies' },
  { label: 'Insights', href: '/insights' },
  { label: 'Press', href: '/press' },
  { label: 'Events', href: '/events' },
  { label: 'DoloDorsey', href: '/dolodorsey' },
];
const cultureLinks = [
  { label: 'Gallery', href: '#gallery' },
  { label: 'Official profiles', href: '#profiles' },
  { label: 'Biography', href: '/author/dr-dorsey' },
  { label: 'Press', href: '/press' },
];
export function PersonalNavigation({ culture = false, active = '' }: { culture?: boolean; active?: string }) {
  const links = culture ? cultureLinks : executiveLinks;
  const action = culture ? { href: 'https://www.instagram.com/dolodorsey/', label: 'Instagram ↗' } : { href: '/access', label: 'Get in touch ↗' };
  return <nav className={styles.nav} aria-label={culture ? 'DoloDorsey navigation' : 'Dr. Dorsey navigation'}>
    <a className={styles.wordmark} href={culture ? '/dolodorsey' : '/'}>{culture ? 'DOLODORSEY' : 'DR. DORSEY.'}</a>
    <div className={styles.navLinks}>{links.map(({href,label}) => <a key={href} href={href} aria-current={active === href ? 'page' : undefined}>{label}</a>)}</div>
    <a className={styles.navButton} href={action.href}>{action.label}</a>
    <details className={styles.mobileNav}><summary>Menu ＋</summary><div>{links.map(({href,label}) => <a key={href} href={href}>{label}</a>)}<a href={action.href}>{action.label}</a><a href="/app?install=1">Download app ↗</a></div></details>
  </nav>;
}

export function PersonalFooter({ culture = false }: { culture?: boolean }) {
  return <footer className={styles.foot}>
    <a className={styles.wordmark} href={culture ? '/dolodorsey' : '/'}>{culture ? 'DOLODORSEY' : 'DR. DORSEY.'}</a>
    <div className={styles.footLinks}><a href="/author/dr-dorsey">Biography</a><a href="/press">Press & media</a><a href="/forms/media">Media requests</a><a href="/access">All access</a><a href="https://instagram.com/dolodorsey">Instagram ↗</a><a href="/app?install=1">App ↗</a>{!culture&&<a href="https://111atl.com">111ATL ↗</a>}</div>
    <small>© 2026 Dr. Dorsey. All rights reserved.</small>
  </footer>;
}
