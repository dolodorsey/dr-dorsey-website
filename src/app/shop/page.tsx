import { Shop } from '@/components/PublicSite';
export const metadata = {
  title: 'Hakuna Matata & merch | Dr. DoLo Dorsey', description: 'Meet Dr. DoLo Dorsey, founder of The Kollective Hospitality Group. Request an appearance or consultation and discover Hakuna Matata.',
  alternates: { canonical: 'https://doctordorsey.com/shop' },
  openGraph: { title: 'Hakuna Matata & merch | Dr. DoLo Dorsey', description: 'Meet Dr. DoLo Dorsey, founder of The Kollective Hospitality Group. Request an appearance or consultation and discover Hakuna Matata.', url: 'https://doctordorsey.com/shop', images: ['https://doctordorsey.com/dorsey/book-office.png'] },
  twitter: { card: 'summary_large_image', title: 'Hakuna Matata & merch | Dr. DoLo Dorsey', description: 'Meet Dr. DoLo Dorsey, founder of The Kollective Hospitality Group. Request an appearance or consultation and discover Hakuna Matata.' },
};
export default function Page() {
  return <Shop k={false} />;
}
