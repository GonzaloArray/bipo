import type { Metadata } from 'next';
import Link from 'next/link';
import { CenterClient } from '@/components/CenterClient';
import { JsonLd } from '@/components/JsonLd';
import { SITE_URL } from '@/lib/catalog';

export const metadata: Metadata = {
  title: 'La voz de Bipo — Probá cómo habla y elegí su nombre',
  description:
    'Hacelo hablar ahora mismo, elegí su nombre y su personalidad, y activá las reglas de tranquilidad para jugar en casa.',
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
            Elegí el nombre y la voz de tu Bipo.
          </h1>
          <p className="m-0 max-w-2xl text-base" style={{ color: 'var(--fg-muted)' }}>
            Probá ahora mismo cómo contesta preguntas, elegí si lo querés juguetón o curioso y
            enchufalo con su cable del costado para guardar sus nuevas ideas.
          </p>
        </div>
      </section>
      <CenterClient />
    </>
  );
}
