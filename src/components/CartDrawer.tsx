'use client';

import { X } from 'lucide-react';
import { formatARS } from '@/lib/catalog';
import { useApp } from './Providers';

export function CartDrawer() {
  const { cart, cartOpen, closeCart, updateQty, removeItem, totals, whatsappMessage, notify } = useApp();

  if (!cartOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/60"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-heading"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeCart();
      }}
    >
      <div
        className="flex h-full w-full max-w-[440px] flex-col border-l"
        style={{ background: 'var(--bg)', borderColor: 'var(--border-strong)' }}
      >
        <div
          className="flex items-center justify-between border-b px-6 py-5"
          style={{ borderColor: 'var(--border)' }}
        >
          <h3 id="cart-heading" className="font-display m-0 text-lg font-black">
            Tu carrito Bipo
          </h3>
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

        <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-6 py-5">
          {cart.length === 0 ? (
            <div className="py-16 text-center" style={{ color: 'var(--fg-muted)' }}>
              <p className="mb-1 font-medium">Tu carrito está vacío.</p>
              <small>Elegí tu Bipo armado, un kit o componentes sueltos.</small>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.id}
                className="grid grid-cols-[1fr_auto] items-center gap-2 border-b pb-4"
                style={{ borderColor: 'var(--border)' }}
              >
                <div>
                  <strong className="block text-sm">{item.name}</strong>
                  <small className="text-xs" style={{ color: 'var(--fg-muted)' }}>
                    {item.meta || `${formatARS(item.price)} c/u`}
                  </small>
                </div>
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => updateQty(item.id, -1)}
                    aria-label="Restar unidad"
                    className="h-7 w-7 cursor-pointer rounded border text-xs"
                    style={{ borderColor: 'var(--border-strong)', background: 'var(--surface)' }}
                  >
                    −
                  </button>
                  <span className="font-mono-tech w-5 text-center text-xs">{item.qty}</span>
                  <button
                    type="button"
                    onClick={() => updateQty(item.id, 1)}
                    aria-label="Sumar unidad"
                    className="h-7 w-7 cursor-pointer rounded border text-xs"
                    style={{ borderColor: 'var(--border-strong)', background: 'var(--surface)' }}
                  >
                    +
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    aria-label="Eliminar"
                    className="ml-1 cursor-pointer text-xs opacity-60 hover:opacity-100"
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
            className="grid gap-2 border-t px-6 py-5"
            style={{ background: 'var(--bg-2)', borderColor: 'var(--border)' }}
          >
            <div className="flex justify-between text-sm" style={{ color: 'var(--fg-muted)' }}>
              <span>Subtotal</span>
              <span>{formatARS(totals.subtotal)}</span>
            </div>
            {totals.discount > 0 ? (
              <div className="flex justify-between text-sm font-semibold" style={{ color: 'var(--accent)' }}>
                <span>Descuento Kit 6 piezas (-10%)</span>
                <span>-{formatARS(totals.discount)}</span>
              </div>
            ) : null}
            <div className="flex justify-between text-sm" style={{ color: 'var(--fg-muted)' }}>
              <span>Envío Argentina</span>
              <span>{totals.freeShip ? 'Bonificado' : 'A coordinar'}</span>
            </div>
            <div
              className="font-mono-tech flex justify-between border-t pt-2.5 text-base font-bold"
              style={{ borderColor: 'var(--border)' }}
            >
              <span>Total</span>
              <span>{formatARS(totals.total)} ARS</span>
            </div>

            <div className="mt-2 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(whatsappMessage).then(() => notify('Pedido copiado'));
                }}
                className="cursor-pointer rounded-full border py-2.5 text-sm font-semibold"
                style={{ borderColor: 'var(--border-strong)', background: 'transparent' }}
              >
                Copiar
              </button>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(whatsappMessage)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center rounded-full py-2.5 text-sm font-semibold no-underline"
                style={{ background: 'var(--accent)', color: 'var(--accent-fg)' }}
              >
                Confirmar pedido
              </a>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
