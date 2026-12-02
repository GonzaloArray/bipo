export default function GlobalLoading() {
  return (
    <div
      className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-6 py-16 text-center"
      role="status"
      aria-live="polite"
    >
      <div
        className="h-9 w-9 animate-spin rounded-full border-2 border-t-transparent"
        style={{ borderColor: 'var(--border-strong)', borderTopColor: 'var(--accent)' }}
      />
      <p className="font-mono-tech m-0 text-xs uppercase tracking-widest" style={{ color: 'var(--fg-muted)' }}>
        Despertando a Bipo...
      </p>
    </div>
  );
}
