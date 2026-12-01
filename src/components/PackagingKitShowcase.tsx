'use client';

import Link from 'next/link';
import { ArrowRight, Box, Wrench } from 'lucide-react';
import { useState } from 'react';
import { Reveal } from './Reveal';

const PACKAGING_VIEWS = [
  {
    id: 'box',
    label: 'La caja del kit',
    icon: Box,
    src: '/images/packaging-kit-box.jpg',
    alt: 'Packaging kraft de Bipo presentado como kit de herramientas para crear tu primer robot junto al Bipo armado',
    caption: 'Caja kraft rígida Industria Argentina · Pensada para regalar, guardar tus herramientas y abrir en familia.',
  },
  {
    id: 'open',
    label: 'Adentro del maletín',
    icon: Wrench,
    src: '/images/packaging-kit-open.jpg',
    alt: 'Interior abierto del kit de herramientas Bipo con piezas reales pre-soldadas, carcasa 3D, botón único, destornillador, cable USB-C y guía paso a paso',
    caption: 'Compartimentos ordenados con cada pieza identificada, destornillador incluido y guía visual paso a paso.',
  },
] as const;

const KIT_ITEMS = [
  {
    num: '01',
    title: 'Carcasa 3D + botón único',
    desc: 'Frente y dorso impresos en Argentina con puerto USB-C interno y 1 solo botón táctil lateral.',
  },
  {
    num: '02',
    title: 'Electrónica real sin soldar',
    desc: 'Cerebro ESP32-S3, visor OLED de ojos expresivos, micrófono y parlante ya preparados para encastrar.',
  },
  {
    num: '03',
    title: 'Herramientas incluidas',
    desc: 'Destornillador de precisión apto para chicos, 4 tornillos M2 y cable USB-C trenzado listo para usar.',
  },
  {
    num: '04',
    title: 'Guía visual en español',
    desc: 'Manual ilustrado paso a paso para construir tu primer robot en menos de 45 minutos, sin saber nada previo.',
  },
];

interface PackagingKitShowcaseProps {
  compact?: boolean;
}

export function PackagingKitShowcase({ compact = false }: PackagingKitShowcaseProps) {
  const [viewId, setViewId] = useState<'box' | 'open'>('box');
  const activeView = PACKAGING_VIEWS.find((v) => v.id === viewId) ?? PACKAGING_VIEWS[0];

  return (
    <section
      id="packaging"
      className={`border-b ${compact ? 'py-16' : 'py-20 md:py-24'}`}
      style={{ borderColor: 'var(--border)', background: 'var(--bg)' }}
      aria-label="Packaging — Kit de herramientas para crear tu primer robot"
    >
      <div className="bipo-container">
        <Reveal className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span
              className="font-mono-tech mb-2.5 block text-xs uppercase tracking-widest"
              style={{ color: 'var(--accent)' }}
            >
              El packaging · Kit de herramientas
            </span>
            <h2 className="font-display m-0 text-3xl font-extrabold leading-[1.06] tracking-tight sm:text-5xl">
              Tu primer kit de herramientas para crear un robot real.
            </h2>
          </div>

          <div
            className="inline-flex self-start rounded-full border p-1 md:self-auto"
            style={{ borderColor: 'var(--border-strong)', background: 'var(--bg-2)' }}
            role="tablist"
            aria-label="Vistas del packaging de Bipo"
          >
            {PACKAGING_VIEWS.map((view) => {
              const Icon = view.icon;
              const isSelected = view.id === viewId;
              return (
                <button
                  key={view.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setViewId(view.id)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors"
                  style={{
                    background: isSelected ? 'var(--fg)' : 'transparent',
                    color: isSelected ? 'var(--bg)' : 'var(--fg-muted)',
                  }}
                >
                  <Icon size={13} />
                  {view.label}
                </button>
              );
            })}
          </div>
        </Reveal>

        <div className="grid items-stretch gap-8 lg:grid-cols-[1.22fr_0.78fr]">
          {/* Packaging Visual Frame */}
          <Reveal className="flex flex-col">
            <div
              className="flex flex-1 flex-col overflow-hidden border"
              style={{ borderColor: 'var(--border)', background: 'var(--bg-2)' }}
            >
              <div className="relative min-h-[340px] w-full flex-1 overflow-hidden bg-[#121316]">
                <img
                  src={activeView.src}
                  alt={activeView.alt}
                  className="h-full w-full object-cover transition-transform duration-500"
                />
                <div className="pointer-events-none absolute right-4 bottom-4 left-4 flex flex-wrap items-center justify-between gap-2">
                  <span
                    className="font-mono-tech px-2.5 py-1 text-[10px] font-semibold uppercase tracking-widest backdrop-blur-md"
                    style={{ background: 'rgba(11,12,14,0.74)', color: '#f5f3ee' }}
                  >
                    Kit de herramientas · Industria Argentina
                  </span>
                  <span
                    className="font-mono-tech px-2.5 py-1 text-[10px] font-semibold uppercase tracking-widest backdrop-blur-md"
                    style={{ background: 'rgba(108,200,255,0.9)', color: '#0b141c' }}
                  >
                    Desde $64.900 ARS
                  </span>
                </div>
              </div>

              <div
                className="flex flex-wrap items-center justify-between gap-3 border-t px-5 py-3.5 text-xs"
                style={{ borderColor: 'var(--border)', color: 'var(--fg-muted)' }}
              >
                <span>{activeView.caption}</span>
                <button
                  type="button"
                  onClick={() => setViewId((prev) => (prev === 'box' ? 'open' : 'box'))}
                  className="font-mono-tech cursor-pointer border-0 bg-transparent p-0 text-[11px] font-semibold uppercase tracking-wider underline-offset-4 hover:underline"
                  style={{ color: 'var(--accent)' }}
                >
                  {viewId === 'box' ? 'Ver adentro de la caja →' : 'Ver caja cerrada →'}
                </button>
              </div>
            </div>
          </Reveal>

          {/* What's Inside the Toolkit */}
          <Reveal delay={90} className="flex flex-col justify-between gap-6">
            <div>
              <p className="m-0 mb-6 text-sm leading-relaxed sm:text-base" style={{ color: 'var(--fg-muted)' }}>
                No viene sellado como un juguete descartable: llega como una{' '}
                <strong style={{ color: 'var(--fg)' }}>caja de herramientas pensada para aprender</strong>.
                Abrís la tapa, encontrás cada componente real en su lugar y en una tarde construyen
                su primer robot con inteligencia artificial.
              </p>

              <div className="border-t" style={{ borderColor: 'var(--border)' }}>
                {KIT_ITEMS.map((item) => (
                  <div
                    key={item.num}
                    className="grid grid-cols-[2rem_1fr] gap-3 border-b py-3.5"
                    style={{ borderColor: 'var(--border)' }}
                  >
                    <span
                      className="font-mono-tech pt-0.5 text-xs font-bold"
                      style={{ color: 'var(--accent)' }}
                    >
                      {item.num}
                    </span>
                    <div>
                      <h3 className="font-display m-0 mb-0.5 text-sm font-bold">{item.title}</h3>
                      <p className="m-0 text-xs leading-relaxed" style={{ color: 'var(--fg-muted)' }}>
                        {item.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/robot"
                className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-semibold no-underline transition-transform hover:-translate-y-0.5 sm:text-sm"
                style={{ background: 'var(--fg)', color: 'var(--bg)' }}
              >
                Elegir mi Kit Bipo <ArrowRight size={14} />
              </Link>
              <Link
                href="/armar"
                className="inline-flex items-center gap-1.5 rounded-full border px-5 py-3 text-xs font-semibold no-underline transition-colors sm:text-sm"
                style={{ borderColor: 'var(--border-strong)', color: 'var(--fg)' }}
              >
                Ver guía paso a paso
              </Link>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
