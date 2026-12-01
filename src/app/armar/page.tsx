import type { Metadata } from 'next';
import Link from 'next/link';
import { BuildGuideClient } from '@/components/BuildGuideClient';
import { JsonLd } from '@/components/JsonLd';
import { BUILD_STEPS, SITE_URL } from '@/lib/catalog';

export const metadata: Metadata = {
  title: 'Guía DIY — Cómo armar tu robot Bipo ESP32-S3 N16R8 pin por pin',
  description:
    'Tabla de pines GPIO verificada y checklist paso a paso para armar el robot de escritorio Bipo con ESP32-S3 N16R8, pantalla ST7789 240×240, INMP441 y MAX98357A.',
  alternates: { canonical: '/armar' },
};

export default function ArmarPage() {
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Inicio', item: SITE_URL },
                { '@type': 'ListItem', position: 2, name: 'Guía DIY', item: `${SITE_URL}/armar` },
              ],
            },
            {
              '@type': 'HowTo',
              name: 'Cómo armar tu robot de escritorio Bipo sobre ESP32-S3 N16R8',
              totalTime: 'PT45M',
              step: BUILD_STEPS.map((s) => ({ '@type': 'HowToStep', name: s.title, text: s.desc })),
            },
          ],
        }}
      />

      <section className="border-b py-12" style={{ borderColor: 'var(--border)' }}>
        <div className="bipo-container">
          <nav className="font-mono-tech mb-4 flex gap-2 text-xs" style={{ color: 'var(--fg-muted)' }}>
            <Link href="/" className="no-underline hover:underline">Inicio</Link>
            <span>/</span>
            <span>Guía DIY</span>
          </nav>
          <h1 className="font-display m-0 mb-3 text-4xl font-black tracking-tight sm:text-5xl">
            Guía de armado pin por pin.
          </h1>
          <p className="m-0 max-w-2xl text-base" style={{ color: 'var(--fg-muted)' }}>
            Pantalla y micrófono a <code>3V3</code>, amplificador a <code>5V</code> y tierra común{' '}
            <code>GND</code>. Un solo botón en <code>GPIO 0</code> y datos/carga en la oreja USB-C.
          </p>
        </div>
      </section>

      <BuildGuideClient />
    </>
  );
}
