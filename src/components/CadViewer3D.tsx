'use client';

import { Box, Download, ExternalLink, Eye, Layers, RotateCcw, Wrench } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { useApp } from '@/components/Providers';

type ViewMode = 'assembled' | 'exploded' | 'xray';
type CamPreset = 'iso' | 'front' | 'usb' | 'button' | 'back';

interface BomItem {
  id: string;
  num: string;
  name: string;
  spec: string;
  dims: string;
  qty: string;
  estArs: string;
  checkTip: string;
  mlQuery: string;
}

const ML_BOM_ITEMS: BomItem[] = [
  {
    id: 'ml-esp32',
    num: '01',
    name: 'El cerebro de Bipo',
    spec: 'Piensa tus respuestas y se conecta al Wi-Fi de casa',
    dims: 'Para buscar: ESP32-S3 N16R8',
    qty: '1 u.',
    estArs: '~$18.000 – $26.000',
    checkTip: 'Pedile a un grande que verifique que el título diga N16R8 para que Bipo tenga memoria de sobra para hablar.',
    mlQuery: 'esp32 s3 n16r8',
  },
  {
    id: 'ml-st7789',
    num: '02',
    name: 'La pantallita de sus ojitos',
    spec: 'Muestra sus ojos brillantes, sonrisas, guiños y sorpresas',
    dims: 'Para buscar: Pantalla 1.3" ST7789 (7 pines)',
    qty: '1 u.',
    estArs: '~$12.000 – $19.000',
    checkTip: 'Es la pantallita cuadrada chiquita de 1.3 pulgadas que encaja justo en la ventana de su carita.',
    mlQuery: 'display ips 1.3 240x240 st7789',
  },
  {
    id: 'ml-inmp441',
    num: '03',
    name: 'El oído de Bipo',
    spec: 'Escucha todo lo que le preguntás y le contás',
    dims: 'Para buscar: Micrófono INMP441',
    qty: '1 u.',
    estArs: '~$6.500 – $10.000',
    checkTip: 'Es una piecita redonda chiquitita que va pegada detrás del agujerito de adelante.',
    mlQuery: 'microfono inmp441 i2s',
  },
  {
    id: 'ml-max98357',
    num: '04',
    name: 'El potenciador de voz',
    spec: 'Hace que la voz de Bipo se escuche fuerte y clara',
    dims: 'Para buscar: Amplificador MAX98357A',
    qty: '1 u.',
    estArs: '~$7.500 – $11.000',
    checkTip: 'Conecta el cerebro con el parlantito para que te cuente historias sin ruido.',
    mlQuery: 'amplificador max98357a i2s',
  },
  {
    id: 'ml-speaker',
    num: '05',
    name: 'La boquita parlante',
    spec: 'Por donde sale su voz, sus risas y los sonidos de juegos',
    dims: 'Para buscar: Mini parlante 4 ohm 3W chico',
    qty: '1 u.',
    estArs: '~$5.500 – $9.500',
    checkTip: 'Tiene que ser bien chiquito (cerca de 3,5 × 2,5 cm) para entrar cómodo detrás de los puntitos.',
    mlQuery: 'mini parlante 4 ohm 3w arduino',
  },
  {
    id: 'ml-switch',
    num: '06',
    name: 'El botoncito de adentro',
    spec: 'Hace el clic suave cuando apretás el botón mágico del costado',
    dims: 'Para buscar: Pulsador 6×6×5 mm',
    qty: '1 u. (vienen x10)',
    estArs: '~$1.500 – $3.500',
    checkTip: 'Va escondido justo detrás de la tecla celeste para que Bipo sepa cuándo le querés hablar.',
    mlQuery: 'pulsador tact switch 6x6x5',
  },
  {
    id: 'ml-dupont',
    num: '07',
    name: 'Cables de colores para unir todo',
    spec: 'Se enchufan fácil con la mano, como ladrillitos',
    dims: 'Para buscar: Cables Dupont hembra-hembra 10 cm',
    qty: '1 tira',
    estArs: '~$3.000 – $5.000',
    checkTip: 'Los cortitos de 10 cm son ideales porque quedan súper prolijos adentro de la casita.',
    mlQuery: 'cables dupont hembra hembra 10cm',
  },
  {
    id: 'ml-screws',
    num: '08',
    name: '4 tornillitos + su cable del costado',
    spec: 'Cierran la casita y conectan a Bipo a la compu o cargador',
    dims: 'Para buscar: Tornillos M2.5 × 8 mm + cable USB-C',
    qty: '4 tornillos + 1 cable',
    estArs: '~$4.500 – $9.000',
    checkTip: 'Usá un cable USB-C común de celular que también pase datos (no solo carga).',
    mlQuery: 'tornillos m2.5 x 8mm',
  },
];

const PRINT_FILES = [
  {
    href: '/downloads/bipo_front_shell.stl',
    name: 'bipo_front_shell.stl',
    title: 'La carita de Bipo',
    dims: '8,4 × 6,6 cm · Ventana de ojitos y puntitos de voz',
    orient: 'Lista para imprimir sin soportes',
    badge: 'PARTE 1',
  },
  {
    href: '/downloads/bipo_rear_shell.stl',
    name: 'bipo_rear_shell.stl',
    title: 'La espalda + agujerito del cable',
    dims: '8,4 × 6,6 cm · Donde descansan todas las piecitas',
    orient: 'Lista para imprimir sin soportes',
    badge: 'PARTE 2',
  },
  {
    href: '/downloads/bipo_single_button.stl',
    name: 'bipo_single_button.stl',
    title: 'El botón mágico del costado',
    dims: 'Tecla suave segura para manos chicas',
    orient: 'Lista para imprimir sin soportes',
    badge: 'PARTE 3',
  },
  {
    href: '/downloads/bipo_full_assembly.stl',
    name: 'bipo_full_assembly.stl',
    title: 'Casita entera armada',
    dims: '8,4 × 6,6 × 3,8 cm · Para ver cómo queda cerrada',
    orient: 'Archivo de referencia completa',
    badge: 'ENTERO',
  },
  {
    href: '/downloads/bipo_cad_assembly.glb',
    name: 'bipo_cad_assembly.glb',
    title: 'Bipo completo en 3D con colores',
    dims: 'Incluye su casita y todas las piecitas de adentro',
    orient: 'Para abrirlo en cualquier visor 3D',
    badge: '3D COLOR',
  },
];

// Offsets in Blender millimeter local space under Bipo_CAD_Root (scale 0.01):
// +Z = front (toward viewer), -Z = rear, +X = right (button), -X = left (USB-C)
const EXPLODE_OFFSETS: Record<string, THREE.Vector3> = {
  Front_Shell_Printable: new THREE.Vector3(0, 0, 38),
  Rear_Shell_Printable: new THREE.Vector3(0, 0, -34),
  Single_Button_Printable: new THREE.Vector3(24, 0, -14),
  Comp_ST7789_Display: new THREE.Vector3(0, 4, 20),
  Comp_INMP441_Mic: new THREE.Vector3(-10, -5, 16),
  Comp_Speaker_4Ohm3W: new THREE.Vector3(0, -6, 9),
  Comp_ESP32_S3_N16R8: new THREE.Vector3(-5, 6, -12),
  Comp_MAX98357A_Amp: new THREE.Vector3(10, -5, -14),
  Comp_TactSwitch_6x6: new THREE.Vector3(11, 0, -10),
  Comp_Screws_M25: new THREE.Vector3(0, 0, -56),
};

const CAM_PRESETS: Record<CamPreset, { pos: [number, number, number]; label: string }> = {
  iso: { pos: [1.35, 0.62, 1.72], label: 'Vista 3D' },
  front: { pos: [0, 0.04, 1.85], label: 'Carita' },
  usb: { pos: [-1.75, 0.16, 0.25], label: 'Cable (izq.)' },
  button: { pos: [1.75, 0.16, 0.25], label: 'Botón (der.)' },
  back: { pos: [-0.35, 0.22, -1.85], label: 'Espalda' },
};

const ML_CHECK_KEY = 'bipo_ml_bom_checked_v2';

export function CadViewer3D() {
  const { theme } = useApp();
  const mountRef = useRef<HTMLDivElement>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('exploded');
  const [showFront, setShowFront] = useState(true);
  const [showRear, setShowRear] = useState(true);
  const [showButton, setShowButton] = useState(true);
  const [showElectronics, setShowElectronics] = useState(true);
  const [loading, setLoading] = useState(true);
  const [loadErr, setLoadErr] = useState<string | null>(null);
  const [checkedBom, setCheckedBom] = useState<string[]>([]);

  const stateRef = useRef({
    viewMode: 'exploded' as ViewMode,
    showFront: true,
    showRear: true,
    showButton: true,
    showElectronics: true,
    cameraTargetPos: null as THREE.Vector3 | null,
  });

  stateRef.current.viewMode = viewMode;
  stateRef.current.showFront = showFront;
  stateRef.current.showRear = showRear;
  stateRef.current.showButton = showButton;
  stateRef.current.showElectronics = showElectronics;

  useEffect(() => {
    try {
      const raw = localStorage.getItem(ML_CHECK_KEY);
      if (raw) setCheckedBom(JSON.parse(raw) as string[]);
    } catch {}
  }, []);

  const toggleBom = (id: string) => {
    setCheckedBom((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem(ML_CHECK_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const w = container.clientWidth || 720;
    const h = container.clientHeight || 480;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, w / h, 0.05, 50);
    camera.position.set(1.35, 0.62, 1.72);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    const key = new THREE.DirectionalLight(0xffffff, 1.35);
    key.position.set(-2.5, 3.2, -2.5);
    scene.add(key);

    const fill = new THREE.DirectionalLight(0x88cfff, 0.65);
    fill.position.set(2.5, 1.5, 2.2);
    scene.add(fill);

    scene.add(new THREE.AmbientLight(0xffffff, 0.45));

    // Subtle millimeter reference grid floor below the enclosure
    const grid = new THREE.GridHelper(2.4, 24, 0x3b82f6, 0x52525b);
    grid.position.y = -0.35;
    (grid.material as THREE.Material).transparent = true;
    (grid.material as THREE.Material).opacity = 0.24;
    scene.add(grid);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minDistance = 0.65;
    controls.maxDistance = 4.0;
    controls.target.set(0, 0, 0);

    const namedParts = new Map<string, { obj: THREE.Object3D; basePos: THREE.Vector3 }>();
    const shellMaterials: THREE.MeshStandardMaterial[] = [];

    const loader = new GLTFLoader();
    loader.load(
      '/downloads/bipo_cad_assembly.glb',
      (gltf) => {
        const root = gltf.scene;
        scene.add(root);

        root.traverse((child) => {
          if (
            child.name.startsWith('Front_Shell') ||
            child.name.startsWith('Rear_Shell') ||
            child.name.startsWith('Single_Button') ||
            child.name.startsWith('Comp_')
          ) {
            namedParts.set(child.name, { obj: child, basePos: child.position.clone() });
          }

          if ((child as THREE.Mesh).isMesh) {
            const mesh = child as THREE.Mesh;
            const parentName = mesh.name || mesh.parent?.name || '';
            if (parentName.startsWith('Front_Shell') || parentName.startsWith('Rear_Shell')) {
              const mat = (mesh.material as THREE.MeshStandardMaterial).clone();
              mat.side = THREE.DoubleSide;
              mesh.material = mat;
              shellMaterials.push(mat);
            }
          }
        });

        setLoading(false);
      },
      undefined,
      () => {
        setLoadErr('No pudimos cargar el archivo CAD 3D. Probá recargar la página.');
        setLoading(false);
      },
    );

    const onResize = () => {
      const nw = container.clientWidth || 720;
      const nh = container.clientHeight || 480;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', onResize);

    let rafId = 0;
    let explodeT = 1;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const st = stateRef.current;

      const targetExplode = st.viewMode === 'exploded' ? 1 : 0;
      explodeT += (targetExplode - explodeT) * 0.1;

      const isXray = st.viewMode === 'xray';
      for (const m of shellMaterials) {
        const targetOp = isXray ? 0.26 : 1.0;
        if (Math.abs(m.opacity - targetOp) > 0.01) {
          m.transparent = isXray;
          m.depthWrite = !isXray;
          m.opacity += (targetOp - m.opacity) * 0.14;
          m.needsUpdate = true;
        }
      }

      namedParts.forEach(({ obj, basePos }, name) => {
        if (name.startsWith('Front_Shell')) obj.visible = st.showFront;
        else if (name.startsWith('Rear_Shell')) obj.visible = st.showRear;
        else if (name.startsWith('Single_Button')) obj.visible = st.showButton;
        else if (name.startsWith('Comp_')) obj.visible = st.showElectronics;

        const offset = EXPLODE_OFFSETS[name];
        if (offset) {
          obj.position.set(
            basePos.x + offset.x * explodeT,
            basePos.y + offset.y * explodeT,
            basePos.z + offset.z * explodeT,
          );
        }
      });

      if (st.cameraTargetPos) {
        camera.position.lerp(st.cameraTargetPos, 0.1);
        if (camera.position.distanceTo(st.cameraTargetPos) < 0.015) {
          st.cameraTargetPos = null;
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      controls.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
  }, []);

  const setCamPreset = (preset: CamPreset) => {
    const [x, y, z] = CAM_PRESETS[preset].pos;
    stateRef.current.cameraTargetPos = new THREE.Vector3(x, y, z);
  };

  return (
    <div className="bipo-container py-10 md:py-14">
      {/* 1. INTERACTIVE 1:1 BLENDER CAD / STL INSPECTOR */}
      <div className="mb-14 grid items-start gap-8 lg:grid-cols-[1.35fr_0.65fr]">
        <div
          className="overflow-hidden border"
          style={{ borderColor: 'var(--border)', background: 'var(--bg-2)' }}
        >
          {/* Top CAD Toolbar */}
          <div
            className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3"
            style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}
          >
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Cómo ver a Bipo en 3D">
              {(
                [
                  { id: 'assembled', label: 'Todo armado', icon: Box },
                  { id: 'exploded', label: 'Abrir en pedacitos', icon: Layers },
                  { id: 'xray', label: 'Ver transparente', icon: Eye },
                ] as const
              ).map((m) => {
                const Icon = m.icon;
                const active = viewMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setViewMode(m.id)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors"
                    style={{
                      background: active ? 'var(--fg)' : 'transparent',
                      color: active ? 'var(--bg)' : 'var(--fg-muted)',
                      borderColor: active ? 'var(--fg)' : 'var(--border-strong)',
                    }}
                  >
                    <Icon size={13} />
                    {m.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(Object.keys(CAM_PRESETS) as CamPreset[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setCamPreset(key)}
                  className="font-mono-tech cursor-pointer rounded-full border px-2.5 py-1 text-[11px] transition-colors"
                  style={{
                    borderColor: 'var(--border-strong)',
                    background: 'transparent',
                    color: 'var(--fg-muted)',
                  }}
                >
                  {CAM_PRESETS[key].label}
                </button>
              ))}
            </div>
          </div>

          {/* 3D WebGL Canvas */}
          <div
            className="relative h-[430px] w-full sm:h-[500px]"
            style={{
              background:
                theme === 'dark'
                  ? 'radial-gradient(circle at 50% 42%, #1c222e 0%, #0e1015 74%)'
                  : 'radial-gradient(circle at 50% 42%, #f7f4ec 0%, #e5dfd3 74%)',
            }}
          >
            <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />
            {loading ? (
              <div className="font-mono-tech pointer-events-none absolute inset-0 flex items-center justify-center text-xs">
                Cargando a Bipo en 3D...
              </div>
            ) : null}
            {loadErr ? (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-6 text-center text-sm text-red-500">
                {loadErr}
              </div>
            ) : null}
            <div className="pointer-events-none absolute right-4 bottom-3 left-4 flex flex-wrap items-center justify-between gap-2">
              <span
                className="font-mono-tech px-2.5 py-1 text-[10px] uppercase tracking-widest backdrop-blur-md"
                style={{ background: 'rgba(11,12,14,0.74)', color: '#f5f3ee' }}
              >
                Tamaño real: 8,4 × 6,6 cm · Listo para impresora 3D
              </span>
              <span
                className="font-mono-tech px-2.5 py-1 text-[10px] uppercase tracking-widest backdrop-blur-md"
                style={{ background: 'rgba(11,12,14,0.74)', color: '#6cc8ff' }}
              >
                Movelo para girarlo · Acercá con la rueda
              </span>
            </div>
          </div>

          {/* Layer Visibility Footer */}
          <div
            className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3 text-xs"
            style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}
          >
            <div className="flex flex-wrap items-center gap-4">
              {[
                { label: 'La carita', checked: showFront, set: setShowFront },
                { label: 'La espalda', checked: showRear, set: setShowRear },
                { label: 'Botón mágico', checked: showButton, set: setShowButton },
                { label: 'Piecitas de adentro', checked: showElectronics, set: setShowElectronics },
              ].map((l) => (
                <label key={l.label} className="inline-flex cursor-pointer items-center gap-1.5 font-medium">
                  <input
                    type="checkbox"
                    checked={l.checked}
                    onChange={(e) => l.set(e.target.checked)}
                    className="h-3.5 w-3.5 accent-[#1c8ce0]"
                  />
                  {l.label}
                </label>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                setShowFront(true);
                setShowRear(true);
                setShowButton(true);
                setShowElectronics(true);
                setCamPreset('iso');
              }}
              className="inline-flex cursor-pointer items-center gap-1 border-0 bg-transparent p-0 text-xs font-semibold"
              style={{ color: 'var(--accent)' }}
            >
              <RotateCcw size={12} /> Resetear vista
            </button>
          </div>
        </div>

        {/* Right: Slicer-ready STL Downloads & Print Settings */}
        <div className="flex flex-col gap-5">
          <div className="border p-5" style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}>
            <span className="font-mono-tech mb-1 block text-[11px] uppercase tracking-widest" style={{ color: 'var(--accent)' }}>
              Para hacer en impresora 3D
            </span>
            <h2 className="font-display m-0 mb-4 text-xl font-extrabold">Descargá la casita de Bipo</h2>

            <div className="flex flex-col gap-2.5">
              {PRINT_FILES.map((f) => (
                <a
                  key={f.href}
                  href={f.href}
                  download={f.name}
                  className="flex items-center justify-between gap-3 border p-3 no-underline transition-colors hover:opacity-85"
                  style={{ borderColor: 'var(--border)', background: 'var(--bg)' }}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className="font-mono-tech px-1.5 py-0.5 text-[10px] font-bold"
                        style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
                      >
                        {f.badge}
                      </span>
                      <strong className="text-xs font-bold" style={{ color: 'var(--fg)' }}>
                        {f.title}
                      </strong>
                    </div>
                    <span className="font-mono-tech mt-1 block text-[10px]" style={{ color: 'var(--fg-muted)' }}>
                      {f.dims}
                    </span>
                    <span className="block text-[11px]" style={{ color: 'var(--fg-muted)' }}>
                      {f.orient}
                    </span>
                  </div>
                  <Download size={15} className="shrink-0" style={{ color: 'var(--accent)' }} />
                </a>
              ))}
            </div>
          </div>

          <details className="border p-5 text-xs" style={{ borderColor: 'var(--border)', background: 'var(--bg-2)' }}>
            <summary
              className="font-mono-tech flex cursor-pointer list-none items-center justify-between gap-1.5 text-[11px] font-bold uppercase tracking-widest"
              style={{ color: 'var(--accent)' }}
            >
              <span className="inline-flex items-center gap-1.5">
                <Wrench size={12} /> Datos para la impresora 3D (para grandes)
              </span>
              <span>+</span>
            </summary>
            <ul className="m-0 mt-3 grid gap-1.5 pl-4 leading-relaxed" style={{ color: 'var(--fg-muted)' }}>
              <li>
                <strong style={{ color: 'var(--fg)' }}>Material:</strong> PLA+ mate (blanco nube + botón celeste)
              </li>
              <li>
                <strong style={{ color: 'var(--fg)' }}>Boquilla / Capa:</strong> 0.4 mm · altura 0.20 mm · 3 paredes
              </li>
              <li>
                <strong style={{ color: 'var(--fg)' }}>Relleno:</strong> 15% Gyroid ·{' '}
                <strong style={{ color: 'var(--fg)' }}>Soportes: NO</strong>
              </li>
              <li>
                <strong style={{ color: 'var(--fg)' }}>Tamaño real:</strong> 84 × 66 × 38 mm (apoyan planas sin girar)
              </li>
            </ul>
          </details>
        </div>
      </div>

      {/* 2. VERIFIED MERCADOLIBRE ARGENTINA SHOPPING CHECKLIST */}
      <section
        id="mercadolibre"
        className="border p-6 sm:p-8"
        style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}
      >
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b pb-5" style={{ borderColor: 'var(--border)' }}>
          <div className="max-w-2xl">
            <span className="font-mono-tech mb-1.5 block text-xs uppercase tracking-widest" style={{ color: 'var(--accent)' }}>
              Lista de compras en familia · MercadoLibre ({checkedBom.length}/{ML_BOM_ITEMS.length})
            </span>
            <h2 className="font-display m-0 mb-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Las 8 piecitas para armar a Bipo en casa
            </h2>
            <p className="m-0 text-sm leading-relaxed" style={{ color: 'var(--fg-muted)' }}>
              Cada huequito de la casita está hecho a medida para estas piecitas. Consejo para mamá o
              papá: si compran varias en el mismo negocio de MercadoLibre, suelen tener envío gratis.
            </p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {ML_BOM_ITEMS.map((item) => {
            const done = checkedBom.includes(item.id);
            const mlUrl = `https://listado.mercadolibre.com.ar/${encodeURIComponent(item.mlQuery).replace(/%20/g, '-')}`;
            return (
              <article
                key={item.id}
                className="flex flex-col justify-between gap-3 border p-4 transition-opacity"
                style={{
                  borderColor: done ? 'var(--accent)' : 'var(--border)',
                  background: 'var(--bg)',
                  opacity: done ? 0.72 : 1,
                }}
              >
                <div>
                  <div className="mb-2 flex items-start justify-between gap-2">
                    <label className="inline-flex cursor-pointer items-center gap-2">
                      <input
                        type="checkbox"
                        checked={done}
                        onChange={() => toggleBom(item.id)}
                        className="h-4 w-4 accent-[#1c8ce0]"
                      />
                      <span className="font-mono-tech text-xs font-bold" style={{ color: 'var(--accent)' }}>
                        {item.num}
                      </span>
                      <strong className="font-display text-sm font-extrabold">{item.name}</strong>
                    </label>
                    <span className="font-mono-tech shrink-0 text-[11px] font-semibold" style={{ color: 'var(--fg-muted)' }}>
                      {item.qty}
                    </span>
                  </div>

                  <p className="font-mono-tech m-0 mb-1 text-[11px]" style={{ color: 'var(--fg-muted)' }}>
                    {item.spec} · {item.dims}
                  </p>
                  <p className="m-0 text-xs leading-relaxed" style={{ color: 'var(--fg-muted)' }}>
                    {item.checkTip}
                  </p>
                </div>

                <div
                  className="flex items-center justify-between gap-2 border-t pt-3"
                  style={{ borderColor: 'var(--border)' }}
                >
                  <span className="font-mono-tech text-xs font-bold">{item.estArs}</span>
                  <a
                    href={mlUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold no-underline transition-colors"
                    style={{
                      borderColor: 'var(--border-strong)',
                      background: 'var(--surface)',
                      color: 'var(--fg)',
                    }}
                  >
                    Buscar en MercadoLibre <ExternalLink size={12} />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
