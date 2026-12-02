import type { Metadata } from 'next';
import ConsultPage from '@/components/consult/ConsultPage';

export const metadata: Metadata = {
  title: 'Book a Consultation with Dr. Dorsey',
  description: 'Request a private strategy consultation with Dr. Dorsey on revenue, brand, operations, automation or expansion.',
  alternates: { canonical: 'https://doctordorsey.com/consult' },
  openGraph: {
    title: 'Book a Consultation with Dr. Dorsey',
    description: 'Bring the bottleneck. Request a private strategy consultation with Dr. Dorsey.',
    url: 'https://doctordorsey.com/consult',
    siteName: 'Dr. Dorsey',
    type: 'website',
    images: ['https://doctordorsey.com/dorsey/profile.webp'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Book a Consultation with Dr. Dorsey',
    description: 'Bring the bottleneck. Request a private strategy consultation with Dr. Dorsey.',
    images: ['https://doctordorsey.com/dorsey/profile.webp'],
  },
};

export default function Page() {
  return <ConsultPage theme="dorsey" />;
}
