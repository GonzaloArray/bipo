'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useApp } from '@/components/Providers';

const VIEWS = [
  {
    id: 'box',
    label: 'Caja Kraft AR',
    src: '/images/bipo-packaging.jpg',
    cap: 'Caja kraft Edición Inicial 01 serigrafiada con sello Industria Argentina + cajita Bipo.',
  },
  {
    id: 'desk',
    label: 'En escritorio',
    src: '/images/bipo-hero.jpg',
    cap: 'Diseño limpio de 68 × 54 × 28 mm: un solo botón celeste lateral y oreja USB-C.',
  },
  {
    id: 'parts',
    label: 'Despiece',
    src: '/images/bipo-parts.jpg',
    cap: 'Electrónica verificada ESP32-S3 N16R8 + pantalla IPS + audio I2S + carcasa PLA+.',
  },
];

export function PreventaClient() {
  const { addItem, openCart } = useApp();
  const [view, setView] = useState(VIEWS[0]!);

  return (
    <section className="py-14">
      <div className="bipo-container grid items-start gap-12 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="overflow-hidden rounded-2xl border" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
          <div className="flex gap-2 border-b p-4" style={{ borderColor: 'var(--border)' }}>
            {VIEWS.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setView(v)}
                className="cursor-pointer rounded-full border px-3.5 py-1 text-xs font-medium"
                style={{
                  background: view.id === v.id ? 'var(--fg)' : 'transparent',
                  color: view.id === v.id ? 'var(--bg)' : 'var(--fg-muted)',
                  borderColor: view.id === v.id ? 'var(--fg)' : 'var(--border-strong)',
                }}
              >
                {v.label}
              </button>
            ))}
          </div>
          <img src={view.src} alt={view.cap} className="aspect-video w-full object-cover" />
          <p className="m-0 p-5 text-sm" style={{ color: 'var(--fg-muted)' }}>
            {view.cap}
          </p>
        </div>

        <div className="flex flex-col gap-6">
          <div className="rounded-2xl border p-7" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
            <span className="font-mono-tech mb-2 block text-xs uppercase tracking-widest" style={{ color: 'var(--accent)' }}>
              Edición Inicial 01 · 7/12 vendidas
            </span>
            <div className="font-mono-tech mb-3 text-4xl font-bold">
              $149.900 <span className="text-sm font-normal" style={{ color: 'var(--fg-muted)' }}>ARS</span>
            </div>
            <p className="m-0 mb-6 text-sm" style={{ color: 'var(--fg-muted)' }}>
              Incluye tu Bipo armado y calibrado en Argentina, cable USB-C trenzado, caja kraft
              numerada y guía de juego para empezar en minutos.
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  addItem({
                    id: 'bipo-edicion-01-n8',
                    name: 'Bipo Edición Inicial 01 (#008/012)',
                    meta: 'Industria Argentina · Armado + Caja kraft',
                    price: 149900,
                  });
                  openCart();
                }}
                className="cursor-pointer rounded-full px-6 py-3 text-sm font-semibold"
                style={{ background: 'var(--accent)', color: 'var(--accent-fg)' }}
              >
                Comprar Unidad #008
              </button>
              <Link
                href="/robot"
                className="rounded-full border px-5 py-3 text-sm font-semibold no-underline"
                style={{ borderColor: 'var(--border-strong)' }}
              >
                Personalizar color
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border p-7" style={{ background: 'var(--bg-2)', borderColor: 'var(--border)' }}>
            <h2 className="font-display m-0 mb-3 text-lg font-black">Qué incluye la caja</h2>
            <ul className="m-0 grid gap-2 pl-5 text-sm" style={{ color: 'var(--fg-muted)' }}>
              <li>Cajita Bipo (68 × 54 × 28 mm, 1 botón + oreja USB-C)</li>
              <li>ESP32-S3 N16R8 + IPS 240×240 + Audio I2S calibrado</li>
              <li>Cable USB-C trenzado + caja kraft serigrafiada Industria Argentina</li>
              <li>Acceso libre a Bipo Center para personalizar voz, juegos y actualizaciones</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
