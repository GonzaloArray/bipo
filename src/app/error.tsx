'use client';

import Link from 'next/link';
import { RotateCcw } from 'lucide-react';

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <section className="py-20">
      <div className="bipo-container max-w-xl">
        <div className="border p-8 text-center" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
          <span className="font-mono-tech mb-2 block text-xs uppercase tracking-widest" style={{ color: 'var(--accent)' }}>
            ¡Ups! Se cortó un cablecito
          </span>
          <h1 className="font-display m-0 mb-3 text-3xl font-extrabold tracking-tight">
            Algo tardó más de lo esperado.
          </h1>
          <p className="m-0 mb-6 text-sm leading-relaxed" style={{ color: 'var(--fg-muted)' }}>
            No se perdió tu carrito ni tus avances. Tocá el botón para volver a intentarlo.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={reset}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold"
              style={{ background: 'var(--fg)', color: 'var(--bg)' }}
            >
              <RotateCcw size={14} /> Intentar de nuevo
            </button>
            <Link
              href="/"
              className="inline-flex items-center rounded-full border px-5 py-3 text-sm font-semibold no-underline"
              style={{ borderColor: 'var(--border-strong)', color: 'var(--fg)' }}
            >
              Volver al inicio
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
