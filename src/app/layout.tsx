import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./kollective-surface.css";
import "./founder-hero-polish.css";
import { brandVariablesCss } from "@/lib/brand-tokens";
import AppDownloadPrompt from "@/components/AppDownloadPrompt";

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#050505' };

export const metadata: Metadata = {
  metadataBase: new URL("https://doctordorsey.com"),
  title: "Dr. DoLo Dorsey | Founder, Author & Speaker",
  description: "Meet Dr. DoLo Dorsey, founder of The Kollective Hospitality Group. Book a consultation, request a speaking engagement or order Hakuna Matata.",
  keywords: "Dr. Dorsey, DoLo Dorsey, The Kollective, Hakuna Matata, enterprise builder, hospitality, technology, consumer brands, Atlanta",
  openGraph: { title: "Dr. DoLo Dorsey | Founder, Author & Speaker", description: "Meet Dr. DoLo Dorsey, founder of The Kollective Hospitality Group. Book a consultation, request a speaking engagement or order Hakuna Matata.", type: "website", siteName: "Dr. DoLo Dorsey", images: ['/dorsey/book-office.png'] },
  twitter: { card: "summary_large_image", title: "Dr. DoLo Dorsey | Founder, Author & Speaker", description: "Meet Dr. DoLo Dorsey, founder of The Kollective Hospitality Group. Book a consultation, request a speaking engagement or order Hakuna Matata.", images: ['/dorsey/book-office.png'] },
  icons: { icon: '/favicon.ico' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-brand="dorsey">
      <head>
        <style dangerouslySetInnerHTML={{ __html: brandVariablesCss() }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Manrope:wght@500;600;700;800&display=swap" rel="stylesheet" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ '@context': 'https://schema.org', '@type': 'Person', name: 'Dr. DoLo Dorsey', jobTitle: 'Founder & CEO', worksFor: { '@type': 'Organization', name: 'The Kollective' }, url: 'https://doctordorsey.com', sameAs: ['https://instagram.com/dolodorsey'], knowsAbout: ['Enterprise Architecture', 'Hospitality', 'Brand Strategy', 'Live Experiences', 'Consumer Products', 'Technology'] }) }} />
      </head>
      <body suppressHydrationWarning>{children}<AppDownloadPrompt /></body>
    </html>
  );
}
