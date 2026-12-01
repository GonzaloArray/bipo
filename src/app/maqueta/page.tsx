import type { Metadata } from 'next';
import Link from 'next/link';
import { CadViewer3D } from '@/components/CadViewer3D';

export const metadata: Metadata = {
  title: 'Ver a Bipo en 3D y crear su casita en impresora 3D',
  description:
    'Abrí a Bipo en pedacitos, miralo por dentro, descargá su casita lista para impresora 3D y mirá la lista simple de piecitas para armarlo en casa.',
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
            <span>Ver en 3D</span>
          </nav>
          <h1 className="font-display m-0 mb-3 text-4xl font-extrabold tracking-tight sm:text-5xl">
            Mirá a Bipo por dentro y hacé su casita en 3D.
          </h1>
          <p className="m-0 max-w-2xl text-base" style={{ color: 'var(--fg-muted)' }}>
            Abrilo en pedacitos, miralo transparente para ver dónde va cada parte, descargá las
            piezas listas para impresora 3D y mirá qué necesitás para armarlo en casa.
          </p>
        </div>
      </section>
      <CadViewer3D />
    </>
  );
}
