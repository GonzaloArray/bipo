import type { Metadata } from 'next';
import Link from 'next/link';
import { CenterClient } from '@/components/CenterClient';
import { JsonLd } from '@/components/JsonLd';
import { SITE_URL } from '@/lib/catalog';

export const metadata: Metadata = {
  title: 'Bipo Center — Personalizá la voz, personalidad y reglas en casa',
  description:
    'Probá en vivo cómo responde Bipo, configurá su nombre, rango de edad, Wi-Fi y reglas de seguridad parental directamente desde el navegador por USB-C.',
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
            Personalizá cómo aprende y responde Bipo.
          </h1>
          <p className="m-0 max-w-2xl text-base" style={{ color: 'var(--fg-muted)' }}>
            Probá ahora mismo el simulador de respuestas, definí la edad recomendada y las reglas
            de tranquilidad para casa, y guardá todo en tu robot conectándolo por USB-C.
          </p>
        </div>
      </section>
      <CenterClient />
    </>
  );
}
