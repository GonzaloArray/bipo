'use client';

import Link from 'next/link';
import { ArrowRight, Layers } from 'lucide-react';
import { useState } from 'react';
import { SHELL_COLORS } from '@/lib/catalog';
import { Bipo3DStage, type BipoPartId } from './Bipo3DStage';

const PART_CAPTIONS: Record<BipoPartId, string> = {
  ojos: 'Sus ojitos · Una pantallita llena de gestos simpáticos, sin redes ni videos · Tocá para armarlo',
  cerebro: 'Su cerebro · Escucha tus preguntas, piensa rápido y te responde en voz alta · Tocá para armarlo',
  oreja: 'Su enchufe escondido · Adentro del costado, se conecta igual que un cargador · Tocá para armarlo',
  audio: 'Su oído y su voz · Te escucha solo cuando apretás el botón y te habla clarito · Tocá para armarlo',
  boton: 'Su botón mágico · Un solo toque para charlar, preguntar o jugar · Tocá para armarlo',
  carcasa: 'Su casita de colores · Suave, resistente y la podés imprimir en 3D gratis · Tocá para armarlo',
};

export function BipoCenterStage() {
  const [shell, setShell] = useState('hueso');
  const [exploded, setExploded] = useState(false);
  const [focusPart, setFocusPart] = useState<BipoPartId | null>(null);

  const caption = exploded
    ? focusPart
      ? PART_CAPTIONS[focusPart]
      : '¡Mirá cómo es Bipo por dentro! · Tocá otra vez para volver a armarlo'
    : 'Tocá a Bipo para abrirlo y ver sus piecitas · Movelo para girarlo';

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
          Tu primera caja de herramientas para crear un robot amigo de verdad. No hace falta saber
          nada de compus: abrís la caja, armás tus piecitas paso a paso y ¡a jugar hablando!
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
              {exploded ? 'Volver a armar' : 'Abrir por dentro'}
            </button>

            <Link
              href="/robot"
              className="inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-semibold no-underline transition-transform hover:-translate-y-0.5"
              style={{ background: 'var(--fg)', color: 'var(--bg)' }}
            >
              Armar mi Bipo <ArrowRight size={15} />
            </Link>
          </div>

          <span className="text-xs" style={{ color: 'var(--fg-muted)' }}>
            Pensado para chicos y familias · Guía con dibujos gratis · Kits desde $64.900 en Argentina
          </span>
        </div>
      </div>
    </section>
  );
}
