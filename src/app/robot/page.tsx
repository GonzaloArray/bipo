import type { Metadata } from 'next';
import Link from 'next/link';
import { JsonLd } from '@/components/JsonLd';
import { PackagingKitShowcase } from '@/components/PackagingKitShowcase';
import { RobotConfiguratorClient } from '@/components/RobotConfiguratorClient';
import { SITE_URL } from '@/lib/catalog';

export const metadata: Metadata = {
  title: 'Elegir Kit Bipo — Configurá colores y armá tu primer robot con IA',
  description:
    'Personalizá tu Bipo en 3D: elegí color de carcasa, botón lateral, probá sus expresiones y comprá tu kit didáctico para armar tu primer robot con IA en casa.',
  alternates: { canonical: '/robot' },
};

export default function RobotPage() {
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Inicio', item: SITE_URL },
            { '@type': 'ListItem', position: 2, name: 'Comprar Bipo', item: `${SITE_URL}/robot` },
          ],
        }}
      />
      <section className="border-b py-12" style={{ borderColor: 'var(--border)' }}>
        <div className="bipo-container">
          <nav className="font-mono-tech mb-4 flex gap-2 text-xs" style={{ color: 'var(--fg-muted)' }}>
            <Link href="/" className="no-underline hover:underline">Inicio</Link>
            <span>/</span>
            <span>Kit Bipo</span>
          </nav>
          <h1 className="font-display m-0 mb-3 text-4xl font-extrabold tracking-tight sm:text-5xl">
            Configurá tu Kit Bipo.
          </h1>
          <p className="m-0 max-w-2xl text-base" style={{ color: 'var(--fg-muted)' }}>
            Elegí el color de la carcasa y del botón lateral, probá sus expresiones en 3D y
            seleccioná si preferís el kit didáctico para armar tu primer robot con IA o recibirlo
            listo para regalar.
          </p>
        </div>
      </section>
      <RobotConfiguratorClient />
      <PackagingKitShowcase compact />
    </>
  );
}
