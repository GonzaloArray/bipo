'use client';

import { useState } from 'react';
import { useApp } from '@/components/Providers';
import { COMPONENTS_CATALOG, formatARS, type ComponentSku } from '@/lib/catalog';

const CATS: { id: 'todos' | ComponentSku['category']; label: string }[] = [
  { id: 'todos', label: 'Todas' },
  { id: 'core', label: 'Corazón y voz' },
  { id: 'carcasa', label: 'Casita de color' },
  { id: 'prototipado', label: 'Cables para probar' },
  { id: 'alternativa', label: 'Súper fácil' },
  { id: 'herramientas', label: 'Herramientas' },
];

export function PartsStoreClient() {
  const { cart, addItem, loadCoreKit } = useApp();
  const [cat, setCat] = useState<'todos' | ComponentSku['category']>('todos');
  const [query, setQuery] = useState('');

  const items = COMPONENTS_CATALOG.filter((item) => {
    const okCat = cat === 'todos' || item.category === cat;
    const okQ = !query || `${item.name} ${item.specs} ${item.code}`.toLowerCase().includes(query.toLowerCase());
    return okCat && okQ;
  });

  return (
    <section className="py-14">
      <div className="bipo-container">
        {/* Clean Kit Bar */}
        <div
          className="mb-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border p-6"
          style={{ background: 'var(--surface)', borderColor: 'var(--border-strong)' }}
        >
          <div>
            <span className="font-mono-tech text-xs uppercase tracking-widest" style={{ color: 'var(--accent)' }}>
              Combo completo · 10% OFF + Envío gratis
            </span>
            <h2 className="font-display m-0 mt-1 text-xl font-extrabold">
              Llevá las 6 piecitas juntas por $74.700 ARS
            </h2>
            <p className="m-0 mt-1 text-sm" style={{ color: 'var(--fg-muted)' }}>
              Cerebro + pantallita de ojitos + oído + potenciador de voz + boquita parlante + casita de colores con su botón mágico.
            </p>
          </div>
          <button
            type="button"
            onClick={loadCoreKit}
            className="cursor-pointer rounded-full px-6 py-3 text-sm font-semibold"
            style={{ background: 'var(--fg)', color: 'var(--bg)' }}
          >
            Cargar las 6 piezas →
          </button>
        </div>

        {/* Minimal filter + search bar */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {CATS.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCat(c.id)}
                className="cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors"
                style={{
                  background: cat === c.id ? 'var(--fg)' : 'transparent',
                  color: cat === c.id ? 'var(--bg)' : 'var(--fg-muted)',
                  borderColor: cat === c.id ? 'var(--fg)' : 'var(--border-strong)',
                }}
              >
                {c.label}
              </button>
            ))}
          </div>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filtrar pieza..."
            aria-label="Filtrar componente"
            className="w-full max-w-[240px] rounded-full border px-4 py-1.5 text-sm"
            style={{ background: 'var(--surface)', borderColor: 'var(--border-strong)' }}
          />
        </div>

        {/* Swiss Hairline Hardware Spec Grid */}
        <div className="swiss-grid">
          {items.map((item) => {
            const inCart = cart.find((x) => x.id === item.id);
            return (
              <article key={item.id} className="swiss-cell">
                <div className="font-mono-tech mb-4 flex items-center justify-between text-xs" style={{ color: 'var(--fg-muted)' }}>
                  <span>
                    {item.num} · {item.code}
                  </span>
                  <span style={{ color: 'var(--accent)', fontWeight: 600 }}>{item.tag}</span>
                </div>
                <h3 className="font-display m-0 mb-1.5 text-lg font-extrabold">{item.name}</h3>
                <p className="font-mono-tech m-0 mb-3 text-[11px]" style={{ color: 'var(--fg-muted)' }}>
                  {item.specs}
                </p>
                <p className="m-0 mb-6 flex-1 text-sm" style={{ color: 'var(--fg-muted)' }}>
                  {item.desc}
                </p>
                <div
                  className="flex items-center justify-between border-t pt-4"
                  style={{ borderColor: 'var(--border)' }}
                >
                  <span className="font-mono-tech text-base font-bold">{formatARS(item.price)}</span>
                  <button
                    type="button"
                    onClick={() => addItem({ id: item.id, name: item.name, price: item.price })}
                    className="cursor-pointer rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors"
                    style={{
                      background: inCart ? 'var(--accent-soft)' : 'transparent',
                      color: inCart ? 'var(--accent)' : 'var(--fg)',
                      borderColor: inCart ? 'var(--accent)' : 'var(--border-strong)',
                    }}
                  >
                    {inCart ? `En carrito (${inCart.qty}) +` : '+ Agregar'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
