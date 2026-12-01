'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, Moon, ShoppingBag, Sun, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { BipoLogo } from './BipoLogo';
import { useApp } from './Providers';

const NAV_LINKS = [
  { href: '/', label: 'Inicio' },
  { href: '/robot', label: 'Elegir Bipo' },
  { href: '/armar', label: 'Cómo se arma' },
  { href: '/maqueta', label: 'Maqueta 3D' },
  { href: '/piezas', label: 'Repuestos' },
  { href: '/center', label: 'Configurar' },
];

export function Header() {
  const pathname = usePathname();
  const { theme, toggleTheme, openCart, totals } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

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

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú de navegación'}
            aria-expanded={menuOpen}
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border transition-colors md:hidden"
            style={{ borderColor: 'var(--border-strong)', background: 'transparent', color: 'var(--fg)' }}
          >
            {menuOpen ? <X size={15} /> : <Menu size={15} />}
          </button>
        </div>
      </div>

      {menuOpen ? (
        <nav
          aria-label="Navegación móvil"
          className="border-t md:hidden"
          style={{ background: 'var(--bg)', borderColor: 'var(--border)' }}
        >
          <div className="bipo-container flex flex-col py-2">
            {NAV_LINKS.map((item) => {
              const active = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => setMenuOpen(false)}
                  className="relative flex items-center justify-between border-b py-3 pl-3 text-sm no-underline last:border-b-0"
                  style={{
                    borderColor: 'var(--border)',
                    color: active ? 'var(--fg)' : 'var(--fg-muted)',
                    fontWeight: active ? 700 : 500,
                  }}
                >
                  {active ? (
                    <span
                      aria-hidden="true"
                      className="absolute top-2 bottom-2 left-0 w-[2.5px] rounded-full"
                      style={{ background: 'var(--accent)' }}
                    />
                  ) : null}
                  <span>{item.label}</span>
                  <span className="text-xs opacity-50">→</span>
                </Link>
              );
            })}
          </div>
        </nav>
      ) : null}
    </header>
  );
}
