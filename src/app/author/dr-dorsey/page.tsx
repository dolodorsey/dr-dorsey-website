import { PublicPage } from '@/components/PublicSite';
export const metadata = {
  title: 'About Dr. Dorsey | Dr. DoLo Dorsey', description: 'Meet Dr. DoLo Dorsey, founder of The Kollective Hospitality Group. Request an appearance or consultation and discover Hakuna Matata.',
  alternates: { canonical: 'https://doctordorsey.com/author/dr-dorsey' },
  openGraph: { title: 'About Dr. Dorsey | Dr. DoLo Dorsey', description: 'Meet Dr. DoLo Dorsey, founder of The Kollective Hospitality Group. Request an appearance or consultation and discover Hakuna Matata.', url: 'https://doctordorsey.com/author/dr-dorsey', images: ['https://doctordorsey.com/dorsey/book-office.png'] },
  twitter: { card: 'summary_large_image', title: 'About Dr. Dorsey | Dr. DoLo Dorsey', description: 'Meet Dr. DoLo Dorsey, founder of The Kollective Hospitality Group. Request an appearance or consultation and discover Hakuna Matata.' },
};
export default function Page() {
  return <PublicPage k={false} view="about" />;
}
