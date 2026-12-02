import type { Metadata } from 'next';
import Link from 'next/link';
import { BuildGuideClient } from '@/components/BuildGuideClient';
import { JsonLd } from '@/components/JsonLd';
import { BUILD_STEPS, SITE_URL } from '@/lib/catalog';

export const metadata: Metadata = {
  title: 'Cómo armar tu primer robot con IA — Guía didáctica en 6 pasos',
  description:
    'Guía visual paso a paso pensada como juego didáctico para que chicos y familias armen su primer robot con inteligencia artificial en casa, sin soldaduras.',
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
            Armá tu primer robot con IA en 6 pasos.
          </h1>
          <p className="m-0 max-w-2xl text-base" style={{ color: 'var(--fg-muted)' }}>
            Una experiencia didáctica clara y divertida para hacer en familia o por tu cuenta.
            Seguí el mapa paso a paso, marcá cada etapa y en menos de una hora tu Bipo estará listo
            para conversar.
          </p>
        </div>
      </section>

      <BuildGuideClient />
    </>
  );
}
