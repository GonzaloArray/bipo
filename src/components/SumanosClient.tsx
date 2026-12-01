'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { BipoCajitaCanvas } from '@/components/BipoCajitaCanvas';
import { useApp } from '@/components/Providers';
import { SUMANOS_PRESETS } from '@/lib/catalog';

export function SumanosClient() {
  const { addItem, openCart, notify } = useApp();
  const [presetId, setPresetId] = useState(SUMANOS_PRESETS[0]!.id);
  const [screenMode, setScreenMode] = useState('ojos');
  const [mood, setMood] = useState('reposo');
  const [reply, setReply] = useState(
    'Elegí un agente de Sumanos para probar cómo responde desde tu cajita Bipo.',
  );
  const [customLine, setCustomLine] = useState('');
  const [botName, setBotName] = useState('Agente Sumanos');
  const [endpoint, setEndpoint] = useState('https://app.sumanos.com/mcp');
  const [token, setToken] = useState('');
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const runPreset = (id: string) => {
    const ag = SUMANOS_PRESETS.find((x) => x.id === id);
    if (!ag) return;
    setPresetId(id);
    setScreenMode('ojos');
    setMood('escucha');
    setReply(`Escuchando: ${ag.prompt}`);
    setTimeout(() => {
      setScreenMode('sumanos');
      setCustomLine(ag.screenLine);
      setReply(ag.reply);
    }, 450);
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    try {
      localStorage.setItem('bipo_sumanos_cfg', JSON.stringify({ botName, endpoint }));
    } catch {}
    setScreenMode('sumanos');
    setCustomLine(`${botName} vinculado. Listo para cargar por la oreja USB-C.`);
    setSavedMsg(`Perfil "${botName}" guardado. Abrí Bipo Center para grabarlo en tu placa.`);
    notify('Perfil Sumanos guardado');
  };

  return (
    <section className="py-14">
      <div className="bipo-container grid items-start gap-12 lg:grid-cols-[0.95fr_1.05fr]">
        <div
          className="rounded-3xl border p-6 lg:sticky lg:top-24"
          style={{ background: 'var(--stage-bg)', borderColor: 'var(--border)' }}
        >
          <div
            className="font-mono-tech mb-2 flex items-center justify-between text-[11px] uppercase tracking-wider"
            style={{ color: 'var(--fg-muted)' }}
          >
            <span>Bipo × Sumanos · MCP</span>
            <span>{botName}</span>
          </div>
          <BipoCajitaCanvas
            state={{
              shell: 'hueso',
              buttonColor: 'celeste',
              mood,
              screenMode,
              badgeText: 'SUMANOS',
              customLine,
            }}
            onTap={() => runPreset(presetId)}
          />
          <p className="m-0 mt-4 min-h-[3rem] text-center text-sm" style={{ color: 'var(--fg-muted)' }}>
            {reply}
          </p>
        </div>

        <div className="flex flex-col gap-8">
          <div className="border-b pb-8" style={{ borderColor: 'var(--border)' }}>
            <strong
              className="font-mono-tech mb-3 block text-xs uppercase tracking-widest"
              style={{ color: 'var(--fg-muted)' }}
            >
              01 · Probá un agente Sumanos en vivo
            </strong>
            <div className="grid gap-3">
              {SUMANOS_PRESETS.map((ag) => (
                <button
                  key={ag.id}
                  type="button"
                  onClick={() => runPreset(ag.id)}
                  className="cursor-pointer rounded-2xl border p-4 text-left transition-colors"
                  style={{
                    borderColor: presetId === ag.id ? 'var(--accent)' : 'var(--border)',
                    background: presetId === ag.id ? 'var(--accent-soft)' : 'var(--surface)',
                  }}
                >
                  <div className="mb-1 flex items-baseline justify-between">
                    <strong className="text-sm">{ag.name}</strong>
                    <span className="font-mono-tech text-xs" style={{ color: 'var(--accent)' }}>
                      {ag.role} →
                    </span>
                  </div>
                  <p className="m-0 text-xs" style={{ color: 'var(--fg-muted)' }}>
                    {ag.prompt}
                  </p>
                </button>
              ))}
            </div>
          </div>

          <form
            onSubmit={handleSave}
            className="rounded-2xl border p-6"
            style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
          >
            <strong
              className="font-mono-tech mb-4 block text-xs uppercase tracking-widest"
              style={{ color: 'var(--accent)' }}
            >
              02 · Poné tu bot de Sumanos en tu Bipo
            </strong>

            <div className="mb-4 grid gap-1.5">
              <label htmlFor="s-name" className="text-xs font-semibold">
                Nombre de tu agente
              </label>
              <input
                id="s-name"
                type="text"
                value={botName}
                onChange={(e) => setBotName(e.target.value)}
                className="font-mono-tech rounded-xl border px-3.5 py-2.5 text-sm"
                style={{ background: 'var(--bg)', borderColor: 'var(--border-strong)' }}
              />
            </div>

            <div className="mb-4 grid gap-1.5">
              <label htmlFor="s-url" className="text-xs font-semibold">
                Endpoint MCP de Sumanos
              </label>
              <input
                id="s-url"
                type="url"
                value={endpoint}
                onChange={(e) => setEndpoint(e.target.value)}
                className="font-mono-tech rounded-xl border px-3.5 py-2.5 text-sm"
                style={{ background: 'var(--bg)', borderColor: 'var(--border-strong)' }}
              />
            </div>

            <div className="mb-5 grid gap-1.5">
              <label htmlFor="s-tok" className="text-xs font-semibold">
                API Key / Token (viaja solo por cable USB-C a tu Bipo)
              </label>
              <input
                id="s-tok"
                type="password"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="smn_live_..."
                className="font-mono-tech rounded-xl border px-3.5 py-2.5 text-sm"
                style={{ background: 'var(--bg)', borderColor: 'var(--border-strong)' }}
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                className="cursor-pointer rounded-full px-6 py-2.5 text-sm font-semibold"
                style={{ background: 'var(--fg)', color: 'var(--bg)' }}
              >
                Guardar perfil
              </button>
              <Link
                href="/center"
                className="rounded-full border px-5 py-2.5 text-sm font-semibold no-underline"
                style={{ borderColor: 'var(--border-strong)' }}
              >
                Cargar por oreja USB-C →
              </Link>
            </div>

            {savedMsg ? (
              <p className="font-mono-tech m-0 mt-4 text-xs" style={{ color: 'var(--accent)' }}>
                {savedMsg}
              </p>
            ) : null}
          </form>

          <div
            className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border p-6"
            style={{ background: 'var(--bg-2)', borderColor: 'var(--border)' }}
          >
            <div>
              <strong className="font-display block text-lg font-black">Bipo × Sumanos Ready</strong>
              <span className="text-xs" style={{ color: 'var(--fg-muted)' }}>
                Cajita armada y pre-configurada para tu agente de Sumanos · $149.900 ARS
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                addItem({
                  id: 'bipo-sumanos-ready',
                  name: 'Bipo × Sumanos Ready (Armado)',
                  meta: `Pre-configurado para ${botName}`,
                  price: 149900,
                });
                openCart();
              }}
              className="cursor-pointer rounded-full px-6 py-2.5 text-sm font-semibold"
              style={{ background: 'var(--accent)', color: 'var(--accent-fg)' }}
            >
              Comprar Bipo
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
