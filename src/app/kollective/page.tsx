import { PublicPage } from '@/components/PublicSite';
export const metadata = {
  title: 'The Kollective Hospitality Group', description: 'Explore The Kollective’s Atlanta roots, public brands, events, partnerships and official merchandise.',
  alternates: { canonical: 'https://thekollectivehospitality.com/' },
  openGraph: { title: 'The Kollective Hospitality Group', description: 'Explore The Kollective’s Atlanta roots, public brands, events, partnerships and official merchandise.', url: 'https://thekollectivehospitality.com/', images: ['https://thekollectivehospitality.com/brand/kollective-hero-poster.png'] },
  twitter: { card: 'summary_large_image', title: 'The Kollective Hospitality Group', description: 'Explore The Kollective’s Atlanta roots, public brands, events, partnerships and official merchandise.' },
};
export default function Page() {
  return <PublicPage k={true} view="home" />;
}
