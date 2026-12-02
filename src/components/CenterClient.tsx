'use client';

import { Loader2, Mic, ShieldCheck, Usb } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Bipo3DStage } from '@/components/Bipo3DStage';
import { useApp } from '@/components/Providers';

interface SerialPortLike {
  open: (options: { baudRate: number }) => Promise<void>;
  close: () => Promise<void>;
  addEventListener?: (type: string, listener: () => void) => void;
  removeEventListener?: (type: string, listener: () => void) => void;
  readable?: ReadableStream<Uint8Array> | null;
  writable?: WritableStream<Uint8Array> | null;
  getInfo: () => { usbVendorId?: number };
}

interface SerialNav extends Navigator {
  serial?: {
    requestPort: () => Promise<SerialPortLike>;
  };
}

type PersonalityKey = 'Curioso y divertido' | 'Profe de robótica y ciencia' | 'Compañero tranquilo de estudio';
type AgeBand = '6-8' | '9-12' | '13+';

interface SamplePrompt {
  id: string;
  question: string;
  mood: string;
  replies: Record<PersonalityKey, string>;
}

const SAMPLE_PROMPTS: SamplePrompt[] = [
  {
    id: 'cielo',
    question: '¿Por qué el cielo es celeste?',
    mood: 'feliz',
    replies: {
      'Curioso y divertido':
        '¡Buenísima pregunta! La luz del sol trae todos los colores mezclados, pero el aire desparrama mucho mejor el celeste, ¡como si el cielo pintara todo con luz!',
      'Profe de robótica y ciencia':
        'Se llama dispersión de Rayleigh: las ondas de luz azul son más cortas y chocan con las moléculas de la atmósfera, rebotando en todas direcciones hacia tus ojos.',
      'Compañero tranquilo de estudio':
        'El sol emite luz blanca que contiene todos los colores. Al entrar a la atmósfera, la luz azul se dispersa más que las demás y por eso vemos el cielo celeste.',
    },
  },
  {
    id: 'tabla',
    question: 'Ayudame con 7 × 8',
    mood: 'risa',
    replies: {
      'Curioso y divertido':
        '¡Truco infalible! Pensá en 5, 6, 7, 8 en orden: 56 = 7 × 8. ¡A que ahora no te la olvidás nunca más!',
      'Profe de robótica y ciencia':
        '7 × 8 es 56. Podés calcularlo rápido haciendo 7 × 4 = 28 y duplicándolo: 28 + 28 = 56. Así piensan también los algoritmos.',
      'Compañero tranquilo de estudio':
        'Vamos paso a paso: 7 × 5 es 35, más 7 × 3 que es 21. Si sumás 35 + 21 te da 56. ¿Querés practicar otra?',
    },
  },
  {
    id: 'cuento',
    question: 'Contame un cuento corto',
    mood: 'carino',
    replies: {
      'Curioso y divertido':
        'Había una vez un tornillito curioso que soñaba con ser robot. Un día encontró un visor brillante y juntos aprendieron a inventar estrellas en el techo.',
      'Profe de robótica y ciencia':
        'En un taller pequeño, una placa diminuta despertó al recibir 5 voltios. Al principio solo parpadeaba, hasta que descubrió que preguntar era su superpoder.',
      'Compañero tranquilo de estudio':
        'Bajo una lámpara tibia, un pequeño robot guardaba cada pregunta del día en su memoria, esperando la mañana siguiente para seguir descubriendo el mundo.',
    },
  },
];

const PROFILE_STORAGE_KEY = 'bipo_center_profile_v1';

export function CenterClient() {
  const { notify } = useApp();
  const [connected, setConnected] = useState(false);
  const [usbConnecting, setUsbConnecting] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [usbMsg, setUsbMsg] = useState('Conectá el cable USB-C en el puerto lateral de Bipo para configurarlo.');
  const [bipoName, setBipoName] = useState('Bipo');
  const [personality, setPersonality] = useState<PersonalityKey>('Curioso y divertido');
  const [ageBand, setAgeBand] = useState<AgeBand>('9-12');
  const [city, setCity] = useState('Buenos Aires');
  const [wifiSsid, setWifiSsid] = useState('');
  const [wifiPass, setWifiPass] = useState('');
  const [aiApiKey, setAiApiKey] = useState('');
  const [quietHours, setQuietHours] = useState(true);
  const [pushToTalkOnly, setPushToTalkOnly] = useState(true);
  const [safeMode, setSafeMode] = useState(true);

  const [simMood, setSimMood] = useState('reposo');
  const [simStatus, setSimStatus] = useState<'idle' | 'listening' | 'thinking' | 'speaking'>('idle');
  const [simQuestion, setSimQuestion] = useState<string | null>(null);
  const [simReply, setSimReply] = useState<string>(
    'Tocá una pregunta de prueba abajo para ver cómo reacciona y contesta Bipo según la personalidad elegida.',
  );
  const [formMsg, setFormMsg] = useState<string | null>(null);
  const timersRef = useRef<number[]>([]);
  const portRef = useRef<SerialPortLike | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw) as Partial<{
        bipoName: string;
        personality: PersonalityKey;
        ageBand: AgeBand;
        city: string;
        quietHours: boolean;
        pushToTalkOnly: boolean;
        safeMode: boolean;
      }>;
      if (saved.bipoName) setBipoName(saved.bipoName);
      if (saved.personality) setPersonality(saved.personality);
      if (saved.ageBand) setAgeBand(saved.ageBand);
      if (saved.city) setCity(saved.city);
      if (typeof saved.quietHours === 'boolean') setQuietHours(saved.quietHours);
      if (typeof saved.pushToTalkOnly === 'boolean') setPushToTalkOnly(saved.pushToTalkOnly);
      if (typeof saved.safeMode === 'boolean') setSafeMode(saved.safeMode);
    } catch {}
  }, []);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      portRef.current?.close().catch(() => {});
      portRef.current = null;
    };
  }, []);

  const runSamplePrompt = (prompt: SamplePrompt) => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];

    setSimQuestion(prompt.question);
    setSimStatus('listening');
    setSimMood('escucha');
    setSimReply(`Escuchando: «${prompt.question}»...`);

    const t1 = window.setTimeout(() => {
      setSimStatus('thinking');
      setSimMood('pensando');
      setSimReply(`${bipoName} está pensando una respuesta para ${ageBand} años...`);
    }, 520);

    const t2 = window.setTimeout(() => {
      setSimStatus('speaking');
      setSimMood(prompt.mood);
      setSimReply(prompt.replies[personality]);
    }, 1180);

    timersRef.current.push(t1, t2);
  };

  const sendSerialJson = async (payload: Record<string, unknown>, timeoutMs = 4000): Promise<boolean> => {
    const port = portRef.current;
    if (!port?.writable) return false;
    const writer = port.writable.getWriter();
    try {
      const encoded = new TextEncoder().encode(`${JSON.stringify(payload)}\n`);
      await Promise.race([
        writer.write(encoded),
        new Promise<never>((_, reject) =>
          window.setTimeout(() => reject(new Error('serial_write_timeout')), timeoutMs),
        ),
      ]);
      return true;
    } finally {
      writer.releaseLock();
    }
  };

  const connectUsb = async () => {
    if (usbConnecting) return;
    const nav = navigator as SerialNav;
    if (!nav.serial) {
      setUsbMsg('Para conectar el cable abrí esta página desde Chrome o Edge en una computadora.');
      return;
    }
    setUsbConnecting(true);
    try {
      setUsbMsg('Elegí tu Bipo en la ventanita que apareció arriba...');
      if (portRef.current) {
        await portRef.current.close().catch(() => {});
        portRef.current = null;
      }
      const port = await nav.serial.requestPort();
      await port.open({ baudRate: 115200 });
      port.addEventListener?.('disconnect', () => {
        portRef.current = null;
        setConnected(false);
        setUsbMsg('Se desconectó el cable de Bipo. Volvelo a enchufar cuando quieras.');
      });
      portRef.current = port;
      setConnected(true);
      setSimMood('exito');
      await sendSerialJson({ cmd: 'ping' });
      setUsbMsg('¡Genial! Tu Bipo ya está conectado por su cable del costado y listo para recibir su voz.');
      notify('¡Bipo conectado!');
    } catch {
      setConnected(false);
      setUsbMsg('No se conectó todavía. Revisá que el cable esté bien enchufado y probá de nuevo.');
    } finally {
      setUsbConnecting(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (savingProfile) return;
    setSavingProfile(true);
    try {
      try {
        localStorage.setItem(
          PROFILE_STORAGE_KEY,
          JSON.stringify({ bipoName, personality, ageBand, city, quietHours, pushToTalkOnly, safeMode }),
        );
      } catch {}

      setSimMood('feliz');
      if (!connected || !portRef.current) {
        setFormMsg(
          `¡Guardado! «${bipoName}» está listo (${personality} · ${ageBand} años · ${city}). Cuando enchufes el cable del costado, tocá «Conectar mi Bipo» y volvé a guardar para pasárselo al robot.`,
        );
        notify('Perfil guardado en este navegador');
        return;
      }

      const ok = await sendSerialJson({
        cmd: 'set_config',
        name: bipoName,
        personality,
        age: ageBand,
        city,
        quietHours,
        pushToTalk: pushToTalkOnly,
        safeMode,
        wifiSsid: wifiSsid.trim() || undefined,
        wifiPass: wifiPass || undefined,
        apiKey: aiApiKey.trim() || undefined,
      });
      if (ok) {
        setFormMsg(
          `¡Listo! Enviamos el nombre «${bipoName}», el Wi-Fi y su personalidad directo al cerebro de tu Bipo. Presioná el botón lateral para conversar.`,
        );
        notify('¡Configuración cargada en tu Bipo!');
      } else {
        setFormMsg('No pudimos escribir en el cable. Probá desconectar y conectar tu Bipo de nuevo.');
      }
    } catch {
      setFormMsg('Se cortó la conexión o tardó demasiado. Revisá que el cable esté firme y volvé a tocar guardar.');
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <section className="py-12 md:py-16">
      <div className="bipo-container grid items-start gap-8 lg:grid-cols-[1.05fr_0.95fr]">
        {/* Left: Live 3D Voice & Personality Simulator + USB-C Bridge */}
        <div className="flex flex-col gap-6">
          <div className="border p-5 sm:p-6" style={{ background: 'var(--bg-2)', borderColor: 'var(--border)' }}>
            <div
              className="font-mono-tech mb-1 flex flex-wrap items-center justify-between gap-2 text-[11px] uppercase tracking-wider"
              style={{ color: 'var(--fg-muted)' }}
            >
              <span>Simulador en vivo · {bipoName}</span>
              <span style={{ color: 'var(--accent)' }}>
                {simStatus === 'listening'
                  ? 'Escuchando...'
                  : simStatus === 'thinking'
                    ? 'Pensando...'
                    : simStatus === 'speaking'
                      ? 'Respondiendo'
                      : `${personality} · ${ageBand} años`}
              </span>
            </div>

            <Bipo3DStage
              shell="hueso"
              buttonColor="celeste"
              mood={simMood}
              screenMode="ojos"
              exploded={false}
              compact
            />

            <div
              className="mt-2 border p-4 text-sm leading-relaxed"
              style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
            >
              {simQuestion ? (
                <span className="font-mono-tech mb-1.5 block text-[11px]" style={{ color: 'var(--fg-muted)' }}>
                  Pregunta: «{simQuestion}»
                </span>
              ) : null}
              <p className="m-0" style={{ color: 'var(--fg)' }}>
                {simReply}
              </p>
            </div>

            <div className="mt-4">
              <span
                className="font-mono-tech mb-2 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-wider"
                style={{ color: 'var(--fg-muted)' }}
              >
                <Mic size={12} /> Probá cómo contesta tu Bipo:
              </span>
              <div className="flex flex-wrap gap-2">
                {SAMPLE_PROMPTS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => runSamplePrompt(p)}
                    className="cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors"
                    style={{
                      borderColor: simQuestion === p.question ? 'var(--accent)' : 'var(--border-strong)',
                      background: simQuestion === p.question ? 'var(--accent-soft)' : 'transparent',
                      color: simQuestion === p.question ? 'var(--accent)' : 'var(--fg)',
                    }}
                  >
                    {p.question}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="border p-6" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
            <span
              className="font-mono-tech mb-2 inline-flex items-center gap-1.5 text-xs uppercase tracking-widest"
              style={{ color: 'var(--accent)' }}
            >
              <Usb size={13} /> Paso 01 · Conectá el cable USB-C
            </span>
            <h2 className="font-display m-0 mb-2 text-xl font-extrabold">Configuralo desde el navegador en segundos</h2>
            <p className="m-0 mb-5 text-sm leading-relaxed" style={{ color: 'var(--fg-muted)' }}>
              Conectá el cable USB-C incluido en el puerto lateral de Bipo. Se configura y actualiza
              directamente desde Chrome o Edge, sin instalar software adicional.
            </p>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                disabled={usbConnecting}
                onClick={connectUsb}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold disabled:cursor-wait disabled:opacity-70 sm:text-sm"
                style={{ background: 'var(--fg)', color: 'var(--bg)' }}
              >
                {usbConnecting ? <Loader2 size={14} className="animate-spin" /> : null}
                {usbConnecting ? 'Conectando...' : connected ? 'Reconectar mi Bipo' : 'Conectar mi Bipo'}
              </button>
              <button
                type="button"
                onClick={() =>
                  setUsbMsg(
                    connected
                      ? '¡Listo! Tu Bipo tiene todas las ideas y voces nuevas al día.'
                      : 'Primero enchufá el cable y tocá «Conectar mi Bipo».',
                  )
                }
                className="cursor-pointer rounded-full border px-5 py-2.5 text-xs font-semibold sm:text-sm"
                style={{ borderColor: 'var(--border-strong)', background: 'transparent' }}
              >
                Cargar mejoras nuevas
              </button>
            </div>
            <div
              className="font-mono-tech mt-4 border p-3.5 text-xs"
              style={{
                background: 'var(--bg-2)',
                borderColor: connected ? 'var(--accent)' : 'var(--border)',
                color: connected ? 'var(--accent)' : 'var(--fg-muted)',
              }}
            >
              {usbMsg}
            </div>
          </div>
        </div>

        {/* Right: Parent Configuration & Safety Controls */}
        <form
          onSubmit={handleSubmit}
          className="border p-6 sm:p-7"
          style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
        >
          <span className="font-mono-tech mb-2 block text-xs uppercase tracking-widest" style={{ color: 'var(--accent)' }}>
            Paso 02 · Personalidad y control para padres
          </span>
          <h2 className="font-display m-0 mb-5 text-2xl font-extrabold">Personalizá cómo acompaña en casa</h2>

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
              onChange={(e) => setPersonality(e.target.value as PersonalityKey)}
              className="border px-3.5 py-2.5 text-sm"
              style={{ background: 'var(--bg)', borderColor: 'var(--border-strong)' }}
            >
              <option value="Curioso y divertido">Curioso y divertido (ideal para jugar)</option>
              <option value="Profe de robótica y ciencia">Profe de robótica y ciencia</option>
              <option value="Compañero tranquilo de estudio">Compañero tranquilo de estudio</option>
            </select>
          </div>

          <div className="mb-4 grid gap-1.5">
            <span className="text-xs font-semibold">Nivel de lenguaje según edad</span>
            <div className="grid grid-cols-3 gap-2">
              {(['6-8', '9-12', '13+'] as const).map((band) => (
                <button
                  key={band}
                  type="button"
                  onClick={() => setAgeBand(band)}
                  className="cursor-pointer border py-2 text-xs font-semibold transition-colors"
                  style={{
                    borderColor: ageBand === band ? 'var(--accent)' : 'var(--border-strong)',
                    background: ageBand === band ? 'var(--accent-soft)' : 'var(--bg)',
                    color: ageBand === band ? 'var(--accent)' : 'var(--fg-muted)',
                  }}
                >
                  {band} años
                </button>
              ))}
            </div>
          </div>

          <div className="mb-6 grid gap-1.5">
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

          <details
            className="mb-6 border p-4"
            style={{ background: 'var(--bg)', borderColor: 'var(--border)' }}
          >
            <summary className="flex cursor-pointer list-none items-center justify-between text-xs font-bold">
              <span>Wi-Fi de casa y llave de voz (para grandes)</span>
              <span style={{ color: 'var(--accent)' }}>Abrir</span>
            </summary>
            <div className="mt-4 grid gap-3">
              <div className="grid gap-1">
                <label htmlFor="c-ssid" className="text-xs font-semibold">
                  Nombre del Wi-Fi de casa (2.4 GHz)
                </label>
                <input
                  id="c-ssid"
                  type="text"
                  value={wifiSsid}
                  onChange={(e) => setWifiSsid(e.target.value)}
                  placeholder="Ej: Casa_WiFi"
                  className="border px-3 py-2 text-xs"
                  style={{ background: 'var(--surface)', borderColor: 'var(--border-strong)' }}
                />
              </div>
              <div className="grid gap-1">
                <label htmlFor="c-wpass" className="text-xs font-semibold">
                  Contraseña del Wi-Fi
                </label>
                <input
                  id="c-wpass"
                  type="password"
                  value={wifiPass}
                  onChange={(e) => setWifiPass(e.target.value)}
                  placeholder="Se guarda directo adentro de tu Bipo"
                  className="border px-3 py-2 text-xs"
                  style={{ background: 'var(--surface)', borderColor: 'var(--border-strong)' }}
                />
              </div>
              <div className="grid gap-1">
                <label htmlFor="c-key" className="text-xs font-semibold">
                  Llave de IA (opcional, solo se envía por cable a tu Bipo)
                </label>
                <input
                  id="c-key"
                  type="password"
                  value={aiApiKey}
                  onChange={(e) => setAiApiKey(e.target.value)}
                  placeholder="sk-..."
                  className="border px-3 py-2 text-xs"
                  style={{ background: 'var(--surface)', borderColor: 'var(--border-strong)' }}
                />
              </div>
            </div>
          </details>

          <div className="mb-6 border-t pt-5" style={{ borderColor: 'var(--border)' }}>
            <span
              className="font-mono-tech mb-3 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-widest"
              style={{ color: 'var(--accent)' }}
            >
              <ShieldCheck size={13} /> Reglas de tranquilidad en casa
            </span>

            <div className="flex flex-col gap-3">
              {[
                {
                  id: 'push-to-talk',
                  checked: pushToTalkOnly,
                  onChange: setPushToTalkOnly,
                  title: 'Solo escucha al apretar el botón único',
                  desc: 'Micrófono en reposo todo el tiempo hasta que presionan el botón lateral.',
                },
                {
                  id: 'quiet-hours',
                  checked: quietHours,
                  onChange: setQuietHours,
                  title: 'Modo descanso nocturno (21:00–08:00)',
                  desc: 'Baja el brillo de los ojitos y desactiva respuestas de voz a la noche.',
                },
                {
                  id: 'safe-mode',
                  checked: safeMode,
                  onChange: setSafeMode,
                  title: 'Entorno seguro sin redes ni cámara',
                  desc: 'Respuestas pensadas para ciencia, escuela, idiomas e historias creativas.',
                },
              ].map((rule) => (
                <label
                  key={rule.id}
                  className="flex cursor-pointer items-start gap-3 border p-3.5"
                  style={{ background: 'var(--bg)', borderColor: 'var(--border)' }}
                >
                  <input
                    type="checkbox"
                    checked={rule.checked}
                    onChange={(e) => rule.onChange(e.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-[#1c8ce0]"
                  />
                  <span>
                    <strong className="block text-xs font-bold">{rule.title}</strong>
                    <span className="block text-xs leading-relaxed" style={{ color: 'var(--fg-muted)' }}>
                      {rule.desc}
                    </span>
                  </span>
                </label>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={savingProfile}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold disabled:cursor-wait disabled:opacity-70"
            style={{ background: 'var(--accent)', color: 'var(--accent-fg)' }}
          >
            {savingProfile ? <Loader2 size={15} className="animate-spin" /> : null}
            {savingProfile ? 'Guardando en tu Bipo...' : 'Guardar configuración en mi Bipo'}
          </button>

          {formMsg ? (
            <p className="m-0 mt-4 text-xs leading-relaxed" style={{ color: 'var(--accent)' }}>
              {formMsg}
            </p>
          ) : null}
        </form>
      </div>
    </section>
  );
}
