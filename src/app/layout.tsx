import type { Metadata } from 'next';
import './globals.css';
import '@/components/background/background.css';
import { Toaster } from "@/components/ui/toaster";
import { Footer } from '@/components/footer';
import Script from 'next/script';
import { SocialLinks } from '@/components/social-links';
import { getSettings } from '@/services/localDataService';


export const metadata: Metadata = {
  title: 'Bosjol Tactical Ops Center',
  description: 'Squad management and mission planning for airsoft enthusiasts.',
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSettings();

  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Exo+2:wght@700;900&family=Inter:wght@400;500;700&display=swap" rel="stylesheet" />
        <Script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js" strategy="beforeInteractive" />
      </head>
      <body className="font-body antialiased flex flex-col min-h-screen">
        <main className="flex-grow">
          {children}
        </main>
        <SocialLinks settings={settings} />
        <Footer />
        <Toaster />
      </body>
    </html>
  );
}
