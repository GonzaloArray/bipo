import Link from 'next/link';
import { BipoLogo } from './BipoLogo';

export function Footer() {
  return (
    <footer className="border-t py-14" style={{ background: 'var(--bg-2)', borderColor: 'var(--border)' }}>
      <div className="bipo-container grid gap-10 border-b pb-10 md:grid-cols-[1.3fr_0.7fr]" style={{ borderColor: 'var(--border)' }}>
        <div>
          <div className="mb-4">
            <Link href="/" className="inline-flex no-underline" aria-label="Bipo Inicio">
              <BipoLogo size="lg" tagline="Kit para crear tu primer robot" />
            </Link>
          </div>
          <p className="m-0 max-w-md text-sm" style={{ color: 'var(--fg-muted)' }}>
            Un kit de herramientas real con inteligencia artificial pensado para despertar curiosidad
            en casa, lejos de las redes sociales. Sin cámara, con un solo botón físico y respaldo
            directo en Argentina.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-6 text-sm">
          <div className="flex flex-col gap-2">
            <h4 className="font-mono-tech mb-1 text-[11px] uppercase tracking-widest" style={{ color: 'var(--fg-muted)' }}>
              Tienda
            </h4>
            <Link href="/robot" className="no-underline hover:underline" style={{ color: 'var(--fg-muted)' }}>
              Elegir Bipo
            </Link>
            <Link href="/piezas" className="no-underline hover:underline" style={{ color: 'var(--fg-muted)' }}>
              Repuestos y piezas
            </Link>
          </div>
          <div className="flex flex-col gap-2">
            <h4 className="font-mono-tech mb-1 text-[11px] uppercase tracking-widest" style={{ color: 'var(--fg-muted)' }}>
              En casa
            </h4>
            <Link href="/armar" className="no-underline hover:underline" style={{ color: 'var(--fg-muted)' }}>
              Cómo se arma
            </Link>
            <Link href="/maqueta" className="no-underline hover:underline" style={{ color: 'var(--fg-muted)' }}>
              Maqueta 3D (STL)
            </Link>
            <Link href="/center" className="no-underline hover:underline" style={{ color: 'var(--fg-muted)' }}>
              Configurar voz
            </Link>
          </div>
        </div>
      </div>

      <div
        className="bipo-container flex flex-wrap items-center justify-between gap-4 pt-6 text-xs"
        style={{ color: 'var(--fg-muted)' }}
      >
        <span>© 2026 Bipo · Diseñado y armado en Argentina · Precios en pesos (ARS)</span>
        <span>Envíos a todo el país por Correo Argentino y Andreani</span>
      </div>
    </footer>
  );
}
