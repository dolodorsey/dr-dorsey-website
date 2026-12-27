import { PublicPage } from '@/components/PublicSite';
export const metadata = {
  title: 'Events | The Kollective', description: 'Explore The Kollective’s Atlanta roots, public brands, events, partnerships and official merchandise.',
  alternates: { canonical: 'https://thekollectivehospitality.com/events' },
  openGraph: { title: 'Events | The Kollective', description: 'Explore The Kollective’s Atlanta roots, public brands, events, partnerships and official merchandise.', url: 'https://thekollectivehospitality.com/events', images: ['https://thekollectivehospitality.com/brand/kollective-hero-poster.png'] },
  twitter: { card: 'summary_large_image', title: 'Events | The Kollective', description: 'Explore The Kollective’s Atlanta roots, public brands, events, partnerships and official merchandise.' },
};
export default function Page() {
  return <PublicPage k={true} view="events" />;
}
