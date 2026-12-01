import type { Metadata } from 'next';
import Link from 'next/link';
import { JsonLd } from '@/components/JsonLd';
import { SumanosClient } from '@/components/SumanosClient';
import { SITE_URL } from '@/lib/catalog';

export const metadata: Metadata = {
  title: 'Bipo × Sumanos AI — Poné tu agente de Sumanos en tu Bipo físico',
  description:
    'Dale cuerpo físico a tu bot de Sumanos (app.sumanos.com) adentro de la cajita Bipo. Conectalo por MCP vía la oreja USB-C y hablale con un solo botón.',
  alternates: { canonical: '/sumanos' },
};

export default function SumanosPage() {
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
                { '@type': 'ListItem', position: 2, name: 'Sumanos AI', item: `${SITE_URL}/sumanos` },
              ],
            },
            {
              '@type': 'SoftwareApplication',
              name: 'Bipo × Sumanos MCP Bridge',
              applicationCategory: 'BusinessApplication',
              operatingSystem: 'ESP32-S3 / Web Serial',
              description:
                'Integración nativa para conectar agentes de Sumanos al robot físico de escritorio Bipo.',
            },
          ],
        }}
      />

      <section className="border-b py-12" style={{ borderColor: 'var(--border)' }}>
        <div className="bipo-container">
          <nav className="font-mono-tech mb-4 flex gap-2 text-xs" style={{ color: 'var(--fg-muted)' }}>
            <Link href="/" className="no-underline hover:underline">Inicio</Link>
            <span>/</span>
            <span>Sumanos AI</span>
          </nav>
          <h1 className="font-display m-0 mb-3 text-4xl font-black tracking-tight sm:text-5xl">
            Dale cuerpo físico a tu agente de Sumanos.
          </h1>
          <p className="m-0 max-w-2xl text-base" style={{ color: 'var(--fg-muted)' }}>
            El bot que ya responde por tu negocio en <strong>Sumanos</strong> ahora vive sobre tu
            escritorio. Tocá el botón lateral y hablá con tus ventas, agenda u operaciones al instante.
          </p>
        </div>
      </section>

      <SumanosClient />
    </>
  );
}
