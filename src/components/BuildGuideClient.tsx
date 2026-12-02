'use client';

import Link from 'next/link';
import { Download, Printer } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useApp } from '@/components/Providers';
import { StepIllustration } from '@/components/StepIllustrations';
import { BUILD_STEPS, COMPONENTS_CATALOG, PINOUT_GROUPS, formatARS } from '@/lib/catalog';

const CHECK_KEY = 'bipo_next_build_checks';

export function BuildGuideClient() {
  const { addItem } = useApp();
  const [done, setDone] = useState<string[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(CHECK_KEY);
      if (raw) setDone(JSON.parse(raw) as string[]);
    } catch {}
  }, []);

  const toggle = (id: string) => {
    setDone((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem(CHECK_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  return (
    <>
      {/* 1. KID-FRIENDLY 6-STEP ILLUSTRATED MISSION GUIDE */}
      <section className="border-b py-14" style={{ borderColor: 'var(--border)', background: 'var(--bg-2)' }}>
        <div className="bipo-container">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-xl">
              <span className="font-mono-tech mb-2 block text-xs uppercase tracking-widest" style={{ color: 'var(--accent)' }}>
                {done.length} de {BUILD_STEPS.length} pasos completos ({Math.round((done.length / BUILD_STEPS.length) * 100)}%)
              </span>
              <h2 className="font-display m-0 mb-3 text-3xl font-extrabold tracking-tight">
                Mapa didáctico: 6 pasos para armar tu robot
              </h2>

              <div
                className="mb-3 h-2 w-full overflow-hidden rounded-full"
                style={{ background: 'var(--border)' }}
                role="progressbar"
                aria-valuenow={done.length}
                aria-valuemin={0}
                aria-valuemax={BUILD_STEPS.length}
              >
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${(done.length / BUILD_STEPS.length) * 100}%`,
                    background: 'var(--accent)',
                  }}
                />
              </div>

              {done.length === BUILD_STEPS.length ? (
                <p className="m-0 text-sm font-semibold" style={{ color: 'var(--accent)' }}>
                  ¡Felicitaciones! Ya terminaste de armar tu primer robot con IA. Ahora conectalo por USB-C para configurarlo.
                </p>
              ) : (
                <p className="m-0 text-sm" style={{ color: 'var(--fg-muted)' }}>
                  Seguí cada ilustración y marcá el paso cuando lo completes. También podés descargar el mapa tipo juego en PDF para imprimir y armar sobre la mesa.
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href="/downloads/bipo-mapa-de-armado.pdf"
                download="bipo-mapa-de-armado.pdf"
                className="inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-semibold no-underline sm:text-sm"
                style={{ background: 'var(--accent)', color: 'var(--accent-fg)' }}
              >
                <Download size={14} /> Descargar Mapa PDF
              </a>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-4 py-2.5 text-xs font-semibold"
                style={{ borderColor: 'var(--border-strong)', background: 'var(--surface)', color: 'var(--fg)' }}
              >
                <Printer size={14} /> Imprimir guía
              </button>
              <Link
                href="/center"
                className="inline-flex rounded-full px-5 py-2.5 text-xs font-semibold no-underline sm:text-sm"
                style={{ background: 'var(--fg)', color: 'var(--bg)' }}
              >
                Ponerle nombre y voz →
              </Link>
              {done.length > 0 ? (
                <button
                  type="button"
                  onClick={() => {
                    setDone([]);
                    try {
                      localStorage.removeItem(CHECK_KEY);
                    } catch {}
                  }}
                  className="cursor-pointer rounded-full border px-4 py-2.5 text-xs font-medium"
                  style={{ borderColor: 'var(--border-strong)', background: 'transparent', color: 'var(--fg-muted)' }}
                >
                  Empezar de cero
                </button>
              ) : null}
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {BUILD_STEPS.map((s, idx) => {
              const checked = done.includes(s.id);
              return (
                <article
                  key={s.id}
                  onClick={() => toggle(s.id)}
                  className="flex cursor-pointer flex-col overflow-hidden border transition-all"
                  style={{
                    background: 'var(--surface)',
                    borderColor: checked ? 'var(--accent)' : 'var(--border)',
                    opacity: checked ? 0.78 : 1,
                  }}
                >
                  <div
                    className="relative h-40 w-full border-b p-3"
                    style={{ background: 'var(--bg)', borderColor: 'var(--border)' }}
                  >
                    <StepIllustration stepId={s.id} />
                    <span
                      className="font-mono-tech absolute top-3 left-3 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest"
                      style={{
                        background: checked ? 'var(--accent)' : 'var(--fg)',
                        color: checked ? 'var(--accent-fg)' : 'var(--bg)',
                      }}
                    >
                      {checked ? `Paso ${idx + 1} · ¡Listo!` : `Paso ${idx + 1}`}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <h3 className="font-display m-0 mb-1.5 text-base font-extrabold">{s.title}</h3>
                      <p className="m-0 text-xs leading-relaxed" style={{ color: 'var(--fg-muted)' }}>
                        {s.desc}
                      </p>
                    </div>
                    <label
                      className="mt-4 inline-flex cursor-pointer items-center gap-2 border-t pt-3 text-xs font-semibold"
                      style={{ borderColor: 'var(--border)', color: checked ? 'var(--accent)' : 'var(--fg-muted)' }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggle(s.id)}
                        className="h-4 w-4 accent-[#1c8ce0]"
                      />
                      {checked ? 'Misión cumplida' : 'Marcar como listo'}
                    </label>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. PRINT YOUR OWN 3D BIPO ENCLOSURE */}
      <section className="border-b py-14" style={{ borderColor: 'var(--border)' }}>
        <div className="bipo-container">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <span className="font-mono-tech mb-2 block text-xs uppercase tracking-widest" style={{ color: 'var(--accent)' }}>
                Archivos 3D abiertos
              </span>
              <h2 className="font-display m-0 mb-2 text-3xl font-extrabold tracking-tight">
                ¿Tenés impresora 3D? Descargá la carcasa gratis
              </h2>
              <p className="m-0 text-sm leading-relaxed" style={{ color: 'var(--fg-muted)' }}>
                Publicamos los 3 archivos STL a escala 1:1 listos para imprimir sin soportes: tapa
                frontal, chasis trasero con puerto USB-C lateral y el botón físico único.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                file: '/downloads/bipo_front_shell.stl',
                title: 'Tapa frontal (STL)',
                meta: 'Ventana para pantalla ST7789, rejilla y micrófono',
                badge: 'PARTE 1',
              },
              {
                file: '/downloads/bipo_rear_shell.stl',
                title: 'Chasis trasero (STL)',
                meta: 'Alojamiento de módulos y puerto USB-C lateral',
                badge: 'PARTE 2',
              },
              {
                file: '/downloads/bipo_single_button.stl',
                title: 'Botón lateral (STL)',
                meta: 'Pulsador lateral único con tope interno',
                badge: 'PARTE 3',
              },
              {
                file: '/downloads/bipo_cad_assembly.glb',
                title: 'Ensamble 3D completo (GLB)',
                meta: 'Referencia completa a escala 1:1',
                badge: 'VISTA 3D',
              },
            ].map((item) => (
              <a
                key={item.file}
                href={item.file}
                download
                className="flex flex-col justify-between border p-5 no-underline transition-colors hover:opacity-85"
                style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
              >
                <div>
                  <span
                    className="font-mono-tech mb-3 inline-block px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest"
                    style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
                  >
                    {item.badge}
                  </span>
                  <h3 className="font-display m-0 mb-1 text-lg font-extrabold">{item.title}</h3>
                  <p className="m-0 mb-4 text-xs" style={{ color: 'var(--fg-muted)' }}>
                    {item.meta}
                  </p>
                </div>
                <span className="font-mono-tech text-xs font-semibold" style={{ color: 'var(--accent)' }}>
                  Descargar archivo ↓
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* 3. TECHNICAL WIRING TABLE TUCKED CLEANLY INSIDE COLLAPSIBLE FOR ADULTS / SCHOOLS */}
      <section className="py-12">
        <div className="bipo-container">
          <details
            className="border p-6"
            style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
              <span>
                <span className="font-mono-tech mr-2 text-xs uppercase tracking-widest" style={{ color: 'var(--accent)' }}>
                  Referencia para adultos y escuelas
                </span>
                <span className="font-display text-lg font-extrabold">
                  Tabla técnica de conexiones (pinout)
                </span>
              </span>
              <span className="font-mono-tech text-xs" style={{ color: 'var(--fg-muted)' }}>
                Abrir / Cerrar
              </span>
            </summary>

            <div className="mt-6 grid gap-6 md:grid-cols-2">
              {PINOUT_GROUPS.map((g) => {
                const sku = COMPONENTS_CATALOG.find((c) => c.id === g.partId);
                return (
                  <article
                    key={g.title}
                    className="border p-5"
                    style={{ background: 'var(--bg)', borderColor: 'var(--border)' }}
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <h3 className="font-mono-tech m-0 text-sm font-bold">{g.title}</h3>
                      <span className="font-mono-tech text-xs" style={{ color: 'var(--accent)' }}>
                        {g.supply}
                      </span>
                    </div>
                    <table className="w-full border-collapse text-sm">
                      <tbody>
                        {g.rows.map(([k, v]) => (
                          <tr key={k} className="border-b last:border-0" style={{ borderColor: 'var(--border)' }}>
                            <td className="py-2 text-xs">{k}</td>
                            <td className="py-2 text-right">
                              <code
                                className="font-mono-tech rounded px-2 py-0.5 text-xs"
                                style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
                              >
                                {v}
                              </code>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {sku ? (
                      <div
                        className="mt-4 flex items-center justify-between border-t pt-4 text-xs"
                        style={{ borderColor: 'var(--border)' }}
                      >
                        <span style={{ color: 'var(--fg-muted)' }}>
                          {sku.name} · {formatARS(sku.price)}
                        </span>
                        <button
                          type="button"
                          onClick={() => addItem({ id: sku.id, name: sku.name, price: sku.price })}
                          className="cursor-pointer rounded-full border px-3 py-1 font-semibold"
                          style={{ borderColor: 'var(--border-strong)', background: 'transparent' }}
                        >
                          + Sumar pieza
                        </button>
                      </div>
                    ) : null}
                  </article>
                );
              })}
            </div>
          </details>
        </div>
      </section>
    </>
  );
}
