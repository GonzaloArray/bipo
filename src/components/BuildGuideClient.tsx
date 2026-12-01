'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useApp } from '@/components/Providers';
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
      {/* 1. KID-FRIENDLY 6-STEP MISSION CHECKLIST FIRST */}
      <section className="border-b py-14" style={{ borderColor: 'var(--border)', background: 'var(--bg-2)' }}>
        <div className="bipo-container grid items-start gap-12 md:grid-cols-[0.85fr_1.15fr]">
          <div>
            <span className="font-mono-tech mb-2 block text-xs uppercase tracking-widest" style={{ color: 'var(--accent)' }}>
              {done.length} de {BUILD_STEPS.length} misiones listas ({Math.round((done.length / BUILD_STEPS.length) * 100)}%)
            </span>
            <h2 className="font-display m-0 mb-3 text-3xl font-extrabold tracking-tight">Tus 6 pasos de inventor</h2>

            <div
              className="mb-4 h-2 w-full overflow-hidden rounded-full"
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
              <p className="m-0 mb-6 text-sm font-semibold" style={{ color: 'var(--accent)' }}>
                ¡Genial! Ya armaste tu primer robot. Ahora enchufalo para ponerle nombre y escucharlo hablar.
              </p>
            ) : (
              <p className="m-0 mb-6 text-sm" style={{ color: 'var(--fg-muted)' }}>
                Tildá cada paso a medida que avanzás. Cuando llegues al paso 6, enchufá el cable
                del costado y despertá a tu Bipo.
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/center"
                className="inline-flex rounded-full px-6 py-3 text-sm font-semibold no-underline"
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

          <div>
            {BUILD_STEPS.map((s, idx) => {
              const checked = done.includes(s.id);
              return (
                <label
                  key={s.id}
                  className="flex cursor-pointer items-start gap-3.5 border-b py-4"
                  style={{ borderColor: 'var(--border)', opacity: checked ? 0.58 : 1 }}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggle(s.id)}
                    className="mt-1 h-4 w-4 accent-[#1c8ce0]"
                  />
                  <div>
                    <strong className="block text-sm">
                      Paso {idx + 1} · {s.title}
                    </strong>
                    <span className="text-xs leading-relaxed" style={{ color: 'var(--fg-muted)' }}>
                      {s.desc}
                    </span>
                  </div>
                </label>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. PRINT YOUR OWN 3D BIPO HOUSE */}
      <section className="border-b py-14" style={{ borderColor: 'var(--border)' }}>
        <div className="bipo-container">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <span className="font-mono-tech mb-2 block text-xs uppercase tracking-widest" style={{ color: 'var(--accent)' }}>
                Casita 3D gratis
              </span>
              <h2 className="font-display m-0 mb-2 text-3xl font-extrabold tracking-tight">
                ¿Tenés impresora 3D? Podés hacer su cuerpito vos mismo
              </h2>
              <p className="m-0 text-sm leading-relaxed" style={{ color: 'var(--fg-muted)' }}>
                Te regalamos los 3 moldecitos listos para mandar a imprimir en tu color favorito:
                la carita, la espalda con el agujerito del cable y el botón mágico del costado.
              </p>
            </div>
            <Link
              href="/maqueta"
              className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold no-underline sm:text-sm"
              style={{ background: 'var(--fg)', color: 'var(--bg)' }}
            >
              Ver su casita en 3D →
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                file: '/downloads/bipo_front_shell.stl',
                title: 'La carita de Bipo',
                meta: 'Ventana para los ojitos y puntitos de voz',
                badge: 'PARTE 1',
              },
              {
                file: '/downloads/bipo_rear_shell.stl',
                title: 'La espalda de Bipo',
                meta: 'Con el agujerito escondido para el cable',
                badge: 'PARTE 2',
              },
              {
                file: '/downloads/bipo_single_button.stl',
                title: 'El botón mágico',
                meta: 'Botón del costado seguro para manos chicas',
                badge: 'PARTE 3',
              },
              {
                file: '/downloads/bipo_cad_assembly.glb',
                title: 'Bipo completo en 3D',
                meta: 'Modelo para mirarlo todo armado en la compu',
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
                  Solo para grandes o profes
                </span>
                <span className="font-display text-lg font-extrabold">
                  Mapa técnico de dónde va cada cable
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
