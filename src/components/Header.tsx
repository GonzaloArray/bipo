'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Moon, ShoppingBag, Sun } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useApp } from './Providers';

const NAV_LINKS = [
  { href: '/', label: 'Inicio' },
  { href: '/robot', label: 'Elegir Bipo' },
  { href: '/armar', label: 'Cómo se arma' },
  { href: '/piezas', label: 'Repuestos y piezas' },
  { href: '/center', label: 'Configurar' },
];

export function Header() {
  const pathname = usePathname();
  const { theme, toggleTheme, openCart, totals } = useApp();
  const eyesRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const el = eyesRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const dx = Math.max(-3, Math.min(3, (e.clientX - (r.left + r.width / 2)) / 85));
      const dy = Math.max(-2, Math.min(2, (e.clientY - (r.top + r.height / 2)) / 85));
      el.style.transform = `translate(${dx}px, ${dy}px)`;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  return (
    <header
      className="sticky top-0 z-40 border-b backdrop-blur-md"
      style={{ background: 'var(--header-bg)', borderColor: 'var(--border)' }}
    >
      <div className="bipo-container flex h-13 items-stretch justify-between gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2 no-underline"
          aria-label="Bipo — Robótica e IA para chicos"
        >
          <span className="brand-mark" aria-hidden="true">
            <span ref={eyesRef} className="inline-flex gap-1 transition-transform duration-75">
              <i className="block h-1.5 w-1 rounded-full" style={{ background: 'var(--emblem-eye)' }} />
              <i className="block h-1.5 w-1 rounded-full" style={{ background: 'var(--emblem-eye)' }} />
            </span>
          </span>
          <span className="font-display text-lg font-extrabold tracking-tight">bipo</span>
        </Link>

        <nav className="hidden items-stretch gap-6 text-[13px] md:flex" aria-label="Navegación principal">
          {NAV_LINKS.map((item) => {
            const active = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className="relative inline-flex items-center px-0.5 no-underline transition-colors hover:opacity-100"
                style={{
                  color: active ? 'var(--fg)' : 'var(--fg-muted)',
                  fontWeight: active ? 600 : 500,
                }}
              >
                <span>{item.label}</span>
                {active ? (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-0 -bottom-px left-0 h-[2px]"
                    style={{ background: 'var(--accent)' }}
                  />
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'light' ? 'Activar modo oscuro' : 'Activar modo claro'}
            title={theme === 'light' ? 'Modo oscuro' : 'Modo claro'}
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border transition-colors"
            style={{ borderColor: 'var(--border-strong)', background: 'transparent', color: 'var(--fg)' }}
          >
            {theme === 'light' ? <Moon size={14} /> : <Sun size={14} />}
          </button>

          <button
            type="button"
            onClick={openCart}
            aria-label="Abrir carrito"
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-colors"
            style={{ borderColor: 'var(--border-strong)', background: 'transparent', color: 'var(--fg)' }}
          >
            <ShoppingBag size={13} />
            <span className="hidden sm:inline">Carrito</span>
            <span
              className="font-mono-tech inline-flex h-4.5 min-w-4.5 items-center justify-center rounded-full px-1 text-[11px] font-bold"
              style={{ background: 'var(--accent)', color: 'var(--accent-fg)' }}
            >
              {totals.count}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
