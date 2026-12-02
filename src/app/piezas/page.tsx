import type { Metadata } from 'next';
import Link from 'next/link';
import { JsonLd } from '@/components/JsonLd';
import { PartsStoreClient } from '@/components/PartsStoreClient';
import { COMPONENTS_CATALOG, SITE_URL } from '@/lib/catalog';

export const metadata: Metadata = {
  title: 'Módulos y repuestos de Bipo — Armá tu primer robot con IA en Argentina',
  description:
    'Conocé cada módulo real que integra Bipo: cerebro IA, pantalla de expresiones, micrófono, audio y carcasa. Comprá repuestos sueltos o el combo de 6 módulos con 10% OFF.',
  alternates: { canonical: '/piezas' },
};

export default function PiezasPage() {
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
                { '@type': 'ListItem', position: 2, name: 'Piezas', item: `${SITE_URL}/piezas` },
              ],
            },
            {
              '@type': 'ItemList',
              name: 'Catálogo de componentes Bipo Industria Argentina',
              itemListElement: COMPONENTS_CATALOG.map((item, idx) => ({
                '@type': 'ListItem',
                position: idx + 1,
                item: {
                  '@type': 'Product',
                  name: item.name,
                  sku: item.code,
                  description: item.desc,
                  offers: {
                    '@type': 'Offer',
                    priceCurrency: 'ARS',
                    price: String(item.price),
                    availability: 'https://schema.org/InStock',
                  },
                },
              })),
            },
          ],
        }}
      />

      <section className="border-b py-12" style={{ borderColor: 'var(--border)' }}>
        <div className="bipo-container">
          <nav className="font-mono-tech mb-4 flex gap-2 text-xs" style={{ color: 'var(--fg-muted)' }}>
            <Link href="/" className="no-underline hover:underline">Inicio</Link>
            <span>/</span>
            <span>Piezas</span>
          </nav>
          <h1 className="font-display m-0 mb-3 text-4xl font-extrabold tracking-tight sm:text-5xl">
            Módulos y repuestos de Bipo.
          </h1>
          <p className="m-0 max-w-2xl text-base" style={{ color: 'var(--fg-muted)' }}>
            Transparencia total en cada componente: conocé qué función cumple cada módulo de tu
            robot con IA, sumá repuestos individuales o cargá el combo de 6 módulos con 10% OFF.
          </p>
        </div>
      </section>

      <PartsStoreClient />
    </>
  );
}
