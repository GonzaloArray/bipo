'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { BUTTON_COLORS, SHELL_COLORS } from '@/lib/catalog';
import { useApp } from './Providers';

export type BipoPartId = 'ojos' | 'cerebro' | 'oreja' | 'audio' | 'boton' | 'carcasa';

export interface Bipo3DProps {
  shell: string;
  buttonColor: string;
  mood: string;
  screenMode: string;
  exploded: boolean;
  focusPart?: BipoPartId | null;
  compact?: boolean;
  onToggleExplode?: (hitPart: BipoPartId | null) => void;
}

const PART_VIEW_ANGLES: Record<BipoPartId, { rotY: number; rotX: number }> = {
  ojos: { rotY: 0.35, rotX: 0.08 },
  cerebro: { rotY: 0.88, rotX: 0.18 },
  oreja: { rotY: 1.05, rotX: 0.12 },
  audio: { rotY: -0.82, rotX: 0.16 },
  boton: { rotY: -0.95, rotX: 0.1 },
  carcasa: { rotY: 0.62, rotX: 0.2 },
};

function createRoundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  const rad = Math.min(r, w / 2, h / 2);
  s.moveTo(x + rad, y);
  s.lineTo(x + w - rad, y);
  s.quadraticCurveTo(x + w, y, x + w, y + rad);
  s.lineTo(x + w, y + h - rad);
  s.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  s.lineTo(x + rad, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - rad);
  s.lineTo(x, y + rad);
  s.quadraticCurveTo(x, y, x + rad, y);
  return s;
}

function drawRounded(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function tagGroup(group: THREE.Object3D, partId: BipoPartId) {
  group.traverse((obj) => {
    obj.userData.partId = partId;
  });
}

export function Bipo3DStage(props: Bipo3DProps) {
  const { theme } = useApp();
  const mountRef = useRef<HTMLDivElement>(null);
  const propsRef = useRef(props);
  const themeRef = useRef(theme);
  propsRef.current = props;
  themeRef.current = theme;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.14;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 40);
    camera.position.set(0, 0.1, 7.0);

    const keyLight = new THREE.DirectionalLight(0xfffaf2, 1.55);
    keyLight.position.set(4.5, 6.2, 6.5);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xcfe8ff, 0.72);
    fillLight.position.set(-5.5, 2.2, 4.0);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0x6cc8ff, 0.95);
    rimLight.position.set(0.5, 3.8, -6.0);
    scene.add(rimLight);

    scene.add(new THREE.AmbientLight(0xffffff, 0.45));

    // Dynamic 60fps OLED screen texture
    const scrCanvas = document.createElement('canvas');
    scrCanvas.width = 512;
    scrCanvas.height = 384;
    const sctx = scrCanvas.getContext('2d')!;
    const screenTex = new THREE.CanvasTexture(scrCanvas);
    screenTex.colorSpace = THREE.SRGBColorSpace;
    screenTex.anisotropy = 4;

    // Grounded tabletop contact shadow (tight dark contact + soft ambient falloff, no levitation gap)
    const shadCanvas = document.createElement('canvas');
    shadCanvas.width = 256;
    shadCanvas.height = 256;
    const shCtx = shadCanvas.getContext('2d')!;
    const shGrad = shCtx.createRadialGradient(128, 128, 18, 128, 128, 120);
    shGrad.addColorStop(0, 'rgba(0,0,0,0.58)');
    shGrad.addColorStop(0.42, 'rgba(0,0,0,0.28)');
    shGrad.addColorStop(0.75, 'rgba(0,0,0,0.08)');
    shGrad.addColorStop(1, 'rgba(0,0,0,0)');
    shCtx.fillStyle = shGrad;
    shCtx.fillRect(0, 0, 256, 256);
    const shadowTex = new THREE.CanvasTexture(shadCanvas);

    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(4.4, 2.3),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.72 }),
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.set(0, -1.27, 0);
    scene.add(shadowPlane);

    // PBR Materials
    const shellMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#EDE9E0'),
      roughness: 0.4,
      metalness: 0.04,
      clearcoat: 0.14,
      clearcoatRoughness: 0.36,
    });

    const aluMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#D4D8DF'),
      roughness: 0.28,
      metalness: 0.78,
    });

    const darkMetalMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#191D24'),
      roughness: 0.35,
      metalness: 0.65,
    });

    const btnMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#5EBDF7'),
      roughness: 0.3,
      metalness: 0.12,
      clearcoat: 0.45,
      clearcoatRoughness: 0.18,
    });

    const glassFrameMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#07090D'),
      roughness: 0.07,
      metalness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
    });

    const screenMat = new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false });

    const pcbMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#13243A'),
      roughness: 0.45,
      metalness: 0.18,
    });

    const goldMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#E3B857'),
      roughness: 0.25,
      metalness: 0.9,
    });

    const copperMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#C97A4A'),
      roughness: 0.3,
      metalness: 0.85,
    });

    const cyanAccentMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#6CC8FF'),
      emissive: new THREE.Color('#1C8CE0'),
      emissiveIntensity: 0.5,
      roughness: 0.25,
      metalness: 0.3,
    });

    const root = new THREE.Group();
    scene.add(root);

    // 1. FRONT SHELL + GLOSSY VISOR
    const frontGroup = new THREE.Group();
    root.add(frontGroup);

    const frontGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(2.68, 2.26, 0.56), {
      depth: 0.44,
      bevelEnabled: true,
      bevelThickness: 0.16,
      bevelSize: 0.15,
      bevelSegments: 10,
      curveSegments: 24,
    });
    frontGeo.center();
    const frontShellMesh = new THREE.Mesh(frontGeo, shellMat);
    frontShellMesh.position.z = 0.22;
    frontGroup.add(frontShellMesh);

    const visorGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(2.22, 1.62, 0.34), {
      depth: 0.08,
      bevelEnabled: true,
      bevelThickness: 0.045,
      bevelSize: 0.04,
      bevelSegments: 8,
      curveSegments: 20,
    });
    visorGeo.center();
    const visorMesh = new THREE.Mesh(visorGeo, glassFrameMat);
    visorMesh.position.set(0, 0.12, 0.54);
    frontGroup.add(visorMesh);

    const ringGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(2.3, 1.7, 0.37), {
      depth: 0.05,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 4,
      curveSegments: 20,
    });
    ringGeo.center();
    const ringMesh = new THREE.Mesh(ringGeo, aluMat);
    ringMesh.position.set(0, 0.12, 0.5);
    frontGroup.add(ringMesh);

    const oledPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.04, 1.46), screenMat);
    oledPlane.position.set(0, 0.12, 0.652);
    frontGroup.add(oledPlane);

    const dotGeo = new THREE.CylinderGeometry(0.017, 0.017, 0.025, 10);
    dotGeo.rotateX(Math.PI / 2);
    for (let r = 0; r < 2; r++) {
      for (let c = -5; c <= 5; c++) {
        const dot = new THREE.Mesh(dotGeo, darkMetalMat);
        dot.position.set(c * 0.072, -0.84 - r * 0.068, 0.602);
        frontGroup.add(dot);
      }
    }
    tagGroup(frontGroup, 'carcasa');
    visorMesh.userData.partId = 'ojos';
    oledPlane.userData.partId = 'ojos';

    // 2. RECESSED LEFT USB-C EAR-HOLE ("oreja por dentro tipo agujero" — flush & protected inside left flank)
    const earGroup = new THREE.Group();
    root.add(earGroup);

    // Subtle flush anodized trim bezel seated into the left wall of the shell
    const earTrimGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(0.14, 0.72, 0.065), {
      depth: 0.34,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.025,
      bevelSegments: 6,
      curveSegments: 14,
    });
    earTrimGeo.center();
    const earTrimMesh = new THREE.Mesh(earTrimGeo, aluMat);
    earTrimMesh.position.set(-1.455, 0.06, 0.06);
    earGroup.add(earTrimMesh);

    // Deep dark recessed ear-hole pocket carved into the left side
    const earPocket = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.12, 0.42, 8, 16),
      new THREE.MeshStandardMaterial({ color: '#050608', roughness: 0.85, metalness: 0.1 }),
    );
    earPocket.position.set(-1.495, 0.06, 0.06);
    earPocket.scale.set(0.32, 1, 0.95);
    earGroup.add(earPocket);

    // Metallic USB-C connector nestled safely INSIDE the recessed ear-hole
    const usbCollar = new THREE.Mesh(new THREE.CapsuleGeometry(0.062, 0.24, 6, 12), aluMat);
    usbCollar.position.set(-1.505, 0.06, 0.06);
    usbCollar.scale.set(0.28, 1, 0.68);
    earGroup.add(usbCollar);

    const usbHole = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.21, 6, 12), darkMetalMat);
    usbHole.position.set(-1.512, 0.06, 0.06);
    usbHole.scale.set(0.26, 1, 0.56);
    earGroup.add(usbHole);

    const usbTongue = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.18, 0.024), cyanAccentMat);
    usbTongue.position.set(-1.518, 0.06, 0.06);
    earGroup.add(usbTongue);
    tagGroup(earGroup, 'oreja');

    // 3. RIGHT SINGLE TACTILE BUTTON
    const btnGroup = new THREE.Group();
    root.add(btnGroup);

    const btnCollar = new THREE.Mesh(new THREE.CapsuleGeometry(0.105, 0.38, 6, 12), darkMetalMat);
    btnCollar.position.set(1.5, 0.06, 0.08);
    btnCollar.scale.set(0.55, 1, 0.72);
    btnGroup.add(btnCollar);

    const btnCap = new THREE.Mesh(new THREE.CapsuleGeometry(0.092, 0.36, 8, 16), btnMat);
    btnCap.position.set(1.59, 0.06, 0.08);
    btnCap.scale.set(0.88, 1, 0.68);
    btnGroup.add(btnCap);

    const microSwitch = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.28, 0.24), darkMetalMat);
    microSwitch.position.set(1.34, 0.06, 0.08);
    btnGroup.add(microSwitch);
    tagGroup(btnGroup, 'boton');

    // 4. IPS DISPLAY MODULE
    const displayGroup = new THREE.Group();
    root.add(displayGroup);

    const dispFrame = new THREE.Mesh(new THREE.BoxGeometry(1.88, 1.56, 0.09), darkMetalMat);
    dispFrame.position.set(0, 0.1, 0.14);
    displayGroup.add(dispFrame);

    const dispGlass = new THREE.Mesh(
      new THREE.BoxGeometry(1.74, 1.42, 0.025),
      new THREE.MeshPhysicalMaterial({ color: 0x0b1220, roughness: 0.12, metalness: 0.1, clearcoat: 0.9 }),
    );
    dispGlass.position.set(0, 0.1, 0.19);
    displayGroup.add(dispGlass);

    const flexRibbon = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.36, 0.015), copperMat);
    flexRibbon.position.set(0, -0.78, 0.12);
    displayGroup.add(flexRibbon);
    tagGroup(displayGroup, 'ojos');

    // 5. SMART AI BRAIN PCB
    const boardGroup = new THREE.Group();
    root.add(boardGroup);

    const pcbMesh = new THREE.Mesh(new THREE.BoxGeometry(2.12, 1.58, 0.075), pcbMat);
    boardGroup.add(pcbMesh);

    const rfShield = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.88, 0.13), aluMat);
    rfShield.position.set(0.28, 0.08, 0.09);
    boardGroup.add(rfShield);

    const chipMesh = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.09), darkMetalMat);
    chipMesh.position.set(-0.52, -0.18, 0.07);
    boardGroup.add(chipMesh);

    const pcbUsb = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.15), aluMat);
    pcbUsb.position.set(-1.02, 0.06, 0.07);
    boardGroup.add(pcbUsb);

    const pinGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.16, 8);
    pinGeo.rotateX(Math.PI / 2);
    for (let i = -7; i <= 7; i++) {
      const topPin = new THREE.Mesh(pinGeo, goldMat);
      topPin.position.set(i * 0.12, 0.67, 0.07);
      boardGroup.add(topPin);
      const botPin = new THREE.Mesh(pinGeo, goldMat);
      botPin.position.set(i * 0.12, -0.67, 0.07);
      boardGroup.add(botPin);
    }

    const statusLed = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 12), cyanAccentMat);
    statusLed.position.set(-0.62, 0.36, 0.08);
    boardGroup.add(statusLed);
    tagGroup(boardGroup, 'cerebro');

    // 6. AUDIO CORE (Speaker + Mic)
    const audioGroup = new THREE.Group();
    root.add(audioGroup);

    const speakerBox = new THREE.Mesh(new THREE.BoxGeometry(1.56, 1.02, 0.28), darkMetalMat);
    speakerBox.position.set(0, -0.14, -0.18);
    audioGroup.add(speakerBox);

    const speakerRim = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.045, 12, 28), aluMat);
    speakerRim.position.set(-0.26, -0.14, -0.02);
    audioGroup.add(speakerRim);

    const speakerCone = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.18, 0.09, 24), darkMetalMat);
    speakerCone.rotation.x = Math.PI / 2;
    speakerCone.position.set(-0.26, -0.14, -0.04);
    audioGroup.add(speakerCone);

    const speakerMagnet = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.14, 24), copperMat);
    speakerMagnet.rotation.x = Math.PI / 2;
    speakerMagnet.position.set(-0.26, -0.14, -0.34);
    audioGroup.add(speakerMagnet);

    const micPcb = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.06, 20), pcbMat);
    micPcb.rotation.x = Math.PI / 2;
    micPcb.position.set(0.46, 0.12, -0.04);
    audioGroup.add(micPcb);

    const micGold = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 16), goldMat);
    micGold.rotation.x = Math.PI / 2;
    micGold.position.set(0.46, 0.12, -0.02);
    audioGroup.add(micGold);
    tagGroup(audioGroup, 'audio');

    // 7. REAR CERAMIC BACKPLATE
    const rearGroup = new THREE.Group();
    root.add(rearGroup);

    const rearGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(2.64, 2.22, 0.54), {
      depth: 0.34,
      bevelEnabled: true,
      bevelThickness: 0.15,
      bevelSize: 0.14,
      bevelSegments: 10,
      curveSegments: 24,
    });
    rearGeo.center();
    const rearShellMesh = new THREE.Mesh(rearGeo, shellMat);
    rearShellMesh.position.z = -0.26;
    rearGroup.add(rearShellMesh);
    tagGroup(rearGroup, 'carcasa');

    // Raycaster for real 3D component clicking!
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();

    const interact = {
      pointerX: 0,
      pointerY: 0,
      dragging: false,
      lastX: 0,
      lastY: 0,
      dragRotY: 0,
      dragRotX: 0,
      dragDistance: 0,
      explodeVal: 0,
      btnPress: 0,
      squashVel: 0,
    };

    const pickPartAt = (clientX: number, clientY: number): BipoPartId | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObjects(root.children, true);
      for (const hit of hits) {
        const partId = hit.object.userData.partId as BipoPartId | undefined;
        if (partId) return partId;
      }
      return null;
    };

    const onWindowMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      interact.pointerX = Math.max(-1, Math.min(1, (e.clientX - (rect.left + rect.width / 2)) / 360));
      interact.pointerY = Math.max(-1, Math.min(1, (e.clientY - (rect.top + rect.height / 2)) / 300));
      if (interact.dragging) {
        const dx = e.clientX - interact.lastX;
        const dy = e.clientY - interact.lastY;
        interact.dragDistance += Math.hypot(dx, dy);
        interact.dragRotY += dx * 0.0085;
        interact.dragRotX = Math.max(-0.55, Math.min(0.55, interact.dragRotX + dy * 0.0065));
        interact.lastX = e.clientX;
        interact.lastY = e.clientY;
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      interact.dragging = true;
      interact.lastX = e.clientX;
      interact.lastY = e.clientY;
      interact.dragDistance = 0;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (interact.dragging && interact.dragDistance < 18) {
        interact.btnPress = 1;
        interact.squashVel = -0.14;
        reactMood = propsRef.current.exploded ? 'feliz' : 'sorpresa';
        reactUntil = performance.now() + 1350;
        const hitPart = pickPartAt(e.clientX, e.clientY);
        propsRef.current.onToggleExplode?.(hitPart);
      }
      interact.dragging = false;
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onWindowMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);

    const handleResize = () => {
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 460;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    handleResize();
    const ro = new ResizeObserver(handleResize);
    ro.observe(container);

    // Autonomous grounded living choreography (all expressions + head nods/tilts/wiggles — ZERO levitation!)
    type LiveBehavior = {
      mood: 'reposo' | 'feliz' | 'guino' | 'escucha' | 'risa' | 'pensando' | 'carino' | 'cool' | 'sorpresa';
      durationMs: number;
      lookX: number;
      lookY: number;
      rotY: number;
      rotX: number;
      rotZ: number;
      wiggle?: boolean;
      nod?: boolean;
    };

    const CHOREO: LiveBehavior[] = [
      { mood: 'reposo', durationMs: 2600, lookX: 0, lookY: 0, rotY: -0.12, rotX: 0.05, rotZ: 0 },
      { mood: 'feliz', durationMs: 2400, lookX: 0.15, lookY: -0.1, rotY: 0.14, rotX: 0.03, rotZ: 0.05, nod: true },
      { mood: 'guino', durationMs: 1900, lookX: 0.35, lookY: 0, rotY: 0.24, rotX: 0.04, rotZ: -0.09 },
      { mood: 'escucha', durationMs: 2800, lookX: 0, lookY: -0.08, rotY: -0.04, rotX: 0.1, rotZ: 0.03 },
      { mood: 'pensando', durationMs: 2400, lookX: -0.55, lookY: -0.35, rotY: -0.32, rotX: -0.04, rotZ: 0.1 },
      { mood: 'risa', durationMs: 2200, lookX: 0, lookY: 0.08, rotY: 0.06, rotX: 0.06, rotZ: 0, wiggle: true },
      { mood: 'carino', durationMs: 2300, lookX: 0, lookY: 0, rotY: -0.16, rotX: 0.04, rotZ: -0.06 },
      { mood: 'cool', durationMs: 2200, lookX: 0.2, lookY: 0, rotY: 0.28, rotX: -0.02, rotZ: 0.04 },
    ];

    let choreoIdx = 0;
    let nextChoreoAt = performance.now() + CHOREO[0]!.durationMs;
    let reactMood: LiveBehavior['mood'] | null = null;
    let reactUntil = 0;
    let gazeX = 0;
    let gazeY = 0;
    let blink = 0;
    let doubleBlinkPending = false;
    let nextBlink = performance.now() + 2100;
    let squash = 0;
    let explodeVel = 0;
    let raf = 0;

    const drawOled = (now: number, t: number, activeMood: string, lookX: number, lookY: number) => {
      const st = propsRef.current;
      const w = scrCanvas.width;
      const h = scrCanvas.height;

      if (now > nextBlink) {
        blink = 1;
        if (!doubleBlinkPending && Math.random() < 0.35) {
          doubleBlinkPending = true;
          nextBlink = now + 260;
        } else {
          doubleBlinkPending = false;
          nextBlink = now + 2200 + Math.random() * 2400;
        }
      } else if (blink > 0) {
        blink = Math.max(0, blink - 0.18);
      }

      const bg = sctx.createRadialGradient(w / 2, h / 2, 18, w / 2, h / 2, 260);
      bg.addColorStop(0, '#0C1420');
      bg.addColorStop(1, '#030508');
      sctx.fillStyle = bg;
      sctx.fillRect(0, 0, w, h);

      if (st.screenMode === 'timer') {
        sctx.fillStyle = '#F2B43B';
        sctx.font = '700 22px monospace';
        sctx.textAlign = 'center';
        sctx.fillText('MODO JUEGO · RETO', w / 2, 56);
        sctx.strokeStyle = '#252014';
        sctx.lineWidth = 20;
        sctx.beginPath();
        sctx.arc(w / 2, h / 2 + 20, 96, 0, Math.PI * 2);
        sctx.stroke();
        sctx.strokeStyle = '#F2B43B';
        sctx.lineCap = 'round';
        sctx.beginPath();
        sctx.arc(w / 2, h / 2 + 20, 96, -Math.PI / 2, -Math.PI / 2 + Math.PI * 1.48);
        sctx.stroke();
        sctx.fillStyle = '#FFFFFF';
        sctx.font = '700 54px monospace';
        sctx.fillText('25:00', w / 2, h / 2 + 38);
      } else if (st.screenMode === 'habitos') {
        sctx.fillStyle = '#6CC8FF';
        sctx.font = '700 22px monospace';
        sctx.textAlign = 'center';
        sctx.fillText('HÁBITOS · HOY', w / 2, 56);
        sctx.strokeStyle = '#192230';
        sctx.lineWidth = 20;
        sctx.beginPath();
        sctx.arc(w / 2, h / 2 + 20, 96, 0, Math.PI * 2);
        sctx.stroke();
        sctx.strokeStyle = '#6CC8FF';
        sctx.lineCap = 'round';
        sctx.beginPath();
        sctx.arc(w / 2, h / 2 + 20, 96, -Math.PI / 2, -Math.PI / 2 + Math.PI * 1.38);
        sctx.stroke();
        sctx.fillStyle = '#FFFFFF';
        sctx.font = '700 56px monospace';
        sctx.fillText('70%', w / 2, h / 2 + 38);
      } else if (st.screenMode === 'clima') {
        sctx.fillStyle = '#6CC8FF';
        sctx.font = '700 22px monospace';
        sctx.textAlign = 'left';
        sctx.fillText('BUENOS AIRES · AR', 38, 60);
        sctx.fillStyle = '#F2B43B';
        sctx.beginPath();
        sctx.arc(w - 92, 148, 46, 0, Math.PI * 2);
        sctx.fill();
        sctx.fillStyle = '#FFFFFF';
        sctx.font = '700 96px sans-serif';
        sctx.fillText('22°', 38, 224);
        sctx.fillStyle = '#9A9892';
        sctx.font = '500 26px sans-serif';
        sctx.fillText('Despejado · Mín 16° Máx 25°', 38, 294);
      } else {
        const cx = w / 2 + lookX * 42;
        const cy = h / 2 + lookY * 26;
        const lx = cx - 84;
        const rx = cx + 84;
        const bs = Math.max(0.08, 1 - blink);

        sctx.fillStyle = '#D9F4FF';
        sctx.strokeStyle = '#D9F4FF';
        sctx.shadowColor = '#4BB8FF';
        sctx.shadowBlur = 34;
        sctx.lineCap = 'round';
        sctx.lineJoin = 'round';

        if (activeMood === 'feliz' || activeMood === 'juego' || activeMood === 'exito') {
          sctx.lineWidth = 18;
          const isWarm = activeMood === 'juego' || activeMood === 'exito';
          sctx.strokeStyle = isWarm ? '#F2B43B' : '#78D2FF';
          sctx.shadowColor = isWarm ? '#F2B43B' : '#4BB8FF';
          [lx, rx].forEach((x) => {
            sctx.beginPath();
            sctx.arc(x, cy + 16, 40, Math.PI * 1.12, Math.PI * 1.88);
            sctx.stroke();
          });
          sctx.shadowBlur = 0;
          sctx.fillStyle = 'rgba(120, 210, 255, 0.24)';
          sctx.beginPath();
          sctx.ellipse(lx - 36, cy + 38, 18, 9, 0, 0, Math.PI * 2);
          sctx.ellipse(rx + 36, cy + 38, 18, 9, 0, 0, Math.PI * 2);
          sctx.fill();
        } else if (activeMood === 'guino') {
          const eh = 94 * bs;
          drawRounded(sctx, lx - 38, cy - eh / 2, 76, eh, 38);
          sctx.fill();
          sctx.lineWidth = 17;
          sctx.strokeStyle = '#78D2FF';
          sctx.beginPath();
          sctx.arc(rx, cy + 14, 38, Math.PI * 1.12, Math.PI * 1.88);
          sctx.stroke();
        } else if (activeMood === 'risa') {
          sctx.lineWidth = 18;
          sctx.beginPath();
          sctx.moveTo(lx - 30, cy - 26);
          sctx.lineTo(lx + 26, cy);
          sctx.lineTo(lx - 30, cy + 26);
          sctx.stroke();
          sctx.beginPath();
          sctx.moveTo(rx + 30, cy - 26);
          sctx.lineTo(rx - 26, cy);
          sctx.lineTo(rx + 30, cy + 26);
          sctx.stroke();
        } else if (activeMood === 'pensando') {
          drawRounded(sctx, lx - 38, cy - (92 * bs) / 2, 76, 92 * bs, 36);
          sctx.fill();
          drawRounded(sctx, rx - 42, cy - 12, 84, 24, 12);
          sctx.fill();
        } else if (activeMood === 'carino') {
          const pulse = 1 + Math.sin(t * 7.5) * 0.08;
          sctx.fillStyle = '#FF6E9F';
          sctx.shadowColor = 'rgba(255, 110, 159, 0.72)';
          [lx, rx].forEach((x) => {
            sctx.save();
            sctx.translate(x, cy);
            sctx.scale(pulse, pulse);
            sctx.beginPath();
            sctx.moveTo(0, 36);
            sctx.bezierCurveTo(-56, -4, -34, -52, 0, -18);
            sctx.bezierCurveTo(34, -52, 56, -4, 0, 36);
            sctx.fill();
            sctx.restore();
          });
        } else if (activeMood === 'cool') {
          sctx.fillStyle = '#78D2FF';
          drawRounded(sctx, lx - 54, cy - 26, 108, 52, 16);
          sctx.fill();
          drawRounded(sctx, rx - 54, cy - 26, 108, 52, 16);
          sctx.fill();
          sctx.fillRect(lx + 48, cy - 10, rx - lx - 96, 12);
        } else if (activeMood === 'sorpresa') {
          const r = 46 + Math.sin(t * 14) * 3;
          [lx, rx].forEach((x) => {
            sctx.beginPath();
            sctx.arc(x, cy, r, 0, Math.PI * 2);
            sctx.fill();
          });
        } else if (activeMood === 'escucha') {
          const pulse = 1 + Math.sin(t * 9) * 0.09;
          [lx, rx].forEach((x) => {
            drawRounded(sctx, x - 34 * pulse, cy - 52 * pulse, 68 * pulse, 84 * pulse, 34);
            sctx.fill();
          });
          sctx.fillStyle = '#6CC8FF';
          for (let i = -4; i <= 4; i++) {
            const bh = 12 + Math.abs(Math.sin(t * 10 + i * 0.7)) * 36;
            drawRounded(sctx, w / 2 + i * 24 - 5, cy + 92 - bh / 2, 10, bh, 5);
            sctx.fill();
          }
        } else {
          const breathe = 1 + Math.sin(t * 2.4) * 0.03;
          const ew = 76;
          const eh = 96 * bs * breathe;
          [lx, rx].forEach((x) => {
            drawRounded(sctx, x - ew / 2, cy - eh / 2, ew, eh, 38);
            sctx.fill();
            if (bs > 0.6) {
              sctx.save();
              sctx.shadowBlur = 0;
              sctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
              sctx.beginPath();
              sctx.arc(x + 14 + lookX * 6, cy - 20 + lookY * 4, 10, 0, Math.PI * 2);
              sctx.fill();
              sctx.restore();
            }
          });
        }
      }
      screenTex.needsUpdate = true;
    };

    const targetShellColor = new THREE.Color();
    const targetBtnColor = new THREE.Color();

    const animate = (now: number) => {
      const t = now / 1000;
      const st = propsRef.current;

      // Advance autonomous choreography smoothly while assembled on the table
      if (now > nextChoreoAt) {
        choreoIdx = (choreoIdx + 1) % CHOREO.length;
        nextChoreoAt = now + CHOREO[choreoIdx]!.durationMs;
      }
      const step = CHOREO[choreoIdx]!;
      const activeMood =
        st.mood !== 'reposo'
          ? st.mood
          : now < reactUntil && reactMood
            ? reactMood
            : step.mood;

      const shellDef = SHELL_COLORS.find((c) => c.id === st.shell) ?? SHELL_COLORS[0]!;
      const btnDef = BUTTON_COLORS.find((c) => c.id === st.buttonColor) ?? BUTTON_COLORS[0]!;
      targetShellColor.set(shellDef.hex);
      targetBtnColor.set(btnDef.hex);
      shellMat.color.lerp(targetShellColor, 0.14);
      btnMat.color.lerp(targetBtnColor, 0.16);

      // Crisp mechanical spring explode / snap-assemble (1 click explode, next click assemble)
      const targetExplode = st.exploded ? 1 : 0;
      const exForce = (targetExplode - interact.explodeVal) * 0.16;
      explodeVel = (explodeVel + exForce) * 0.72;
      interact.explodeVal = Math.max(0, Math.min(1.06, interact.explodeVal + explodeVel));
      const ex = interact.explodeVal;

      frontGroup.position.x = ex * 0.92;
      frontGroup.position.y = ex * 0.2;
      frontGroup.position.z = ex * 1.68;
      frontGroup.rotation.y = ex * -0.14;

      displayGroup.position.x = ex * -0.35;
      displayGroup.position.y = ex * 0.42;
      displayGroup.position.z = ex * 0.92;

      boardGroup.position.x = ex * 0.05;
      boardGroup.position.y = ex * 0.04;
      boardGroup.position.z = ex * 0.05;

      audioGroup.position.x = ex * 0.52;
      audioGroup.position.y = ex * -0.42;
      audioGroup.position.z = ex * -0.82;

      rearGroup.position.x = ex * -1.05;
      rearGroup.position.y = ex * -0.12;
      rearGroup.position.z = ex * -1.52;
      rearGroup.rotation.y = ex * 0.14;

      earGroup.position.x = ex * -1.35;
      earGroup.position.y = ex * 0.14;
      earGroup.position.z = ex * 0.35;

      interact.btnPress *= 0.84;
      btnGroup.position.x = ex * 1.48 - interact.btnPress * 0.07;
      btnGroup.position.y = ex * 0.14;
      btnGroup.position.z = ex * 0.45;

      // Grounded tabletop physical expressions: head turn, tilt, happy nod & giggle wiggle — ZERO levitation!
      const partAngle = st.exploded && st.focusPart ? PART_VIEW_ANGLES[st.focusPart] : null;
      const choreoWeight = st.exploded ? 0 : 1;

      const wiggleZ = step.wiggle && choreoWeight ? Math.sin(t * 22) * 0.075 : 0;
      const nodX = step.nod && choreoWeight ? Math.sin(t * 7.5) * 0.055 : 0;

      const defaultRotY = partAngle
        ? partAngle.rotY
        : st.exploded
          ? 0.45
          : step.rotY * choreoWeight;
      const defaultRotX = partAngle
        ? partAngle.rotX
        : st.exploded
          ? 0.14
          : (step.rotX + nodX) * choreoWeight;
      const defaultRotZ = st.exploded ? 0 : step.rotZ * choreoWeight + wiggleZ;

      if (!interact.dragging) {
        interact.dragRotY += (0 - interact.dragRotY) * 0.04;
        interact.dragRotX += (0 - interact.dragRotX) * 0.04;
      }

      const desiredRotY = defaultRotY + interact.dragRotY + interact.pointerX * 0.2;
      const desiredRotX = defaultRotX + interact.dragRotX + interact.pointerY * 0.1;
      root.rotation.y += (desiredRotY - root.rotation.y) * 0.1;
      root.rotation.x += (desiredRotX - root.rotation.x) * 0.1;
      root.rotation.z += (defaultRotZ - root.rotation.z) * 0.12;

      // Tactile squash-and-stretch on click while keeping the bottom firmly planted on the table!
      interact.squashVel += -squash * 0.24;
      interact.squashVel *= 0.72;
      squash += interact.squashVel;
      const sy = 1 + squash;
      const sxz = 1 - squash * 0.45;
      root.scale.set(sxz, sy, sxz);
      // Keep bottom anchored at y = -1.27 regardless of squash (never floats!)
      root.position.y = (sy - 1) * 1.24;

      // Smooth blended eye gaze (cursor + autonomous curiosity)
      const targetGazeX = Math.max(-1, Math.min(1, interact.pointerX * 0.75 + step.lookX * 0.45 * choreoWeight));
      const targetGazeY = Math.max(-1, Math.min(1, interact.pointerY * 0.65 + step.lookY * 0.45 * choreoWeight));
      gazeX += (targetGazeX - gazeX) * 0.14;
      gazeY += (targetGazeY - gazeY) * 0.14;

      const targetCamZ = st.exploded ? 10.6 : 7.0;
      camera.position.z += (targetCamZ - camera.position.z) * 0.09;

      const isLight = themeRef.current === 'light';
      (shadowPlane.material as THREE.MeshBasicMaterial).opacity = isLight ? 0.56 : 0.78;
      shadowPlane.scale.set(1 + ex * 0.42, 1 + ex * 0.28, 1);

      drawOled(now, t, activeMood, gazeX, gazeY);
      renderer.render(scene, camera);
      raf = requestAnimationFrame(animate);
    };

    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onWindowMove);
      window.removeEventListener('pointerup', onPointerUp);
      pmrem.dispose();
      envTex.dispose();
      screenTex.dispose();
      shadowTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className={
        props.compact
          ? 'h-[200px] w-full cursor-grab active:cursor-grabbing sm:h-[235px]'
          : 'h-[370px] w-full cursor-grab active:cursor-grabbing sm:h-[440px] lg:h-[490px]'
      }
      aria-label="Modelo 3D interactivo de Bipo. Tocá para ver sus piezas en 3D o arrastrá para girar 360 grados."
    />
  );
}
