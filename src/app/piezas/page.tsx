import type { Metadata } from 'next';
import Link from 'next/link';
import { JsonLd } from '@/components/JsonLd';
import { PartsStoreClient } from '@/components/PartsStoreClient';
import { COMPONENTS_CATALOG, SITE_URL } from '@/lib/catalog';

export const metadata: Metadata = {
  title: 'Tienda de Piezas — ESP32-S3 N16R8, ST7789, INMP441, MAX98357A y Carcasa 3D',
  description:
    'Componentes electrónicos verificados con stock en Argentina para armar tu robot Bipo: ESP32-S3 N16R8, IPS ST7789, módulos I2S con pines soldados y carcasa PLA+ con oreja USB-C.',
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
          <h1 className="font-display m-0 mb-3 text-4xl font-black tracking-tight sm:text-5xl">
            Componentes verificados, stock en Argentina.
          </h1>
          <p className="m-0 max-w-2xl text-base" style={{ color: 'var(--fg-muted)' }}>
            Cada placa, pantalla y módulo I2S está probado con nuestro firmware antes de despacharse.
            Llevá una pieza puntual o el kit completo con 10% OFF automático.
          </p>
        </div>
      </section>

      <PartsStoreClient />
    </>
  );
}
