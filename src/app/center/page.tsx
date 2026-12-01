import type { Metadata } from 'next';
import Link from 'next/link';
import { CenterClient } from '@/components/CenterClient';
import { JsonLd } from '@/components/JsonLd';
import { SITE_URL } from '@/lib/catalog';

export const metadata: Metadata = {
  title: 'Bipo Center — Conectá tu Bipo por USB-C y personalizá su voz',
  description:
    'Enchufá la oreja USB-C de tu Bipo en Chrome o Edge para sumarlo al Wi-Fi, elegir su personalidad y actualizar su software sin instalar nada.',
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
            Enchufá la oreja USB-C de tu Bipo a la compu para darle nombre, elegir cómo te habla y
            mantenerlo actualizado directo desde el navegador.
          </p>
        </div>
      </section>
      <CenterClient />
    </>
  );
}
