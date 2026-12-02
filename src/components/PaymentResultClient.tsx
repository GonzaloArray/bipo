'use client';

import Link from 'next/link';
import { CheckCircle2, Clock, Download, RotateCcw, XCircle } from 'lucide-react';
import { useEffect } from 'react';
import { useApp } from '@/components/Providers';

interface PaymentResultClientProps {
  status: 'exito' | 'pendiente' | 'error';
  verified?: boolean;
  paymentId?: string;
  externalReference?: string;
}

const CONTENT = {
  exito: {
    eyebrow: '¡PAGO CONFIRMADO!',
    title: '¡Tu Bipo ya está en camino a casa!',
    desc: 'Recibimos tu pago por Mercado Pago. En breve nos comunicamos para coordinar el envío a tu domicilio en Argentina. Mientras llega la caja, ya podés bajar el Mapa de Aventura.',
    icon: CheckCircle2,
    accent: '#16a34a',
  },
  pendiente: {
    eyebrow: 'PAGO EN PROCESO',
    title: 'Tu pago está esperando acreditación.',
    desc: 'Si elegiste pago en efectivo o transferencia en Mercado Pago, apenas se acredite te confirmamos el despacho de tu caja Bipo.',
    icon: Clock,
    accent: '#d97706',
  },
  error: {
    eyebrow: 'NO SE COMPLETÓ EL PAGO',
    title: 'No pudimos confirmar el pago todavía.',
    desc: 'No te preocupes: no se cobró nada y tus productos siguen guardados en el carrito para que pruebes con otro medio de pago.',
    icon: XCircle,
    accent: '#dc2626',
  },
} as const;

export function PaymentResultClient({ status, verified = false, paymentId, externalReference }: PaymentResultClientProps) {
  const { clearCart, openCart } = useApp();
  const cfg = CONTENT[status];
  const Icon = cfg.icon;

  useEffect(() => {
    if (status === 'exito' && verified) {
      clearCart();
    }
  }, [status, verified, clearCart]);

  return (
    <section className="py-16 md:py-24">
      <div className="bipo-container max-w-2xl">
        <div className="border p-8 sm:p-10" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
          <div className="mb-4 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest" style={{ color: cfg.accent }}>
            <Icon size={18} />
            <span className="font-mono-tech">{cfg.eyebrow}</span>
          </div>

          <h1 className="font-display m-0 mb-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
            {cfg.title}
          </h1>

          <p className="m-0 mb-6 text-sm leading-relaxed sm:text-base" style={{ color: 'var(--fg-muted)' }}>
            {cfg.desc}
          </p>

          {paymentId || externalReference ? (
            <div
              className="font-mono-tech mb-7 grid gap-1 border p-4 text-xs"
              style={{ background: 'var(--bg-2)', borderColor: 'var(--border)', color: 'var(--fg-muted)' }}
            >
              {paymentId ? <div>Comprobante Mercado Pago: #{paymentId}</div> : null}
              {externalReference ? <div>Pedido Bipo: {externalReference}</div> : null}
            </div>
          ) : null}

          <div className="flex flex-wrap items-center gap-3">
            {status === 'error' ? (
              <button
                type="button"
                onClick={openCart}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold"
                style={{ background: 'var(--fg)', color: 'var(--bg)' }}
              >
                <RotateCcw size={14} /> Volver al carrito
              </button>
            ) : (
              <a
                href="/downloads/bipo-mapa-de-armado.pdf"
                download="bipo-mapa-de-armado.pdf"
                className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold no-underline"
                style={{ background: 'var(--accent)', color: 'var(--accent-fg)' }}
              >
                <Download size={14} /> Descargar Mapa de Aventura (PDF)
              </a>
            )}

            <Link
              href="/armar"
              className="inline-flex items-center rounded-full border px-5 py-3 text-sm font-semibold no-underline"
              style={{ borderColor: 'var(--border-strong)', color: 'var(--fg)' }}
            >
              Ver los 6 pasos de armado →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
