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

        {/* PWA early init : capte beforeinstallprompt AVANT React */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function(){
                if (typeof window === 'undefined' || window.__pwaInit) return;
                window.__pwaInit = true;
                window.__deferredPrompt = null;
                window.addEventListener('beforeinstallprompt', function(e){
                  e.preventDefault();
                  window.__deferredPrompt = e;
                  window.dispatchEvent(new Event('pwa-install-available'));
                  console.log('[PWA] beforeinstallprompt capture (early) !');
                });
                window.addEventListener('appinstalled', function(){
                  localStorage.setItem('pwa-installed', '1');
                  window.dispatchEvent(new Event('pwa-installed'));
                });
              })();
            `,
          }}
        />
        <link rel="icon" href="/icons/favicon.ico" sizes="any" />
        <link rel="icon" type="image/png" sizes="32x32" href="/icons/icon-32.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/icons/icon-16.png" />
        <link rel="apple-touch-icon" sizes="180x180" href="/icons/apple-touch-icon.png" />
        <link rel="apple-touch-startup-image" href="/splash/1290x2796.png" media="(device-width: 430px) and (device-height: 932px) and (-webkit-device-pixel-ratio: 3)" />
        <link rel="apple-touch-startup-image" href="/splash/1179x2556.png" media="(device-width: 393px) and (device-height: 852px) and (-webkit-device-pixel-ratio: 3)" />
        <link rel="apple-touch-startup-image" href="/splash/1284x2778.png" media="(device-width: 428px) and (device-height: 926px) and (-webkit-device-pixel-ratio: 3)" />
        <link rel="apple-touch-startup-image" href="/splash/1170x2532.png" media="(device-width: 390px) and (device-height: 844px) and (-webkit-device-pixel-ratio: 3)" />
        <link rel="apple-touch-startup-image" href="/splash/1125x2436.png" media="(device-width: 375px) and (device-height: 812px) and (-webkit-device-pixel-ratio: 3)" />
        <link rel="apple-touch-startup-image" href="/splash/828x1792.png" media="(device-width: 414px) and (device-height: 896px) and (-webkit-device-pixel-ratio: 2)" />
        <link rel="apple-touch-startup-image" href="/splash/1242x2208.png" media="(device-width: 414px) and (device-height: 736px) and (-webkit-device-pixel-ratio: 3)" />
        <link rel="apple-touch-startup-image" href="/splash/750x1334.png" media="(device-width: 375px) and (device-height: 667px) and (-webkit-device-pixel-ratio: 2)" />
        <link rel="apple-touch-startup-image" href="/splash/2048x2732.png" media="(device-width: 1024px) and (device-height: 1366px) and (-webkit-device-pixel-ratio: 2)" />
        <link rel="apple-touch-startup-image" href="/splash/1620x2160.png" media="(device-width: 810px) and (device-height: 1080px) and (-webkit-device-pixel-ratio: 2)" />
        <link rel="apple-touch-startup-image" href="/splash/1640x2360.png" media="(device-width: 820px) and (device-height: 1180px) and (-webkit-device-pixel-ratio: 2)" />
      </head>
      <body className={`${inter.className} antialiased`}>
        {children}
        <ServiceWorkerRegister />
        <GlobalInstallBanner />
      </body>
    </html>
  );
}