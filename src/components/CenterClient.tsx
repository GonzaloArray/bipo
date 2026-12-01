'use client';

import { useState, type FormEvent } from 'react';
import { useApp } from '@/components/Providers';

interface SerialNav extends Navigator {
  serial?: {
    requestPort: () => Promise<{ getInfo: () => { usbVendorId?: number } }>;
  };
}

export function CenterClient() {
  const { notify } = useApp();
  const [connected, setConnected] = useState(false);
  const [usbMsg, setUsbMsg] = useState('Enchufá la oreja USB-C de tu Bipo en Chrome o Edge para empezar.');
  const [bipoName, setBipoName] = useState('Bipo');
  const [personality, setPersonality] = useState('Curioso y divertido');
  const [city, setCity] = useState('Buenos Aires');
  const [formMsg, setFormMsg] = useState<string | null>(null);

  const connectUsb = async () => {
    const nav = navigator as SerialNav;
    if (!nav.serial) {
      setUsbMsg('Tu navegador no soporta conexión USB directa. Abrí Bipo Center desde Chrome o Edge en computadora.');
      return;
    }
    try {
      setUsbMsg('Elegí el puerto USB de tu Bipo en la ventana del navegador...');
      const port = await nav.serial.requestPort();
      const info = port.getInfo();
      setConnected(true);
      setUsbMsg(`Bipo conectado por su oreja USB-C (ID ${info.usbVendorId ?? 'Espressif'}).`);
      notify('Bipo conectado por USB-C');
    } catch {
      setUsbMsg('Conexión cancelada. Asegurate de usar un cable USB-C de datos y probá de nuevo.');
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!connected) {
      setFormMsg(`Perfil "${bipoName}" listo (${personality} · ${city}). Conectá tu Bipo por USB-C arriba para cargarlo.`);
    } else {
      setFormMsg(`Listo: cargamos a "${bipoName}" (${personality}) en tu Bipo. Desenchufalo o reinicialo para jugar.`);
      notify('Ajustes guardados en tu Bipo');
    }
  };

  return (
    <section className="py-14">
      <div className="bipo-container grid items-start gap-10 md:grid-cols-2">
        <div className="border p-7" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
          <span className="font-mono-tech mb-2 block text-xs uppercase tracking-widest" style={{ color: 'var(--accent)' }}>
            Paso 01 · Conectá la oreja USB-C
          </span>
          <h2 className="font-display m-0 mb-3 text-2xl font-extrabold">Prendelo y actualizalo sin código</h2>
          <p className="m-0 mb-6 text-sm leading-relaxed" style={{ color: 'var(--fg-muted)' }}>
            Enchufá tu Bipo a la compu con un cable USB-C de datos desde Chrome o Edge. Todo se
            carga directo por el cable en segundos, sin instalar programas raros.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={connectUsb}
              className="cursor-pointer rounded-full px-6 py-3 text-sm font-semibold"
              style={{ background: 'var(--fg)', color: 'var(--bg)' }}
            >
              Conectar mi Bipo
            </button>
            <button
              type="button"
              onClick={() =>
                setUsbMsg(
                  connected
                    ? 'Listo para instalar la última versión del software de Bipo (v1.0.1).'
                    : 'Primero conectá tu Bipo con el botón «Conectar mi Bipo».',
                )
              }
              className="cursor-pointer rounded-full border px-5 py-3 text-sm font-semibold"
              style={{ borderColor: 'var(--border-strong)', background: 'transparent' }}
            >
              Actualizar software
            </button>
          </div>
          <div
            className="font-mono-tech mt-5 border p-4 text-xs"
            style={{
              background: 'var(--bg-2)',
              borderColor: connected ? 'var(--accent)' : 'var(--border)',
              color: connected ? 'var(--accent)' : 'var(--fg-muted)',
            }}
          >
            {usbMsg}
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="border p-7"
          style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
        >
          <span className="font-mono-tech mb-2 block text-xs uppercase tracking-widest" style={{ color: 'var(--accent)' }}>
            Paso 02 · Personalidad y voz
          </span>
          <h2 className="font-display m-0 mb-5 text-2xl font-extrabold">Personalizá tu Bipo</h2>

          <div className="mb-4 grid gap-1.5">
            <label htmlFor="c-name" className="text-xs font-semibold">
              ¿Cómo se llama tu Bipo?
            </label>
            <input
              id="c-name"
              type="text"
              value={bipoName}
              onChange={(e) => setBipoName(e.target.value)}
              className="border px-3.5 py-2.5 text-sm"
              style={{ background: 'var(--bg)', borderColor: 'var(--border-strong)' }}
            />
          </div>

          <div className="mb-4 grid gap-1.5">
            <label htmlFor="c-pers" className="text-xs font-semibold">
              Personalidad al hablar
            </label>
            <select
              id="c-pers"
              value={personality}
              onChange={(e) => setPersonality(e.target.value)}
              className="border px-3.5 py-2.5 text-sm"
              style={{ background: 'var(--bg)', borderColor: 'var(--border-strong)' }}
            >
              <option value="Curioso y divertido">Curioso y divertido (ideal para jugar)</option>
              <option value="Profe de robótica y ciencia">Profe de robótica y ciencia</option>
              <option value="Compañero tranquilo de estudio">Compañero tranquilo de estudio</option>
            </select>
          </div>

          <div className="mb-5 grid gap-1.5">
            <label htmlFor="c-city" className="text-xs font-semibold">
              Ciudad (para mostrar el clima en pantalla)
            </label>
            <input
              id="c-city"
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="border px-3.5 py-2.5 text-sm"
              style={{ background: 'var(--bg)', borderColor: 'var(--border-strong)' }}
            />
          </div>

          <button
            type="submit"
            className="cursor-pointer rounded-full px-6 py-3 text-sm font-semibold"
            style={{ background: 'var(--accent)', color: 'var(--accent-fg)' }}
          >
            Guardar en mi Bipo
          </button>

          {formMsg ? (
            <p className="font-mono-tech m-0 mt-4 text-xs" style={{ color: 'var(--accent)' }}>
              {formMsg}
            </p>
          ) : null}
        </form>
      </div>
    </section>
  );
}
