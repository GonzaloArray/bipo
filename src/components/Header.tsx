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
      <div className="bipo-container flex min-h-[68px] items-center justify-between gap-4">
        <Link href="/" className="inline-flex items-center gap-2.5 no-underline" aria-label="Bipo — Robótica e IA para chicos">
          <span className="brand-mark" aria-hidden="true">
            <span ref={eyesRef} className="inline-flex gap-1 transition-transform duration-75">
              <i className="block h-1.5 w-1 rounded-full" style={{ background: 'var(--emblem-eye)' }} />
              <i className="block h-1.5 w-1 rounded-full" style={{ background: 'var(--emblem-eye)' }} />
            </span>
          </span>
          <span className="font-display text-xl font-extrabold tracking-tight">bipo</span>
        </Link>

        <nav className="hidden items-center gap-7 text-sm md:flex" aria-label="Navegación principal">
          {NAV_LINKS.map((item) => {
            const active = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className="py-1 no-underline transition-colors"
                style={{
                  color: active ? 'var(--fg)' : 'var(--fg-muted)',
                  boxShadow: active ? 'inset 0 -2px 0 var(--accent)' : 'none',
                  fontWeight: active ? 600 : 500,
                }}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'light' ? 'Activar modo oscuro' : 'Activar modo claro'}
            title={theme === 'light' ? 'Modo oscuro' : 'Modo claro'}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border transition-colors"
            style={{ borderColor: 'var(--border-strong)', background: 'transparent', color: 'var(--fg)' }}
          >
            {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
          </button>

          <button
            type="button"
            onClick={openCart}
            aria-label="Abrir carrito"
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-colors"
            style={{ borderColor: 'var(--border-strong)', background: 'transparent', color: 'var(--fg)' }}
          >
            <ShoppingBag size={15} />
            <span className="hidden sm:inline">Carrito</span>
            <span
              className="font-mono-tech inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-xs font-bold"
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
