import type { Metadata } from 'next';
import ConsultPage from '@/components/consult/ConsultPage';

export const metadata: Metadata = {
  title: 'Private Strategy with Dr. Dorsey — The Kollective',
  description: 'Request a private strategy consultation with Dr. Dorsey, founder of The Kollective Hospitality Group.',
  alternates: { canonical: 'https://thekollectivehospitality.com/consult' },
  openGraph: {
    title: 'Private Strategy with Dr. Dorsey — The Kollective',
    description: 'Bring the bottleneck. Request a private strategy consultation with the founder of The Kollective.',
    url: 'https://thekollectivehospitality.com/consult',
    siteName: 'The Kollective',
    type: 'website',
    images: ['https://thekollectivehospitality.com/dorsey/kollective.png'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Private Strategy with Dr. Dorsey — The Kollective',
    description: 'Bring the bottleneck. Request a private strategy consultation with the founder of The Kollective.',
    images: ['https://thekollectivehospitality.com/dorsey/kollective.png'],
  },
};

export default function Page() {
  return <ConsultPage theme="kollective" />;
}
