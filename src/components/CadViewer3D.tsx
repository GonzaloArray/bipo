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
    name: 'ESP32-S3 DevKitC-1 N16R8',
    spec: '16 MB Flash · 8 MB Octal PSRAM · Doble USB-C',
    dims: '62.8 × 25.4 mm (cuna hasta 69.6 × 28.6 mm)',
    qty: '1 u.',
    estArs: '~$18.000 – $26.000',
    checkTip: 'Confirmá en el título o ficha que diga N16R8 (8 MB PSRAM). Sin PSRAM no corre el audio IA.',
    mlQuery: 'esp32 s3 n16r8',
  },
  {
    id: 'ml-st7789',
    num: '02',
    name: 'Pantalla IPS 1.3" 240×240 ST7789',
    spec: 'SPI 7 pines (GND, VCC, SCL, SDA, RES, DC, BLK) · 3.3V',
    dims: 'PCB 27.8 × 39.2 mm · Visible 23.4 × 23.4 mm',
    qty: '1 u.',
    estArs: '~$12.000 – $19.000',
    checkTip: 'Elegí el módulo cuadrado de 1.3" 240×240 sin táctil (GMT130-V1.0, 7 pines).',
    mlQuery: 'display ips 1.3 240x240 st7789',
  },
  {
    id: 'ml-inmp441',
    num: '03',
    name: 'Micrófono Digital I2S INMP441',
    spec: 'MEMS 24-bit omnidireccional · 3.3V · Placa circular',
    dims: 'Ø 14.0 × 2.2 mm (agujero frontal Ø 2.4 mm)',
    qty: '1 u.',
    estArs: '~$6.500 – $10.000',
    checkTip: 'Ideal si viene con pines ya soldados (o soldarlos hacia atrás para que apoye plano).',
    mlQuery: 'microfono inmp441 i2s',
  },
  {
    id: 'ml-max98357',
    num: '04',
    name: 'Amplificador I2S MAX98357A 3W',
    spec: 'Clase D mono · 5V · Entrada digital I2S',
    dims: '19.4 × 17.8 mm (cuna hasta 21.6 × 21.6 mm)',
    qty: '1 u.',
    estArs: '~$7.500 – $11.000',
    checkTip: 'Cualquier módulo MAX98357A de 3W con bornera azul/verde entra en la cuna trasera.',
    mlQuery: 'amplificador max98357a i2s',
  },
  {
    id: 'ml-speaker',
    num: '05',
    name: 'Mini Parlante 4Ω 3W compacto',
    spec: '4 Ohms · 3W · Con caja acústica o cable Dupont/JST',
    dims: '35 × 25 × 8 mm (máx. 35.6 × 25.6 × 10 mm)',
    qty: '1 u.',
    estArs: '~$5.500 – $9.500',
    checkTip: 'Buscá formato rectangular chico (~30×20 o 35×25 mm) o redondo fino Ø28 mm.',
    mlQuery: 'mini parlante 4 ohm 3w arduino',
  },
  {
    id: 'ml-switch',
    num: '06',
    name: 'Pulsador táctil 6×6×5 mm (Tact Switch)',
    spec: 'Normalmente abierto · 2 o 4 pines · GPIO 0 → GND',
    dims: '6.0 × 6.0 × 5.0 mm (soporte interno integrado)',
    qty: '1 u. (vienen x10)',
    estArs: '~$1.500 – $3.500',
    checkTip: 'Altura 5 mm exacta para que calce detrás de la tecla celeste impresa.',
    mlQuery: 'pulsador tact switch 6x6x5',
  },
  {
    id: 'ml-dupont',
    num: '07',
    name: 'Cables Dupont Hembra-Hembra 10 cm',
    spec: 'Tira x20 o x40 · 10 cm ideales para que no sobre cable',
    dims: 'Conectores 2.54 mm (sin soldadura si tienen pines)',
    qty: '1 tira (usás ~16)',
    estArs: '~$3.000 – $5.000',
    checkTip: 'Mejor 10 cm que 20 cm para cerrar prolijo dentro de la carcasa de 38 mm.',
    mlQuery: 'cables dupont hembra hembra 10cm',
  },
  {
    id: 'ml-screws',
    num: '08',
    name: 'Tornillos M2.5 × 8 mm + Cable USB-C de datos',
    spec: '4 tornillos cabeza fresada/cilíndrica M2.5×8 + USB-C datos',
    dims: 'Postes piloto Ø 2.1 mm · Avellanado Ø 5.4 mm',
    qty: '4 tornillos + 1 cable',
    estArs: '~$4.500 – $9.000',
    checkTip: 'El cable USB-C tiene que ser DE DATOS (no solo carga) para flashear en Bipo Center.',
    mlQuery: 'tornillos m2.5 x 8mm',
  },
];

const PRINT_FILES = [
  {
    href: '/downloads/bipo_front_shell.stl',
    name: 'bipo_front_shell.stl',
    title: 'Carcasa frontal (tapa)',
    dims: '84 × 66 × 15 mm · 3.550 tris',
    orient: 'Cara frontal hacia abajo (Z=0) · 0 soportes',
    badge: 'STL',
  },
  {
    href: '/downloads/bipo_rear_shell.stl',
    name: 'bipo_rear_shell.stl',
    title: 'Chasis trasero + USB-C interno',
    dims: '84 × 66 × 25 mm · 5.930 tris',
    orient: 'Espalda plana hacia abajo (Z=0) · 0 soportes',
    badge: 'STL',
  },
  {
    href: '/downloads/bipo_single_button.stl',
    name: 'bipo_single_button.stl',
    title: 'Botón único lateral (GPIO 0)',
    dims: '11.2 × 19.2 × 6.8 mm · 496 tris',
    orient: 'Base ancha hacia abajo (Z=0) · 0 soportes',
    badge: 'STL',
  },
  {
    href: '/downloads/bipo_full_assembly.stl',
    name: 'bipo_full_assembly.stl',
    title: 'Ensamble completo cerrado',
    dims: '84 × 66 × 38 mm · Referencia 1:1',
    orient: 'Para inspección global en laminador',
    badge: 'STL',
  },
  {
    href: '/downloads/bipo_cad_assembly.glb',
    name: 'bipo_cad_assembly.glb',
    title: 'Maqueta 3D completa + PCBs',
    dims: 'Modelo 3D en color (Blender / visor)',
    orient: 'Carcasas + todos los componentes reales adentro',
    badge: 'GLB',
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
  iso: { pos: [1.35, 0.62, 1.72], label: 'Isométrica' },
  front: { pos: [0, 0.04, 1.85], label: 'Frente' },
  usb: { pos: [-1.75, 0.16, 0.25], label: 'USB-C (izq.)' },
  button: { pos: [1.75, 0.16, 0.25], label: 'Botón (der.)' },
  back: { pos: [-0.35, 0.22, -1.85], label: 'Atrás' },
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
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Modo de visualización CAD">
              {(
                [
                  { id: 'assembled', label: 'Armado 1:1', icon: Box },
                  { id: 'exploded', label: 'Despiece CAD', icon: Layers },
                  { id: 'xray', label: 'Rayos X', icon: Eye },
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
                Cargando maqueta CAD 1:1 (Blender STL/GLB)...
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
                84.0 × 66.0 × 38.0 mm · Pared 2.6 mm · Manifold 0 errores
              </span>
              <span
                className="font-mono-tech px-2.5 py-1 text-[10px] uppercase tracking-widest backdrop-blur-md"
                style={{ background: 'rgba(11,12,14,0.74)', color: '#6cc8ff' }}
              >
                Arrastrá para rotar · Rueda para zoom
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
                { label: 'Carcasa frontal', checked: showFront, set: setShowFront },
                { label: 'Chasis trasero', checked: showRear, set: setShowRear },
                { label: 'Botón único', checked: showButton, set: setShowButton },
                { label: 'Electrónica real', checked: showElectronics, set: setShowElectronics },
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
              Listos para impresora 3D
            </span>
            <h2 className="font-display m-0 mb-4 text-xl font-extrabold">Descargar STL / GLB (v2.0)</h2>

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

          <div className="border p-5 text-xs" style={{ borderColor: 'var(--border)', background: 'var(--bg-2)' }}>
            <span
              className="font-mono-tech mb-2 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest"
              style={{ color: 'var(--accent)' }}
            >
              <Wrench size={12} /> Parámetros de impresión (Bambu / Prusa / Cura)
            </span>
            <ul className="m-0 grid gap-1.5 pl-4 leading-relaxed" style={{ color: 'var(--fg-muted)' }}>
              <li>
                <strong style={{ color: 'var(--fg)' }}>Material:</strong> PLA+ mate (blanco hueso + botón celeste)
              </li>
              <li>
                <strong style={{ color: 'var(--fg)' }}>Boquilla / Capa:</strong> 0.4 mm · altura 0.20 mm · 3 paredes
              </li>
              <li>
                <strong style={{ color: 'var(--fg)' }}>Relleno:</strong> 15% Gyroid ·{' '}
                <strong style={{ color: 'var(--fg)' }}>Soportes: NO</strong>
              </li>
              <li>
                <strong style={{ color: 'var(--fg)' }}>Tolerancias:</strong> 0.25 mm en encastre y 0.30 mm en botón
              </li>
            </ul>
          </div>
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
              Lista de compras exacta · MercadoLibre Argentina ({checkedBom.length}/{ML_BOM_ITEMS.length})
            </span>
            <h2 className="font-display m-0 mb-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Todo lo que necesitás comprar para este archivo 3D
            </h2>
            <p className="m-0 text-sm leading-relaxed" style={{ color: 'var(--fg-muted)' }}>
              Cada medida de la carcasa de <strong>84 × 66 × 38 mm</strong> está diseñada 1:1 para
              estos 8 componentes. Tip para ahorrar envío: abrí los links y agregalos de un mismo
              vendedor de electrónica (ej. <em>HobbyTronica</em>, <em>Todomicro</em> o <em>Electrocomponentes</em>).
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
