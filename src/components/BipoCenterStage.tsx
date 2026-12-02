'use client';

import { Download } from 'lucide-react';
import { useState } from 'react';
import { Bipo3DStage, type BipoPartId } from './Bipo3DStage';

export function BipoCenterStage() {
  const [exploded, setExploded] = useState(false);
  const [focusPart, setFocusPart] = useState<BipoPartId | null>(null);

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

        {/* Grounded 3D Bipo resting on a table */}
        <div className="hero-fade-3 relative mx-auto w-full max-w-[760px]">
          <Bipo3DStage
            shell="hueso"
            buttonColor="celeste"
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

        <div className="hero-fade-4 mt-2 flex justify-center">
          <a
            href="/downloads/bipo-mapa-de-armado.pdf"
            download="bipo-mapa-de-armado.pdf"
            className="inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold no-underline transition-transform hover:-translate-y-0.5"
            style={{ background: 'var(--fg)', color: 'var(--bg)' }}
          >
            <Download size={16} />
            Descargar mapa de pasos (PDF)
          </a>
        </div>
      </div>
    </section>
  );
}
