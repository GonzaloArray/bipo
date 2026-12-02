import type { Metadata } from 'next';
import { Inter, JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import type { ReactNode } from 'react';
import { CartDrawer } from '@/components/CartDrawer';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { Providers } from '@/components/Providers';
import { SITE_URL } from '@/lib/catalog';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-display',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['500', '600'],
  variable: '--font-mono',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'bipo — Juego didáctico para armar tu primer robot con IA · Argentina',
    template: '%s | bipo Argentina',
  },
  description:
    'El juego didáctico para que chicos y familias armen su primer robot real con inteligencia artificial en casa. Sin soldaduras, sin experiencia previa, sin redes ni cámara.',
  alternates: {
    canonical: '/',
    languages: { 'es-AR': '/' },
  },
  openGraph: {
    type: 'website',
    locale: 'es_AR',
    siteName: 'Bipo Argentina',
    images: ['/images/packaging-kit-box.jpg', '/images/card-bipo.png'],
  },
  twitter: {
    card: 'summary_large_image',
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="es-AR"
      data-theme="light"
      suppressHydrationWarning
      className={`${plusJakarta.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body>
        <Providers>
          <Header />
          <main id="main-content">{children}</main>
          <Footer />
          <CartDrawer />
        </Providers>
      </body>
    </html>
  );
}
