import type { Metadata } from 'next';
import Link from 'next/link';
import { CenterClient } from '@/components/CenterClient';
import { JsonLd } from '@/components/JsonLd';
import { SITE_URL } from '@/lib/catalog';

export const metadata: Metadata = {
  title: 'Bipo Center — Probá su voz en 3D y configurá tu Bipo por USB-C',
  description:
    'Probá cómo responde Bipo en 3D, ajustá controles para padres y conectá el puerto USB-C interno desde Chrome o Edge para personalizarlo sin instalar nada.',
  alternates: { canonical: '/center' },
};

export default function CenterPage() {
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: 'Bipo Center — Configurador USB-C',
          url: `${SITE_URL}/center`,
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'Chrome, Edge',
        }}
      />
      <section className="border-b py-12" style={{ borderColor: 'var(--border)' }}>
        <div className="bipo-container">
          <nav className="font-mono-tech mb-4 flex gap-2 text-xs" style={{ color: 'var(--fg-muted)' }}>
            <Link href="/" className="no-underline hover:underline">Inicio</Link>
            <span>/</span>
            <span>Bipo Center</span>
          </nav>
          <h1 className="font-display m-0 mb-3 text-4xl font-extrabold tracking-tight sm:text-5xl">
            Bipo Center.
          </h1>
          <p className="m-0 max-w-2xl text-base" style={{ color: 'var(--fg-muted)' }}>
            Probá cómo responde Bipo según la edad y personalidad que elijas, activá controles para
            padres y sincronizalo por el puerto USB-C interno directo desde el navegador.
          </p>
        </div>
      </section>
      <CenterClient />
    </>
  );
}
