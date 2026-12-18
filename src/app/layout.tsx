import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./kollective-surface.css";
import "./founder-hero-polish.css";
import { brandVariablesCss } from "@/lib/brand-tokens";
import AppDownloadPrompt from "@/components/AppDownloadPrompt";

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#050505' };

export const metadata: Metadata = {
  metadataBase: new URL("https://doctordorsey.com"),
  title: "Dr. DoLo Dorsey — The Architect Behind the Enterprise",
  description: "The official platform for Dr. DoLo Dorsey: founder, author, cultural operator, and enterprise architect building the systems behind The Kollective.",
  keywords: "Dr. Dorsey, DoLo Dorsey, The Kollective, Hakuna Matata, enterprise builder, hospitality, technology, consumer brands, Atlanta",
  openGraph: { title: "Dr. DoLo Dorsey — I Build the Machines Behind Culture", description: "Founder. Author. Enterprise architect. Enter the philosophy, work, and operating system behind The Kollective.", type: "website", siteName: "Dr. DoLo Dorsey", images: ['/dorsey/approved-portraits/IMG_9431.webp'] },
  twitter: { card: "summary_large_image", title: "Dr. DoLo Dorsey — The Architect Behind the Enterprise", description: "I build the machines behind culture.", images: ['/dorsey/approved-portraits/IMG_9431.webp'] },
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
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ '@context': 'https://schema.org', '@type': 'Person', '@id': 'https://doctordorsey.com/author/dr-dorsey#person', name: 'Dr. DoLo Dorsey', alternateName: ['Dr. Dorsey', 'DoLo Dorsey', 'DoloDorsey', 'Bryan Dorsey', 'Bryan “Dolo” Dorsey'], mainEntityOfPage: 'https://doctordorsey.com/author/dr-dorsey', jobTitle: 'Founder & CEO', worksFor: { '@type': 'Organization', name: 'The Kollective', url: 'https://thekollectivehospitality.com' }, url: 'https://doctordorsey.com', sameAs: ['https://www.instagram.com/dolodorsey', 'https://www.linkedin.com/in/dolodorsey', 'https://www.biographies.net/biography/dr.-dolo-dorsey/b/5e95b350'], knowsAbout: ['Enterprise Architecture', 'Hospitality', 'Atlanta nightlife', 'Restaurant operations', 'Nightclub operations', 'Event promotion', 'Brand Strategy', 'Live Experiences', 'Consumer Products', 'Technology'] }) }} />
      </head>
      <body suppressHydrationWarning>{children}<AppDownloadPrompt /></body>
    </html>
  );
}

