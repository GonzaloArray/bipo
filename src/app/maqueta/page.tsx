import type { Metadata } from 'next';
import Link from 'next/link';
import { CadViewer3D } from '@/components/CadViewer3D';

export const metadata: Metadata = {
  title: 'Maqueta 3D para imprimir (STL) + Lista de componentes',
  description:
    'Inspeccioná la maqueta 3D real 1:1 de Bipo (84 × 66 × 38 mm) con todos sus componentes electrónicos adentro, descargá los STL listos para impresora 3D y armá tu compra en MercadoLibre.',
  alternates: { canonical: '/maqueta' },
};

export default function MaquetaPage() {
  return (
    <>
      <section className="border-b py-12" style={{ borderColor: 'var(--border)' }}>
        <div className="bipo-container">
          <nav className="font-mono-tech mb-4 flex gap-2 text-xs" style={{ color: 'var(--fg-muted)' }}>
            <Link href="/" className="no-underline hover:underline">Inicio</Link>
            <span>/</span>
            <Link href="/armar" className="no-underline hover:underline">Cómo se arma</Link>
            <span>/</span>
            <span>Maqueta 3D e impresión</span>
          </nav>
          <h1 className="font-display m-0 mb-3 text-4xl font-extrabold tracking-tight sm:text-5xl">
            Maqueta 3D lista para impresora 3D.
          </h1>
          <p className="m-0 max-w-2xl text-base" style={{ color: 'var(--fg-muted)' }}>
            Revisá cada pieza en escala 1:1 con los componentes reales adentro (Rayos X y despiece),
            descargá los archivos <strong>.STL</strong> validados sin soportes y revisá la lista exacta
            para comprar en MercadoLibre Argentina.
          </p>
        </div>
      </section>
      <CadViewer3D />
    </>
  );
}
