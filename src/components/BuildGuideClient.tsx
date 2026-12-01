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
      try { localStorage.setItem(CHECK_KEY, JSON.stringify(next)); } catch {}
      return next;
    });
  };

  return (
    <>
      {/* Open 3D-Printable Enclosure Download Section */}
      <section className="border-b py-14" style={{ borderColor: 'var(--border)', background: 'var(--bg-2)' }}>
        <div className="bipo-container">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <span className="font-mono-tech mb-2 block text-xs uppercase tracking-widest" style={{ color: 'var(--accent)' }}>
                Maqueta 3D abierta · Gratis para imprimir
              </span>
              <h2 className="font-display m-0 mb-2 text-3xl font-extrabold tracking-tight">
                Imprimí la carcasa de Bipo en casa
              </h2>
              <p className="m-0 text-sm leading-relaxed" style={{ color: 'var(--fg-muted)' }}>
                Estructura v2.0 completa de <code>84 × 66 × 38 mm</code> generada en Blender (manifold
                0 errores, sin soportes en PLA+ 0.20 mm), con hueco interno izquierdo para el puerto
                USB-C, cuna real para ESP32-S3 N16R8, ST7789 1.3&quot;, INMP441, MAX98357A y botón único.
              </p>
            </div>
            <Link
              href="/maqueta"
              className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold no-underline sm:text-sm"
              style={{ background: 'var(--fg)', color: 'var(--bg)' }}
            >
              Abrir visor 3D CAD + Lista ML →
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                file: '/downloads/bipo_front_shell.stl',
                title: 'Carcasa frontal',
                meta: '84 × 66 × 15 mm · Ventana ST7789 + mic',
                badge: 'STL',
              },
              {
                file: '/downloads/bipo_rear_shell.stl',
                title: 'Chasis trasero',
                meta: '84 × 66 × 25 mm · Hueco USB-C interno + cunas',
                badge: 'STL',
              },
              {
                file: '/downloads/bipo_single_button.stl',
                title: 'Botón único lateral',
                meta: '11.2 × 19.2 × 6.8 mm · Tope anti-caída',
                badge: 'STL',
              },
              {
                file: '/downloads/bipo_cad_assembly.glb',
                title: 'Maqueta 3D completa',
                meta: 'Carcasas + PCBs reales 1:1 (GLB)',
                badge: 'GLB',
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

      <section className="border-b py-14" style={{ borderColor: 'var(--border)' }}>
        <div className="bipo-container">
          <span className="font-mono-tech mb-3 block text-xs uppercase tracking-widest" style={{ color: 'var(--accent)' }}>
            Pinout verificado · ESP32-S3 N16R8
          </span>
          <h2 className="font-display m-0 mb-10 text-3xl font-black tracking-tight">
            Conexiones GPIO exactas
          </h2>

          <div className="grid gap-6 md:grid-cols-2">
            {PINOUT_GROUPS.map((g) => {
              const sku = COMPONENTS_CATALOG.find((c) => c.id === g.partId);
              return (
                <article
                  key={g.title}
                  className="rounded-2xl border p-6"
                  style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
                >
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="font-mono-tech m-0 text-sm font-bold">{g.title}</h3>
                    <span className="font-mono-tech text-xs" style={{ color: 'var(--accent)' }}>
                      {g.supply}
                    </span>
                  </div>
                  <table className="w-full border-collapse text-sm">
                    <tbody>
                      {g.rows.map(([k, v]) => (
                        <tr key={k} className="border-b last:border-0" style={{ borderColor: 'var(--border)' }}>
                          <td className="py-2">{k}</td>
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
                        + Me falta
                      </button>
                    </div>
                  ) : null}
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-14" style={{ background: 'var(--bg-2)' }}>
        <div className="bipo-container grid items-start gap-12 md:grid-cols-[0.85fr_1.15fr]">
          <div>
            <span className="font-mono-tech mb-2 block text-xs uppercase tracking-widest" style={{ color: 'var(--accent)' }}>
              {done.length} / {BUILD_STEPS.length} completados ({Math.round((done.length / BUILD_STEPS.length) * 100)}%)
            </span>
            <h2 className="font-display m-0 mb-3 text-3xl font-black tracking-tight">Checklist de armado</h2>

            {/* Visual progress bar */}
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
                ¡Listo! Ya armaron su primer robot. Ahora enchufalo en Bipo Center para darle voz.
              </p>
            ) : (
              <p className="m-0 mb-6 text-sm" style={{ color: 'var(--fg-muted)' }}>
                Al terminar el paso 6, enchufá el puerto USB-C lateral en Bipo Center para configurarle
                su nombre, su voz y empezar a jugar.
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/center"
                className="inline-flex rounded-full px-6 py-3 text-sm font-semibold no-underline"
                style={{ background: 'var(--fg)', color: 'var(--bg)' }}
              >
                Abrir Bipo Center →
              </Link>
              {done.length > 0 ? (
                <button
                  type="button"
                  onClick={() => {
                    setDone([]);
                    try { localStorage.removeItem(CHECK_KEY); } catch {}
                  }}
                  className="cursor-pointer rounded-full border px-4 py-2.5 text-xs font-medium"
                  style={{ borderColor: 'var(--border-strong)', background: 'transparent', color: 'var(--fg-muted)' }}
                >
                  Reiniciar pasos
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
                  style={{ borderColor: 'var(--border)', opacity: checked ? 0.55 : 1 }}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggle(s.id)}
                    className="mt-1 h-4 w-4 accent-[#1c8ce0]"
                  />
                  <div>
                    <strong className="block text-sm">
                      {idx + 1}. {s.title}
                    </strong>
                    <span className="text-xs" style={{ color: 'var(--fg-muted)' }}>
                      {s.desc}
                    </span>
                  </div>
                </label>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
