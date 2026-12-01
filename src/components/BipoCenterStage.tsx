'use client';

import Link from 'next/link';
import { ArrowRight, Layers } from 'lucide-react';
import { useState } from 'react';
import { SHELL_COLORS } from '@/lib/catalog';
import { Bipo3DStage, type BipoPartId } from './Bipo3DStage';

const PART_CAPTIONS: Record<BipoPartId, string> = {
  ojos: 'Sus ojitos · Pantallita segura sin redes ni videos adictivos · Clic para armar',
  cerebro: 'El cerebro · Escucha preguntas, piensa y responde en voz alta · Clic para armar',
  oreja: 'Puerto USB-C interno · Protegido adentro del costado, se enchufa como un cargador · Clic para armar',
  audio: 'Voz y oído · Habla claro y escucha solo cuando apretás el botón · Clic para armar',
  boton: 'Un solo botón · Un toque y ya pueden jugar hablando · Clic para armar',
  carcasa: 'Carcasa 3D abierta · Impresa en Argentina y con planos gratis para imprimir · Clic para armar',
};

export function BipoCenterStage() {
  const [shell, setShell] = useState('hueso');
  const [exploded, setExploded] = useState(false);
  const [focusPart, setFocusPart] = useState<BipoPartId | null>(null);

  const caption = exploded
    ? focusPart
      ? PART_CAPTIONS[focusPart]
      : 'Así es Bipo por dentro · Hacé otro clic para volver a armarlo'
    : 'Hacé clic en Bipo para ver cómo es por dentro · Arrastrá para girarlo';

  return (
    <section className="relative overflow-hidden pt-12 pb-16 md:pt-16 md:pb-24">
      <div className="bipo-hero-spotlight" aria-hidden="true" />

      <div className="bipo-container relative z-10 flex flex-col items-center text-center">
        <h1 className="hero-fade-1 font-display m-0 mb-3 max-w-3xl text-5xl font-extrabold leading-[0.98] tracking-[-0.035em] sm:text-7xl lg:text-[5rem]">
          Hola, soy <span style={{ color: 'var(--accent)' }}>bipo</span>.
        </h1>

        <p
          className="hero-fade-2 m-0 mb-2 max-w-[54ch] text-base leading-relaxed sm:text-xl"
          style={{ color: 'var(--fg-muted)' }}
        >
          El kit de herramientas para crear tu primer robot con inteligencia artificial. Sin saber
          programar ni electrónica: abrís la caja, armás tus piezas paso a paso y aprendés creando.
        </p>

        {/* Grounded 3D Bipo resting on a table: 1 click = explode, next click = assemble */}
        <div className="hero-fade-3 relative mx-auto w-full max-w-[760px]">
          <Bipo3DStage
            shell={shell}
            buttonColor={shell === 'celeste' ? 'hueso' : 'celeste'}
            mood="reposo"
            screenMode="ojos"
            exploded={exploded}
            focusPart={focusPart}
            onToggleExplode={(hitPart) => {
              setExploded((prev) => {
                const next = !prev;
                setFocusPart(next ? hitPart : null);
                return next;
              });
            }}
          />
        </div>

        <p
          className="hero-fade-4 font-mono-tech m-0 mb-6 min-h-[1.25rem] text-xs tracking-wide"
          style={{ color: exploded ? 'var(--accent)' : 'var(--fg-muted)' }}
        >
          {caption}
        </p>

        <div className="hero-fade-5 flex flex-col items-center gap-4">
          <div className="flex flex-wrap items-center justify-center gap-6">
            <div className="flex items-center gap-2.5" role="group" aria-label="Elegí el color de Bipo">
              {SHELL_COLORS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setShell(c.id)}
                  title={c.name}
                  aria-label={`Color ${c.name}`}
                  className="h-6 w-6 cursor-pointer rounded-full p-0.5 transition-transform hover:scale-115"
                  style={{
                    border: c.id === shell ? '2px solid var(--accent)' : '2px solid transparent',
                  }}
                >
                  <span
                    className="block h-full w-full rounded-full border"
                    style={{ background: c.hex, borderColor: 'var(--border-strong)' }}
                  />
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                setExploded((prev) => {
                  const next = !prev;
                  if (!next) setFocusPart(null);
                  return next;
                });
              }}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border px-5 py-3 text-sm font-semibold transition-colors"
              style={{
                borderColor: exploded ? 'var(--accent)' : 'var(--border-strong)',
                background: exploded ? 'var(--accent-soft)' : 'transparent',
                color: exploded ? 'var(--accent)' : 'var(--fg)',
              }}
            >
              <Layers size={15} />
              {exploded ? 'Volver a armar' : 'Desarmar en 3D'}
            </button>

            <Link
              href="/robot"
              className="inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-semibold no-underline transition-transform hover:-translate-y-0.5"
              style={{ background: 'var(--fg)', color: 'var(--bg)' }}
            >
              Elegir mi Kit Bipo <ArrowRight size={15} />
            </Link>
          </div>

          <span className="text-xs" style={{ color: 'var(--fg-muted)' }}>
            Sin conocimientos previos · Guías y planos 3D gratis · Kits desde $64.900 en Argentina
          </span>
        </div>
      </div>
    </section>
  );
}
