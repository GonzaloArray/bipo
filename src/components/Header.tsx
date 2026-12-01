'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Moon, ShoppingBag, Sun } from 'lucide-react';
import { BipoLogo } from './BipoLogo';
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

  return (
    <header
      className="sticky top-0 z-40 border-b backdrop-blur-md"
      style={{ background: 'var(--header-bg)', borderColor: 'var(--border)' }}
    >
      <div className="bipo-container flex h-13 items-stretch justify-between gap-4">
        <Link
          href="/"
          className="inline-flex items-center no-underline transition-opacity hover:opacity-90"
          aria-label="Bipo — Kit de herramientas para crear tu primer robot"
        >
          <BipoLogo size="sm" interactive />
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
