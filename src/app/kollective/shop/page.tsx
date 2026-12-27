import { Shop } from '@/components/PublicSite';
export const metadata = {
  title: 'Official merch | The Kollective', description: 'Explore The Kollective’s Atlanta roots, public brands, events, partnerships and official merchandise.',
  alternates: { canonical: 'https://thekollectivehospitality.com/shop' },
  openGraph: { title: 'Official merch | The Kollective', description: 'Explore The Kollective’s Atlanta roots, public brands, events, partnerships and official merchandise.', url: 'https://thekollectivehospitality.com/shop', images: ['https://thekollectivehospitality.com/brand/kollective-hero-poster.png'] },
  twitter: { card: 'summary_large_image', title: 'Official merch | The Kollective', description: 'Explore The Kollective’s Atlanta roots, public brands, events, partnerships and official merchandise.' },
};
export default function Page() {
  return <Shop k={true} />;
}
