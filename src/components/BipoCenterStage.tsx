'use client';

import Link from 'next/link';
import { ArrowRight, Layers } from 'lucide-react';
import { useState } from 'react';
import { SHELL_COLORS } from '@/lib/catalog';
import { Bipo3DStage, type BipoPartId } from './Bipo3DStage';

const PART_CAPTIONS: Record<BipoPartId, string> = {
  ojos: 'Pantalla de expresiones · Gestos animados y modos de estudio, sin redes ni videos · Tocá para armarlo',
  cerebro: 'Módulo Cerebro IA · Escucha preguntas, piensa con IA y responde en voz alta · Tocá para armarlo',
  oreja: 'Puerto USB-C lateral · Embutido en el costado para enchufarlo igual que un cargador · Tocá para armarlo',
  audio: 'Micrófono y parlante · Solo escucha al presionar el botón físico y habla con voz clara · Tocá para armarlo',
  boton: 'Botón lateral único · Un solo control físico para conversar, preguntar y jugar · Tocá para armarlo',
  carcasa: 'Carcasa modular · Bordes suaves, resistente y con archivos 3D abiertos para imprimir · Tocá para armarlo',
};

export function BipoCenterStage() {
  const [shell, setShell] = useState('hueso');
  const [exploded, setExploded] = useState(false);
  const [focusPart, setFocusPart] = useState<BipoPartId | null>(null);

  const caption = exploded
    ? focusPart
      ? PART_CAPTIONS[focusPart]
      : 'Así es Bipo por dentro · Tocá otra vez para volver a armarlo'
    : 'Tocá a Bipo para ver sus módulos por dentro · Arrastralo para girarlo';

  return (
    <section className="relative overflow-hidden pt-10 pb-8 md:pt-14 md:pb-10">
      <div className="bipo-hero-spotlight" aria-hidden="true" />

      <div className="bipo-container relative z-10 flex flex-col items-center text-center">
        <span
          className="hero-fade-1 font-mono-tech mb-3 inline-flex items-center rounded-full border px-3.5 py-1 text-[11px] font-semibold uppercase tracking-widest"
          style={{ borderColor: 'var(--border-strong)', background: 'var(--bg-2)', color: 'var(--accent)' }}
        >
          Juego didáctico · Armá tu primer robot con IA
        </span>

        <h1 className="hero-fade-1 font-display m-0 mb-3 max-w-3xl text-5xl font-extrabold leading-[0.98] tracking-[-0.035em] sm:text-7xl lg:text-[5rem]">
          Hola, soy <span style={{ color: 'var(--accent)' }}>bipo</span>.
        </h1>

        <p
          className="hero-fade-2 m-0 mb-2 max-w-[56ch] text-base leading-relaxed sm:text-xl"
          style={{ color: 'var(--fg-muted)' }}
        >
          El kit didáctico para armar tu primer robot real con inteligencia artificial en casa.
          Pensado para que chicos y familias aprendan jugando paso a paso — sin soldaduras, sin
          conocimientos previos y lejos de las redes sociales.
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
              {exploded ? 'Volver a armar' : 'Ver por dentro'}
            </button>

            <Link
              href={`/robot?shell=${shell}`}
              className="inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-semibold no-underline transition-transform hover:-translate-y-0.5"
              style={{ background: 'var(--fg)', color: 'var(--bg)' }}
            >
              Elegir mi Kit Bipo <ArrowRight size={15} />
            </Link>
          </div>

          <span className="text-xs" style={{ color: 'var(--fg-muted)' }}>
            Juego didáctico +6 años y público general · Envío gratis desde $60.000 · Mercado Pago en Argentina
          </span>
        </div>
      </div>
    </section>
  );
}
