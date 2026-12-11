import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import ServiceWorkerRegister from '@/components/pwa/ServiceWorkerRegister';
import GlobalInstallBanner from '@/components/pwa/GlobalInstallBanner';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: {
    default: 'Burkina Ferme | Gestion agricole et élevage au Burkina Faso',
    template: '%s | Burkina Ferme',
  },
  description:
    'La plateforme SaaS tout-en-un pour gérer votre exploitation agricole et d’élevage au Burkina Faso. Fonctionne hors ligne.',
  keywords: [
    'gestion agricole',
    'élevage',
    'aviculture',
    'SaaS Burkina Faso',
    'PWA agricole',
    'gestion de ferme',
  ],
  authors: [{ name: 'Burkina Ferme' }],
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Burkina Ferme',
  },
  icons: {
    icon: '/icons/icon-192.png',
    apple: '/icons/apple-touch-icon.png',
  },
  openGraph: {
    title: 'Burkina Ferme | Gérez votre ferme, récoltez plus !',
    description: 'La plateforme tout-en-un pour l’agriculture et l’élevage au Burkina Faso.',
    type: 'website',
    locale: 'fr_BF',
  },
};

export const viewport: Viewport = {
  themeColor: '#047857',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" data-scroll-behavior="smooth">
      <head>
        <link rel="icon" href="/icons/icon-192.png" />
        <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />
      </head>
      <body className={`${inter.className} antialiased`}>
        {children}
        <ServiceWorkerRegister />
        <GlobalInstallBanner />
      </body>
    </html>
  );
}