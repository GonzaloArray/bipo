'use client';

import { useState } from 'react';
import { SHELL_COLORS } from '@/lib/catalog';
import { BipoCajitaCanvas } from './BipoCajitaCanvas';

const HERO_SWATCHES = SHELL_COLORS.slice(0, 4);
const TAP_CYCLE = ['feliz', 'escucha', 'risa', 'reposo'] as const;

export function BipoFaceEmblem() {
  const [shell, setShell] = useState('hueso');
  const [moodIndex, setMoodIndex] = useState(3);

  const activeShell = HERO_SWATCHES.find((s) => s.id === shell) ?? HERO_SWATCHES[0]!;
  const mood = TAP_CYCLE[moodIndex] ?? 'reposo';

  const handleTap = () => {
    setMoodIndex((prev) => (prev + 1) % TAP_CYCLE.length);
  };

  return (
    <div
      className="flex flex-col items-center rounded-[2rem] border p-5 sm:p-6"
      style={{ background: 'var(--stage-bg)', borderColor: 'var(--border)' }}
    >
      <div
        className="font-mono-tech flex w-full items-center justify-between text-[11px] uppercase tracking-wider"
        style={{ color: 'var(--fg-muted)' }}
      >
        <span>{activeShell.name}</span>
        <span>Tocá para probar</span>
      </div>

      <BipoCajitaCanvas
        compact
        state={{
          shell,
          buttonColor: shell === 'celeste' ? 'hueso' : 'celeste',
          mood,
          screenMode: 'ojos',
          badgeText: 'BIPO · AR',
        }}
        onTap={handleTap}
      />

      <div className="mt-1 flex w-full items-center justify-between gap-3 border-t pt-3.5" style={{ borderColor: 'var(--border)' }}>
        <div className="flex items-center gap-2" role="group" aria-label="Cambiar acabado de Bipo">
          {HERO_SWATCHES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setShell(c.id)}
              title={c.name}
              aria-label={`Ver Bipo en ${c.name}`}
              className="h-6 w-6 cursor-pointer rounded-full p-0.5 transition-transform hover:scale-105"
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
        <span className="font-mono-tech text-[11px] tracking-wide" style={{ color: 'var(--fg-muted)' }}>
          Oreja USB-C · 1 botón
        </span>
      </div>
    </div>
  );
}
