'use client';

import Link from 'next/link';
import { CreditCard, Loader2, ShieldCheck, Trash2, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { MAX_ITEM_QTY, formatARS } from '@/lib/catalog';
import { fetchWithRetry, safeParseJson } from '@/lib/http';
import { useApp } from './Providers';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function CartDrawer() {
  const { cart, cartOpen, closeCart, updateQty, removeItem, clearCart, totals, whatsappMessage, notify } = useApp();
  const [payerName, setPayerName] = useState('');
  const [payerEmail, setPayerEmail] = useState('');
  const [payerPhone, setPayerPhone] = useState('');
  const [mpLoading, setMpLoading] = useState(false);
  const [mpError, setMpError] = useState<string | null>(null);
  const inFlightRef = useRef(false);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!cartOpen) {
      abortRef.current?.abort();
      abortRef.current = null;
      inFlightRef.current = false;
      setMpLoading(false);
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !inFlightRef.current) closeCart();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cartOpen, closeCart]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  if (!cartOpen) return null;

  const handleMercadoPagoCheckout = async () => {
    if (inFlightRef.current || cart.length === 0) return;

    const cleanEmail = payerEmail.trim();
    if (cleanEmail && !EMAIL_RE.test(cleanEmail)) {
      setMpError('Revisá el formato de tu email (o dejalo vacío si preferís completarlo en Mercado Pago).');
      return;
    }

    inFlightRef.current = true;
    setMpLoading(true);
    setMpError(null);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetchWithRetry('/api/mercadopago/preference', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cart.map((it) => ({ id: it.id, qty: it.qty })),
          payerName: payerName.trim() || undefined,
          payerEmail: cleanEmail || undefined,
          payerPhone: payerPhone.trim() || undefined,
        }),
        timeoutMs: 12000,
        retries: 1,
        signal: controller.signal,
      });

      const data = await safeParseJson<{
        ok?: boolean;
        checkoutUrl?: string;
        message?: string;
      }>(res);

      if (!res.ok || !data?.ok || !data.checkoutUrl) {
        setMpError(data?.message || 'No pudimos abrir Mercado Pago ahora. Probá nuevamente o confirmá por WhatsApp.');
        inFlightRef.current = false;
        setMpLoading(false);
        return;
      }

      try {
        const target = new URL(data.checkoutUrl);
        if (target.protocol !== 'https:' || !/(^|\.)mercadopago\.com(\.[a-z]{2})?$/i.test(target.hostname)) {
          throw new Error('untrusted_checkout_host');
        }
        window.location.href = target.toString();
      } catch {
        setMpError('El enlace de pago recibido no es válido. Probá nuevamente.');
        inFlightRef.current = false;
        setMpLoading(false);
      }
    } catch {
      if (!controller.signal.aborted) {
        setMpError('La conexión tardó demasiado o se cortó. Tocá «Pagar con Mercado Pago» para reintentar.');
      }
      inFlightRef.current = false;
      setMpLoading(false);
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/60"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-heading"
      onClick={(e) => {
        if (e.target === e.currentTarget && !inFlightRef.current) closeCart();
      }}
    >
      <div
        className="flex h-full w-full max-w-[440px] flex-col border-l"
        style={{ background: 'var(--bg)', borderColor: 'var(--border-strong)' }}
      >
        <div
          className="flex items-center justify-between border-b px-6 py-4"
          style={{ borderColor: 'var(--border)' }}
        >
          <div className="flex items-center gap-2.5">
            <h3 id="cart-heading" className="font-display m-0 text-lg font-extrabold">
              Tu pedido Bipo
            </h3>
            {totals.count > 0 ? (
              <span
                className="font-mono-tech rounded-full px-2 py-0.5 text-[11px] font-bold"
                style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
              >
                {totals.count}
              </span>
            ) : null}
          </div>
          <div className="flex items-center gap-2">
            {cart.length > 0 ? (
              <button
                type="button"
                disabled={mpLoading}
                onClick={() => {
                  clearCart();
                  setMpError(null);
                  notify('Carrito vaciado');
                }}
                aria-label="Vaciar carrito"
                title="Vaciar carrito"
                className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border px-2.5 text-[11px] font-medium disabled:opacity-40"
                style={{ borderColor: 'var(--border-strong)', color: 'var(--fg-muted)' }}
              >
                <Trash2 size={12} /> Vaciar
              </button>
            ) : null}
            <button
              type="button"
              onClick={closeCart}
              aria-label="Cerrar carrito"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border"
              style={{ borderColor: 'var(--border-strong)' }}
            >
              <X size={15} />
            </button>
          </div>
        </div>

        <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-6 py-5">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center py-16 text-center" style={{ color: 'var(--fg-muted)' }}>
              <p className="mb-1 font-semibold" style={{ color: 'var(--fg)' }}>
                Tu carrito está vacío.
              </p>
              <small className="mb-5 max-w-[28ch]">
                Elegí tu kit didáctico para armar tu primer robot con IA o sumá módulos individuales.
              </small>
              <Link
                href="/robot"
                onClick={closeCart}
                className="inline-flex items-center rounded-full px-5 py-2.5 text-xs font-semibold no-underline"
                style={{ background: 'var(--fg)', color: 'var(--bg)' }}
              >
                Elegir mi Kit Bipo →
              </Link>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.id}
                className="grid grid-cols-[1fr_auto] items-center gap-2 border-b pb-4"
                style={{ borderColor: 'var(--border)' }}
              >
                <div>
                  <strong className="block text-sm leading-snug">{item.name}</strong>
                  {item.meta ? (
                    <small className="mt-0.5 block text-xs" style={{ color: 'var(--fg-muted)' }}>
                      {item.meta}
                    </small>
                  ) : null}
                  <small className="font-mono-tech mt-0.5 block text-[11px]" style={{ color: 'var(--fg-muted)' }}>
                    {formatARS(item.price)} c/u
                  </small>
                </div>
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={mpLoading}
                    onClick={() => updateQty(item.id, -1)}
                    aria-label="Restar unidad"
                    className="h-7 w-7 cursor-pointer rounded border text-xs disabled:opacity-40"
                    style={{ borderColor: 'var(--border-strong)', background: 'var(--surface)' }}
                  >
                    −
                  </button>
                  <span className="font-mono-tech w-5 text-center text-xs">{item.qty}</span>
                  <button
                    type="button"
                    disabled={mpLoading || item.qty >= MAX_ITEM_QTY}
                    onClick={() => updateQty(item.id, 1)}
                    aria-label="Sumar unidad"
                    className="h-7 w-7 cursor-pointer rounded border text-xs disabled:opacity-40"
                    style={{ borderColor: 'var(--border-strong)', background: 'var(--surface)' }}
                  >
                    +
                  </button>
                  <button
                    type="button"
                    disabled={mpLoading}
                    onClick={() => removeItem(item.id)}
                    aria-label="Eliminar producto"
                    className="ml-1 cursor-pointer text-xs opacity-60 hover:opacity-100 disabled:opacity-30"
                  >
                    ✕
                  </button>
                </div>
                <div className="font-mono-tech col-span-2 text-right text-sm font-bold">
                  {formatARS(item.price * item.qty)}
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 ? (
          <div
            className="grid gap-2.5 border-t px-6 py-5"
            style={{ background: 'var(--bg-2)', borderColor: 'var(--border)' }}
          >
            <div className="flex justify-between text-xs" style={{ color: 'var(--fg-muted)' }}>
              <span>Subtotal</span>
              <span>{formatARS(totals.subtotal)}</span>
            </div>
            {totals.discount > 0 ? (
              <div className="flex justify-between text-xs font-semibold" style={{ color: 'var(--accent)' }}>
                <span>Descuento combo 6 módulos (-10%)</span>
                <span>-{formatARS(totals.discount)}</span>
              </div>
            ) : null}
            <div className="flex justify-between text-xs" style={{ color: 'var(--fg-muted)' }}>
              <span>Envío a todo el país</span>
              <span style={{ color: totals.freeShip ? 'var(--accent)' : undefined, fontWeight: totals.freeShip ? 600 : 400 }}>
                {totals.freeShip ? '¡Gratis!' : `Faltan ${formatARS(totals.freeShipRemaining)} para gratis`}
              </span>
            </div>
            <div
              className="font-mono-tech flex justify-between border-t pt-2.5 text-base font-bold"
              style={{ borderColor: 'var(--border)' }}
            >
              <span>Total</span>
              <span>{formatARS(totals.total)} ARS</span>
            </div>

            <div className="mt-1 grid grid-cols-1 gap-2">
              <input
                type="text"
                value={payerName}
                onChange={(e) => setPayerName(e.target.value)}
                placeholder="Tu nombre (opcional)"
                aria-label="Tu nombre"
                className="w-full border px-3 py-2 text-xs"
                style={{ background: 'var(--surface)', borderColor: 'var(--border-strong)' }}
              />
              <input
                type="email"
                value={payerEmail}
                onChange={(e) => {
                  setPayerEmail(e.target.value);
                  if (mpError) setMpError(null);
                }}
                placeholder="Tu email (opcional)"
                aria-label="Tu email"
                className="w-full border px-3 py-2 text-xs"
                style={{ background: 'var(--surface)', borderColor: 'var(--border-strong)' }}
              />
              <input
                type="tel"
                value={payerPhone}
                onChange={(e) => setPayerPhone(e.target.value)}
                placeholder="Tu teléfono / WhatsApp (opcional)"
                aria-label="Tu teléfono"
                className="w-full border px-3 py-2 text-xs"
                style={{ background: 'var(--surface)', borderColor: 'var(--border-strong)' }}
              />
            </div>

            <button
              type="button"
              onClick={handleMercadoPagoCheckout}
              disabled={mpLoading}
              className="mt-1 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full py-3 text-sm font-bold text-white transition-opacity hover:opacity-95 disabled:cursor-wait disabled:opacity-70"
              style={{ background: '#009ee3' }}
            >
              {mpLoading ? <Loader2 size={15} className="animate-spin" /> : <CreditCard size={15} />}
              {mpLoading ? 'Abriendo Mercado Pago...' : 'Pagar con Mercado Pago'}
            </button>

            <span
              className="inline-flex items-center justify-center gap-1.5 text-[11px]"
              style={{ color: 'var(--fg-muted)' }}
            >
              <ShieldCheck size={12} /> Tarjeta, débito, cuotas o dinero en cuenta · Compra protegida
            </span>

            {mpError ? (
              <p
                role="alert"
                className="m-0 border p-2.5 text-xs leading-relaxed"
                style={{
                  borderColor: 'var(--border-strong)',
                  background: 'var(--surface)',
                  color: 'var(--fg)',
                }}
              >
                {mpError}
              </p>
            ) : null}

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(whatsappMessage).then(() => notify('Pedido copiado'));
                }}
                className="cursor-pointer rounded-full border py-2 text-xs font-semibold"
                style={{ borderColor: 'var(--border-strong)', background: 'transparent' }}
              >
                Copiar pedido
              </button>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(whatsappMessage)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center rounded-full border py-2 text-xs font-semibold no-underline"
                style={{ borderColor: 'var(--border-strong)', color: 'var(--fg)' }}
              >
                Consultar por WhatsApp
              </a>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
