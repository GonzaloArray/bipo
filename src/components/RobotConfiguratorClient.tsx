'use client';

import { useEffect, useState } from 'react';
import { Bipo3DStage } from '@/components/Bipo3DStage';
import { useApp } from '@/components/Providers';
import {
  BUTTON_COLORS,
  EDITIONS,
  EXPRESSIONS,
  FREE_SHIPPING_THRESHOLD,
  SCREEN_MODES,
  SHELL_COLORS,
  formatARS,
} from '@/lib/catalog';

export function RobotConfiguratorClient() {
  const { addItem, openCart } = useApp();
  const [shell, setShell] = useState('hueso');
  const [buttonColor, setButtonColor] = useState('celeste');
  const [mood, setMood] = useState('reposo');
  const [screenMode, setScreenMode] = useState<string>('ojos');
  const [exploded, setExploded] = useState(false);
  const [editionId, setEditionId] = useState('bipo-kit-pro');

  // Preserve color/edition selection when coming from Home hero (?shell=...&edition=...)
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const qShell = params.get('shell');
      const qBtn = params.get('button');
      const qEdition = params.get('edition');
      if (qShell && SHELL_COLORS.some((s) => s.id === qShell)) {
        setShell(qShell);
        if (!qBtn && qShell === 'celeste') {
          setButtonColor('hueso');
        }
      }
      if (qBtn && BUTTON_COLORS.some((b) => b.id === qBtn)) {
        setButtonColor(qBtn);
      }
      if (qEdition && EDITIONS.some((e) => e.id === qEdition)) {
        setEditionId(qEdition);
      }
    } catch {
      // ignore invalid URL params
    }
  }, []);

  const activeShell = SHELL_COLORS.find((s) => s.id === shell) ?? SHELL_COLORS[0]!;
  const activeBtn = BUTTON_COLORS.find((b) => b.id === buttonColor) ?? BUTTON_COLORS[0]!;
  const activeMood = EXPRESSIONS.find((m) => m.id === mood) ?? EXPRESSIONS[0]!;
  const activeEdition = EDITIONS.find((e) => e.id === editionId) ?? EDITIONS[0]!;

  const handleBuy = () => {
    addItem({
      id: `${activeEdition.id}-${shell}-${buttonColor}`,
      name: activeEdition.name,
      meta: `Carcasa ${activeShell.name} · Botón ${activeBtn.name}`,
      price: activeEdition.price,
    });
    openCart();
  };

  return (
    <div className="bipo-container grid items-start gap-12 py-12 lg:grid-cols-[1.05fr_0.95fr]">
      {/* Exact same 3D Bipo as Home — grounded on table, click to explode/assemble */}
      <div className="lg:sticky lg:top-24">
        <div
          className="relative overflow-hidden border p-4 sm:p-6"
          style={{ background: 'var(--bg-2)', borderColor: 'var(--border)' }}
        >
          <div
            className="font-mono-tech mb-1 flex items-center justify-between text-[11px] uppercase tracking-wider"
            style={{ color: 'var(--fg-muted)' }}
          >
            <span>{exploded ? 'Vista interna de módulos' : `${activeShell.name} · Botón ${activeBtn.name.toLowerCase()}`}</span>
            <span>{exploded ? 'Tocá para armarlo' : 'Tocá para abrirlo'}</span>
          </div>

          <Bipo3DStage
            shell={shell}
            buttonColor={buttonColor}
            mood={mood}
            screenMode={screenMode}
            exploded={exploded}
            onToggleExplode={() => setExploded((v) => !v)}
          />

          <p className="m-0 mt-1 min-h-[1.6rem] text-center text-xs" style={{ color: 'var(--fg-muted)' }}>
            {exploded
              ? 'Todos los módulos reales incluidos en el kit · Arrastrá para girar'
              : `${activeMood.label} — ${activeMood.desc}`}
          </p>

          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {SCREEN_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setExploded(false);
                  setScreenMode(m.id);
                }}
                className="cursor-pointer rounded-full border px-3.5 py-1 text-xs font-medium transition-colors"
                style={{
                  background: !exploded && screenMode === m.id ? 'var(--fg)' : 'transparent',
                  color: !exploded && screenMode === m.id ? 'var(--bg)' : 'var(--fg-muted)',
                  borderColor: !exploded && screenMode === m.id ? 'var(--fg)' : 'var(--border-strong)',
                }}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Configurator Controls */}
      <div className="flex flex-col gap-8">
        <div className="border-b pb-7" style={{ borderColor: 'var(--border)' }}>
          <div className="mb-3 flex items-baseline justify-between text-sm">
            <strong className="font-mono-tech text-xs uppercase tracking-widest" style={{ color: 'var(--fg-muted)' }}>
              1 · Color de la carcasa
            </strong>
            <span className="font-medium">{activeShell.name}</span>
          </div>
          <div className="flex flex-wrap gap-3">
            {SHELL_COLORS.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setShell(c.id)}
                title={c.name}
                aria-label={`Carcasa ${c.name}`}
                className="h-10 w-10 cursor-pointer rounded-full p-0.5 transition-transform hover:scale-105"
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
        </div>

        <div className="border-b pb-7" style={{ borderColor: 'var(--border)' }}>
          <div className="mb-3 flex items-baseline justify-between text-sm">
            <strong className="font-mono-tech text-xs uppercase tracking-widest" style={{ color: 'var(--fg-muted)' }}>
              2 · Color del botón lateral
            </strong>
            <span className="font-medium">{activeBtn.name}</span>
          </div>
          <div className="flex flex-wrap gap-3">
            {BUTTON_COLORS.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setButtonColor(c.id)}
                title={c.name}
                aria-label={`Botón ${c.name}`}
                className="h-9 w-9 cursor-pointer rounded-full p-0.5 transition-transform hover:scale-105"
                style={{
                  border: c.id === buttonColor ? '2px solid var(--accent)' : '2px solid transparent',
                }}
              >
                <span
                  className="block h-full w-full rounded-full border"
                  style={{ background: c.hex, borderColor: 'var(--border-strong)' }}
                />
              </button>
            ))}
          </div>
        </div>

        <div className="border-b pb-7" style={{ borderColor: 'var(--border)' }}>
          <div className="mb-3 flex items-baseline justify-between text-sm">
            <strong className="font-mono-tech text-xs uppercase tracking-widest" style={{ color: 'var(--fg-muted)' }}>
              3 · Probá las expresiones en 3D
            </strong>
            <span className="text-xs" style={{ color: 'var(--fg-muted)' }}>
              Vista previa en vivo
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {EXPRESSIONS.map((e) => {
              const active = !exploded && screenMode === 'ojos' && mood === e.id;
              return (
                <button
                  key={e.id}
                  type="button"
                  onClick={() => {
                    setExploded(false);
                    setScreenMode('ojos');
                    setMood(e.id);
                  }}
                  className="cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors"
                  style={{
                    background: active ? 'var(--fg)' : 'transparent',
                    color: active ? 'var(--bg)' : 'var(--fg-muted)',
                    borderColor: active ? 'var(--fg)' : 'var(--border-strong)',
                  }}
                >
                  {e.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="border-b pb-7" style={{ borderColor: 'var(--border)' }}>
          <div className="mb-3 flex items-baseline justify-between text-sm">
            <strong className="font-mono-tech text-xs uppercase tracking-widest" style={{ color: 'var(--fg-muted)' }}>
              4 · Elegí tu kit o versión armada
            </strong>
            <span className="text-xs" style={{ color: 'var(--fg-muted)' }}>
              Pesos argentinos (ARS)
            </span>
          </div>
          <div className="grid gap-3">
            {EDITIONS.map((ed) => {
              const active = ed.id === editionId;
              return (
                <button
                  key={ed.id}
                  type="button"
                  onClick={() => setEditionId(ed.id)}
                  className="cursor-pointer border p-4 text-left transition-colors"
                  style={{
                    borderColor: active ? 'var(--accent)' : 'var(--border)',
                    background: active ? 'var(--accent-soft)' : 'var(--surface)',
                  }}
                >
                  <div className="mb-1 flex items-baseline justify-between gap-3">
                    <strong className="text-sm">{ed.name}</strong>
                    <span className="font-mono-tech shrink-0 text-sm font-bold">{formatARS(ed.price)}</span>
                  </div>
                  <p className="m-0 text-xs leading-relaxed" style={{ color: 'var(--fg-muted)' }}>
                    {ed.note}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="font-mono-tech text-3xl font-bold">{formatARS(activeEdition.price)} ARS</div>
            <p className="m-0 text-xs" style={{ color: 'var(--fg-muted)' }}>
              Carcasa {activeShell.name} · Botón {activeBtn.name.toLowerCase()}
              {activeEdition.price >= FREE_SHIPPING_THRESHOLD ? ' · Envío gratis a todo el país' : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={handleBuy}
            className="cursor-pointer rounded-full px-7 py-3.5 text-sm font-semibold transition-transform hover:-translate-y-0.5"
            style={{ background: 'var(--accent)', color: 'var(--accent-fg)' }}
          >
            Agregar al carrito
          </button>
        </div>
      </div>
    </div>
  );
}
