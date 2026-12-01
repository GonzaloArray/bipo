import type { Metadata } from 'next';
import Link from 'next/link';
import { JsonLd } from '@/components/JsonLd';
import { PackagingKitShowcase } from '@/components/PackagingKitShowcase';
import { RobotConfiguratorClient } from '@/components/RobotConfiguratorClient';
import { SITE_URL } from '@/lib/catalog';

export const metadata: Metadata = {
  title: 'Kit de Herramientas Bipo — Configurá colores y creá tu primer robot',
  description:
    'Configurá tu Bipo en 3D: elegí color de carcasa, botón único lateral, probá sus expresiones y elegí tu kit de herramientas para construir tu primer robot en casa.',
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
            Armá tu kit de herramientas Bipo.
          </h1>
          <p className="m-0 max-w-2xl text-base" style={{ color: 'var(--fg-muted)' }}>
            Personalizá el color de la carcasa y el botón único en 3D, probá sus gestos y elegí si
            querés recibirlo como kit completo para crear tu primer robot en casa o ya armado.
          </p>
        </div>
      </section>
      <RobotConfiguratorClient />
      <PackagingKitShowcase compact />
    </>
  );
}
