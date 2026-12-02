export default function PaymentStatusLoading() {
  return (
    <section className="py-20" role="status" aria-live="polite">
      <div className="bipo-container max-w-2xl">
        <div
          className="flex flex-col items-center border p-10 text-center"
          style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
        >
          <div
            className="mb-4 h-9 w-9 animate-spin rounded-full border-2 border-t-transparent"
            style={{ borderColor: 'var(--border-strong)', borderTopColor: '#009ee3' }}
          />
          <h1 className="font-display m-0 mb-2 text-2xl font-extrabold">
            Confirmando tu pago con Mercado Pago...
          </h1>
          <p className="m-0 text-sm" style={{ color: 'var(--fg-muted)' }}>
            Esperá un segundo sin cerrar esta ventana mientras verificamos el comprobante.
          </p>
        </div>
      </div>
    </section>
  );
}
