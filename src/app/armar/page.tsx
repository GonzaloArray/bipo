import type { Metadata } from 'next';
import Link from 'next/link';
import { BuildGuideClient } from '@/components/BuildGuideClient';
import { JsonLd } from '@/components/JsonLd';
import { BUILD_STEPS, SITE_URL } from '@/lib/catalog';

export const metadata: Metadata = {
  title: 'Cómo armar tu Bipo — 6 pasos súper fáciles para chicos y familias',
  description:
    'Guía paso a paso sin palabras difíciles para construir tu primer robot amigo en casa. Abrí la caja de herramientas, seguí los 6 pasos y dale vida a Bipo.',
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
                { '@type': 'ListItem', position: 2, name: 'Cómo se arma', item: `${SITE_URL}/armar` },
              ],
            },
            {
              '@type': 'HowTo',
              name: 'Cómo armar tu primer robot Bipo en 6 pasos simples',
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
            <span>Cómo se arma</span>
          </nav>
          <h1 className="font-display m-0 mb-3 text-4xl font-extrabold tracking-tight sm:text-5xl">
            Armá tu primer robot en 6 pasos.
          </h1>
          <p className="m-0 max-w-2xl text-base" style={{ color: 'var(--fg-muted)' }}>
            Sin palabras difíciles ni cuentas raras. Seguí cada misión a tu ritmo, marcá lo que ya
            hiciste y en menos de una tarde tu Bipo va a estar charlando con vos.
          </p>
        </div>
      </section>

      <BuildGuideClient />
    </>
  );
}
