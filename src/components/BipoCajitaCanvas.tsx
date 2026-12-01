'use client';

import { useEffect, useRef } from 'react';
import { BUTTON_COLORS, SHELL_COLORS } from '@/lib/catalog';
import { useApp } from './Providers';

export interface CajitaVisualState {
  shell: string;
  buttonColor: string;
  mood: string;
  screenMode: string;
  badgeText?: string;
  customLine?: string;
  highlightPart?: 'ear' | 'button' | null;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function stageSize(hero: boolean, compact: boolean) {
  if (hero) return { w: 640, h: 420 };
  if (compact) return { w: 440, h: 336 };
  return { w: 440, h: 366 };
}

export function BipoCajitaCanvas({
  state,
  onTap,
  compact = false,
  hero = false,
}: {
  state: CajitaVisualState;
  onTap?: () => void;
  compact?: boolean;
  hero?: boolean;
}) {
  const { theme } = useApp();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef(state);
  const themeRef = useRef(theme);
  const prevShellRef = useRef(state.shell);
  const prevMoodRef = useRef(state.mood);
  const blinkKickRef = useRef(false);
  const pointerRef = useRef({
    tx: 0,
    ty: 0,
    lx: 0,
    ly: 0,
    pop: 0,
    vel: 0,
    btnPress: 0,
    scaleSpring: 1,
    scaleVel: 0,
    delight: 0,
  });

  if (prevShellRef.current !== state.shell) {
    prevShellRef.current = state.shell;
    pointerRef.current.vel = -4.2;
    pointerRef.current.scaleVel = 0.045;
    pointerRef.current.delight = 1;
  }
  if (prevMoodRef.current !== state.mood) {
    prevMoodRef.current = state.mood;
    blinkKickRef.current = true;
    pointerRef.current.delight = 1;
  }

  stateRef.current = state;
  themeRef.current = theme;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      pointerRef.current.tx = Math.max(-1, Math.min(1, dx / 280));
      pointerRef.current.ty = Math.max(-1, Math.min(1, dy / 250));
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    let blink = 0;
    let nextBlink = performance.now() + 2400;
    let blinkStart = 0;
    let blinking = false;
    let raf = 0;

    const draw = (now: number) => {
      const t = now / 1000;
      const p = pointerRef.current;
      p.lx += (p.tx - p.lx) * 0.13;
      p.ly += (p.ty - p.ly) * 0.13;
      p.btnPress *= 0.86;
      p.delight *= 0.9;

      const scaleForce = (1 - p.scaleSpring) * 0.22;
      p.scaleVel = (p.scaleVel + scaleForce) * 0.74;
      p.scaleSpring += p.scaleVel;

      if (blinkKickRef.current) {
        blinkKickRef.current = false;
        blinking = true;
        blinkStart = now;
      }
      if (!blinking && now > nextBlink) {
        blinking = true;
        blinkStart = now;
      }
      if (blinking) {
        const u = (now - blinkStart) / 180;
        if (u >= 1) {
          blinking = false;
          blink = 0;
          nextBlink = now + 2100 + Math.random() * 2600;
        } else {
          blink = Math.sin(Math.min(1, u) * Math.PI);
        }
      }

      p.pop += p.vel;
      p.vel += 0.6;
      if (p.pop > 0) {
        p.pop = 0;
        p.vel *= -0.35;
        if (Math.abs(p.vel) < 0.35) p.vel = 0;
      }

      const st = stateRef.current;
      const isLight = themeRef.current === 'light';
      const shell = SHELL_COLORS.find((c) => c.id === st.shell) ?? SHELL_COLORS[0]!;
      const btn = BUTTON_COLORS.find((c) => c.id === st.buttonColor) ?? BUTTON_COLORS[0]!;
      const isLightShell = shell.id === 'hueso' || shell.id === 'arena' || shell.id === 'celeste';

      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      const cssW = canvas.clientWidth;
      const cssH = canvas.clientHeight;
      if (cssW < 2 || cssH < 2) {
        raf = requestAnimationFrame(draw);
        return;
      }
      const bw = Math.max(1, Math.round(cssW * dpr));
      const bh = Math.max(1, Math.round(cssH * dpr));
      if (canvas.width !== bw || canvas.height !== bh) {
        canvas.width = bw;
        canvas.height = bh;
      }

      const design = stageSize(hero, compact);
      const w = design.w;
      const h = design.h;
      const fit = Math.min(cssW / w, cssH / h);

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.setTransform(dpr * fit, 0, 0, dpr * fit, 0, 0);
      ctx.translate((cssW / fit - w) / 2, (cssH / fit - h) / 2);

      const cx = w * 0.5;
      const cy = h * (hero ? 0.46 : 0.48);

      const boxW = hero ? 400 : 286;
      const boxH = hero ? 300 : 242;
      const cornerR = hero ? 52 : 42;
      const floatY = Math.sin(t * 1.7) * (hero ? 4.4 : 3.2) + p.pop;

      if (hero) {
        const halo = ctx.createRadialGradient(cx, cy - 8, 24, cx, cy + 10, 250);
        halo.addColorStop(0, isLight ? 'rgba(28, 140, 224, 0.13)' : 'rgba(108, 200, 255, 0.16)');
        halo.addColorStop(0.55, isLight ? 'rgba(200, 176, 136, 0.05)' : 'rgba(108, 200, 255, 0.04)');
        halo.addColorStop(1, 'rgba(108, 200, 255, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(cx, cy, 250, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.save();
      const shadowScale = 1 - Math.abs(floatY) * 0.006;
      const groundY = cy + boxH / 2 + (hero ? 32 : 28);
      const ambRx = (hero ? boxW * 0.64 : 152) * shadowScale;
      const ambGrad = ctx.createRadialGradient(cx + 8, groundY, 12, cx + 8, groundY, ambRx);
      ambGrad.addColorStop(0, isLight ? 'rgba(18, 17, 15, 0.3)' : 'rgba(0, 0, 0, 0.74)');
      ambGrad.addColorStop(0.38, isLight ? 'rgba(18, 17, 15, 0.14)' : 'rgba(0, 0, 0, 0.36)');
      ambGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = ambGrad;
      ctx.beginPath();
      ctx.ellipse(cx + 8, groundY, ambRx, (hero ? 30 : 25) * shadowScale, 0, 0, Math.PI * 2);
      ctx.fill();

      const contact = ctx.createRadialGradient(
        cx + 2,
        cy + boxH / 2 + 14,
        4,
        cx + 2,
        cy + boxH / 2 + 14,
        (hero ? boxW * 0.38 : 112) * shadowScale,
      );
      contact.addColorStop(0, isLight ? 'rgba(15, 14, 12, 0.28)' : 'rgba(0, 0, 0, 0.62)');
      contact.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = contact;
      ctx.beginPath();
      ctx.ellipse(
        cx + 2,
        cy + boxH / 2 + 14,
        (hero ? boxW * 0.38 : 112) * shadowScale,
        (hero ? 12 : 9) * shadowScale,
        0,
        0,
        Math.PI * 2,
      );
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.translate(cx, cy + floatY);
      ctx.scale(p.scaleSpring, p.scaleSpring);
      ctx.rotate(p.lx * 0.026);

      // 1. SCULPTED LEFT USB-C EAR LUG — pill that fillets into the chassis
      const earW = hero ? 36 : 26;
      const earH = hero ? 86 : 58;
      const earOverlap = hero ? 22 : 16;
      const earX = -boxW / 2 - earW + earOverlap;
      const earY = hero ? -50 : -36;
      const earR = earH / 2;

      roundRect(ctx, earX + 3, earY + 5, earW + 6, earH, earR);
      ctx.fillStyle = shell.dark;
      ctx.fill();

      const earGrad = ctx.createLinearGradient(earX, earY, earX + earW, earY);
      earGrad.addColorStop(0, shell.rim);
      earGrad.addColorStop(0.55, shell.hex);
      earGrad.addColorStop(1, shell.hex);
      roundRect(ctx, earX, earY, earW + earOverlap, earH, earR);
      ctx.fillStyle = earGrad;
      ctx.fill();

      ctx.save();
      roundRect(ctx, earX, earY, earW + earOverlap, earH, earR);
      ctx.clip();
      const earSheen = ctx.createLinearGradient(earX, earY, earX + 14, earY + earH);
      earSheen.addColorStop(0, isLightShell ? 'rgba(255,255,255,0.72)' : 'rgba(255,255,255,0.2)');
      earSheen.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = earSheen;
      ctx.fillRect(earX, earY, 16, earH);
      ctx.restore();

      const portX = earX + earW * 0.3;
      const portY = earY + earH * 0.2;
      const portH = earH * 0.6;
      roundRect(ctx, portX, portY, 12, portH, 6);
      ctx.fillStyle = '#12151C';
      ctx.fill();
      ctx.strokeStyle = isLightShell ? 'rgba(20,24,32,0.28)' : 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      roundRect(ctx, portX + 4.2, portY + portH * 0.16, 3.4, portH * 0.68, 1.6);
      ctx.fillStyle = '#7BD0FF';
      ctx.fill();

      // Animated pulse halo when "oreja USB-C" feature is hovered/selected
      if (st.highlightPart === 'ear') {
        const rPulse = 18 + Math.sin(t * 6) * 5;
        ctx.save();
        ctx.strokeStyle = 'rgba(28, 140, 224, 0.85)';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(earX + 11, earY + earH / 2, rPulse, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 2. RIGHT SINGLE TACTILE ACTION BUTTON
      const autoPress = st.highlightPart === 'button' ? (Math.sin(t * 7) * 0.5 + 0.5) * 0.7 : 0;
      const pressOffset = Math.max(p.btnPress, autoPress) * 5.4;
      const btnX = boxW / 2 - 2 - pressOffset;
      const btnY = -24;
      const btnW = 14;
      const btnH = 46;

      roundRect(ctx, boxW / 2 - 4, btnY - 3, 9, btnH + 6, 5);
      ctx.fillStyle = 'rgba(0,0,0,0.26)';
      ctx.fill();

      roundRect(ctx, btnX + 2, btnY + 3, btnW, btnH, 7);
      ctx.fillStyle = 'rgba(0,0,0,0.32)';
      ctx.fill();

      roundRect(ctx, btnX, btnY, btnW, btnH, 7);
      ctx.fillStyle = btn.hex;
      ctx.fill();

      roundRect(ctx, btnX + 1.5, btnY + 2, btnW - 3, btnH * 0.42, 4);
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.fill();

      if (st.highlightPart === 'button') {
        const rPulse = 18 + Math.sin(t * 6) * 5;
        ctx.save();
        ctx.strokeStyle = 'rgba(28, 140, 224, 0.85)';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(btnX + btnW / 2, btnY + btnH / 2, rPulse, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 3. SCULPTED MATTE CAJITA CHASSIS
      roundRect(ctx, -boxW / 2 + 9, -boxH / 2 + 11, boxW, boxH, cornerR);
      ctx.fillStyle = shell.dark;
      ctx.fill();

      const bodyGrad = ctx.createLinearGradient(-boxW / 2, -boxH / 2, boxW / 2, boxH / 2);
      bodyGrad.addColorStop(0, shell.rim);
      bodyGrad.addColorStop(0.42, shell.hex);
      bodyGrad.addColorStop(1, shell.dark);
      roundRect(ctx, -boxW / 2, -boxH / 2, boxW, boxH, cornerR);
      ctx.fillStyle = bodyGrad;
      ctx.fill();

      roundRect(ctx, -boxW / 2 + 2.5, -boxH / 2 + 2.5, boxW - 5, boxH - 5, cornerR - 2.5);
      const rimGrad = ctx.createLinearGradient(-boxW / 2, -boxH / 2, boxW / 2, boxH / 2);
      rimGrad.addColorStop(0, isLightShell ? 'rgba(255,255,255,0.82)' : 'rgba(255,255,255,0.22)');
      rimGrad.addColorStop(0.5, 'rgba(255,255,255,0.06)');
      rimGrad.addColorStop(1, 'rgba(0,0,0,0.18)');
      ctx.strokeStyle = rimGrad;
      ctx.lineWidth = hero ? 2.6 : 2.4;
      ctx.stroke();

      ctx.save();
      roundRect(ctx, -boxW / 2, -boxH / 2, boxW, boxH, cornerR);
      ctx.clip();
      const key = ctx.createRadialGradient(-boxW * 0.24, -boxH * 0.46, 8, -boxW * 0.02, -boxH * 0.05, boxW * 0.92);
      key.addColorStop(0, isLightShell ? 'rgba(255,255,255,0.4)' : 'rgba(255,255,255,0.16)');
      key.addColorStop(0.42, isLightShell ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.04)');
      key.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = key;
      ctx.fillRect(-boxW / 2, -boxH / 2, boxW, boxH);
      const spec = ctx.createLinearGradient(0, -boxH / 2, 0, -boxH / 2 + (hero ? 36 : 24));
      spec.addColorStop(0, isLightShell ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.4)');
      spec.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = spec;
      ctx.fillRect(-boxW / 2, -boxH / 2, boxW, hero ? 32 : 22);
      ctx.restore();

      ctx.beginPath();
      ctx.strokeStyle = isLightShell ? 'rgba(255,255,255,0.96)' : 'rgba(255,255,255,0.55)';
      ctx.lineWidth = hero ? 1.7 : 1.25;
      ctx.moveTo(-boxW / 2 + cornerR * 0.7, -boxH / 2 + 1.5);
      ctx.lineTo(boxW / 2 - cornerR * 0.7, -boxH / 2 + 1.5);
      ctx.stroke();

      // 4. WIDE RECESSED GLOSSY OBSIDIAN GLASS VISOR
      const scrW = hero ? 312 : 224;
      const scrH = hero ? 178 : 158;
      const sx = -scrW / 2;
      const sy = -boxH / 2 + 24;
      const scrR = 28;

      roundRect(ctx, sx - 5, sy - 5, scrW + 10, scrH + 10, scrR + 4);
      const bezelGrad = ctx.createLinearGradient(sx, sy - 5, sx, sy + scrH + 5);
      bezelGrad.addColorStop(0, 'rgba(0,0,0,0.34)');
      bezelGrad.addColorStop(1, isLightShell ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,0.12)');
      ctx.fillStyle = bezelGrad;
      ctx.fill();

      const glassGrad = ctx.createLinearGradient(sx, sy, sx, sy + scrH);
      glassGrad.addColorStop(0, '#0D1016');
      glassGrad.addColorStop(0.5, '#07090D');
      glassGrad.addColorStop(1, '#040508');
      roundRect(ctx, sx, sy, scrW, scrH, scrR);
      ctx.fillStyle = glassGrad;
      ctx.fill();

      ctx.save();
      roundRect(ctx, sx, sy, scrW, scrH, scrR);
      ctx.clip();

      const aura = ctx.createRadialGradient(
        sx + scrW / 2 + p.lx * 14,
        sy + scrH * 0.52 + p.ly * 10,
        8,
        sx + scrW / 2,
        sy + scrH * 0.52,
        125,
      );
      aura.addColorStop(0, 'rgba(108, 200, 255, 0.14)');
      aura.addColorStop(1, 'rgba(108, 200, 255, 0)');
      ctx.fillStyle = aura;
      ctx.fillRect(sx, sy, scrW, scrH);

      if (st.screenMode === 'ojos') {
        if (st.badgeText) {
          ctx.fillStyle = 'rgba(245, 243, 238, 0.34)';
          ctx.font = '600 9px monospace';
          ctx.textAlign = 'right';
          ctx.fillText(st.badgeText, sx + scrW - 16, sy + 20);
        }

        const cxE = sx + scrW / 2;
        const cyE = sy + scrH * 0.53;
        const eyeSpan = hero ? 58 : 42;
        const lx = cxE - eyeSpan + p.lx * 18;
        const rx = cxE + eyeSpan + p.lx * 18;
        const ey = cyE + p.ly * 12;
        const bs = Math.max(0.08, 1 - blink);

        ctx.fillStyle = '#F2FAFF';
        ctx.strokeStyle = '#F2FAFF';
        ctx.shadowColor = 'rgba(108, 200, 255, 0.75)';
        ctx.shadowBlur = 22;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        if (st.mood === 'risa') {
          ctx.lineWidth = 8;
          ctx.beginPath();
          ctx.moveTo(lx - 14, ey - 11);
          ctx.lineTo(lx + 11, ey);
          ctx.lineTo(lx - 14, ey + 11);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(rx + 14, ey - 11);
          ctx.lineTo(rx - 11, ey);
          ctx.lineTo(rx + 14, ey + 11);
          ctx.stroke();
        } else if (st.mood === 'feliz' || st.mood === 'exito') {
          ctx.lineWidth = 8;
          ctx.strokeStyle = st.mood === 'exito' ? '#F2B43B' : '#78CEFF';
          ctx.shadowColor = st.mood === 'exito' ? 'rgba(242,180,59,0.65)' : 'rgba(120,206,255,0.75)';
          [lx, rx].forEach((x) => {
            ctx.beginPath();
            ctx.arc(x, ey + 6, 18, Math.PI * 1.12, Math.PI * 1.88);
            ctx.stroke();
          });
          ctx.shadowBlur = 0;
          ctx.fillStyle = st.mood === 'exito' ? 'rgba(242,180,59,0.28)' : 'rgba(120,206,255,0.28)';
          ctx.beginPath();
          ctx.ellipse(lx - 17, ey + 16, 7.5, 4, 0, 0, Math.PI * 2);
          ctx.ellipse(rx + 17, ey + 16, 7.5, 4, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (st.mood === 'carino') {
          ctx.fillStyle = '#FF6E9F';
          ctx.shadowColor = 'rgba(255,110,159,0.7)';
          [lx, rx].forEach((x) => {
            ctx.beginPath();
            ctx.moveTo(x, ey + 15);
            ctx.bezierCurveTo(x - 23, ey - 2, x - 14, ey - 21, x, ey - 7);
            ctx.bezierCurveTo(x + 14, ey - 21, x + 23, ey - 2, x, ey + 15);
            ctx.fill();
          });
        } else if (st.mood === 'cool') {
          ctx.fillStyle = '#78CEFF';
          roundRect(ctx, lx - 24, ey - 11, 48, 22, 7);
          ctx.fill();
          roundRect(ctx, rx - 24, ey - 11, 48, 22, 7);
          ctx.fill();
          ctx.fillRect(lx + 22, ey - 4, rx - lx - 44, 4.5);
        } else if (st.mood === 'pensando') {
          roundRect(ctx, lx - 16, ey - 21 * bs, 32, 42 * bs, 14);
          ctx.fill();
          roundRect(ctx, rx - 18, ey - 5.5, 36, 11, 5.5);
          ctx.fill();
        } else if (st.mood === 'escucha') {
          const pulse = 1 + Math.sin(t * 8.5) * 0.1;
          [lx, rx].forEach((x) => {
            roundRect(ctx, x - 15 * pulse, ey - 22 * pulse, 30 * pulse, 36 * pulse, 15);
            ctx.fill();
          });
          ctx.fillStyle = '#6CC8FF';
          ctx.shadowBlur = 12;
          for (let i = -4; i <= 4; i++) {
            const bh = 5 + Math.abs(Math.sin(t * 9.5 + i * 0.65)) * 15;
            roundRect(ctx, cxE + i * 9.5 - 2, ey + 36 - bh / 2, 4, bh, 2);
            ctx.fill();
          }
        } else {
          const breathe = 1 + Math.sin(t * 2.2) * 0.035;
          const squint = 1 - Math.min(0.22, p.delight * 0.22);
          const ew = (hero ? 42 : 34) * (1 + p.delight * 0.045);
          const eh = (hero ? 56 : 46) * bs * breathe * squint;
          const lookX = p.lx * 5.2;
          const lookY = p.ly * 3.6;
          [lx, rx].forEach((x) => {
            roundRect(ctx, x - ew / 2, ey - eh / 2, ew, eh, Math.min(18, ew * 0.46));
            ctx.fill();
            if (bs > 0.55) {
              ctx.save();
              ctx.shadowBlur = 0;
              const px = x + lookX;
              const py = ey + lookY + eh * 0.02;
              ctx.fillStyle = '#102033';
              ctx.beginPath();
              ctx.ellipse(px, py, ew * 0.2, Math.max(2, eh * 0.26), 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = 'rgba(255,255,255,0.96)';
              ctx.beginPath();
              ctx.arc(px - ew * 0.07, py - eh * 0.11, hero ? 2.7 : 2.2, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = p.delight > 0.25 ? 'rgba(255,255,255,0.85)' : 'rgba(108, 200, 255, 0.95)';
              ctx.beginPath();
              ctx.arc(px + ew * 0.09, py + eh * 0.1, p.delight > 0.25 ? 1.8 : 1.25, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            }
          });
        }
        ctx.shadowBlur = 0;
        ctx.shadowColor = 'transparent';
      } else if (st.screenMode === 'sumanos') {
        ctx.fillStyle = '#6CC8FF';
        ctx.font = '700 9.5px monospace';
        ctx.textAlign = 'left';
        ctx.fillText('● TU AGENTE SUMANOS', sx + 16, sy + 24);

        roundRect(ctx, sx + 16, sy + 36, scrW - 32, scrH - 68, 14);
        ctx.fillStyle = '#121722';
        ctx.fill();
        ctx.strokeStyle = 'rgba(108,200,255,0.22)';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.fillStyle = '#F5F3EE';
        ctx.font = '600 13px sans-serif';
        const txt = st.customLine || 'Hoy entraron 14 consultas y cerraste 4 ventas.';
        const words = txt.split(' ');
        let line = '';
        let ly = sy + 64;
        for (const word of words) {
          const test = line ? `${line} ${word}` : word;
          if (ctx.measureText(test).width > scrW - 58) {
            ctx.fillText(line, sx + 26, ly);
            line = word;
            ly += 19;
          } else {
            line = test;
          }
        }
        if (line) ctx.fillText(line, sx + 26, ly);

        ctx.fillStyle = 'rgba(108,200,255,0.85)';
        ctx.font = '700 9.5px monospace';
        ctx.fillText('Tocá el botón lateral para preguntar', sx + 16, sy + scrH - 14);
      } else if (st.screenMode === 'habitos') {
        ctx.fillStyle = '#6CC8FF';
        ctx.font = '700 9.5px monospace';
        ctx.textAlign = 'left';
        ctx.fillText('HÁBITOS · HOY', sx + 16, sy + 24);
        ctx.strokeStyle = '#1E232D';
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.arc(sx + scrW / 2, sy + scrH / 2 + 8, 40, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#6CC8FF';
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(sx + scrW / 2, sy + scrH / 2 + 8, 40, -Math.PI / 2, -Math.PI / 2 + Math.PI * 1.35);
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '700 22px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('68%', sx + scrW / 2, sy + scrH / 2 + 15);
      } else if (st.screenMode === 'timer') {
        ctx.fillStyle = '#F2B43B';
        ctx.font = '700 9.5px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('BLOQUE DE FOCO · 25 MIN', sx + scrW / 2, sy + 24);
        ctx.strokeStyle = '#262118';
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.arc(sx + scrW / 2, sy + scrH / 2 + 10, 42, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#F2B43B';
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(sx + scrW / 2, sy + scrH / 2 + 10, 42, -Math.PI / 2, -Math.PI / 2 + Math.PI * 1.48);
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '700 23px monospace';
        ctx.fillText('25:00', sx + scrW / 2, sy + scrH / 2 + 17);
      } else {
        ctx.fillStyle = '#6CC8FF';
        ctx.font = '700 9.5px monospace';
        ctx.textAlign = 'left';
        ctx.fillText('BUENOS AIRES · HOY', sx + 16, sy + 24);
        ctx.fillStyle = '#F2B43B';
        ctx.beginPath();
        ctx.arc(sx + scrW - 42, sy + 68, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '700 40px sans-serif';
        ctx.fillText('22°', sx + 18, sy + 98);
        ctx.fillStyle = '#9A9892';
        ctx.font = '500 12px sans-serif';
        ctx.fillText('Despejado · Mín 16° Máx 25°', sx + 18, sy + 130);
      }

      const sheen = ctx.createLinearGradient(sx, sy, sx + scrW * 0.72, sy + scrH * 0.65);
      sheen.addColorStop(0, 'rgba(255, 255, 255, 0.08)');
      sheen.addColorStop(0.45, 'rgba(255, 255, 255, 0.02)');
      sheen.addColorStop(0.46, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = sheen;
      ctx.fillRect(sx, sy, scrW, scrH);

      roundRect(ctx, sx + 0.75, sy + 0.75, scrW - 1.5, scrH - 1.5, scrR - 0.75);
      ctx.strokeStyle = 'rgba(255,255,255,0.09)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();

      // 5. BRAUN MICRO-DOT ACOUSTIC GRILLE (LEFT) + DEBOSSED "bipo" (RIGHT)
      const chinY = sy + scrH + 22;
      const dotColor = isLightShell ? 'rgba(20, 20, 22, 0.36)' : 'rgba(0, 0, 0, 0.58)';
      const dotHighlight = isLightShell ? 'rgba(255, 255, 255, 0.58)' : 'rgba(255, 255, 255, 0.09)';

      for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 10; col++) {
          const dx = -scrW / 2 + 12 + col * 8.4;
          const dy = chinY + row * 6.8;
          ctx.fillStyle = dotHighlight;
          ctx.beginPath();
          ctx.arc(dx, dy + 0.85, 1.65, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = dotColor;
          ctx.beginPath();
          ctx.arc(dx, dy, 1.65, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.fillStyle = isLightShell ? 'rgba(18, 18, 18, 0.42)' : 'rgba(245, 243, 238, 0.34)';
      ctx.font = '800 14px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('bipo', scrW / 2 - 8, chinY + 14);

      ctx.restore();
      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
    };
  }, [hero, compact]);

  const design = stageSize(hero, compact);

  return (
    <canvas
      ref={canvasRef}
      width={design.w}
      height={design.h}
      onClick={() => {
        pointerRef.current.vel = -6.2;
        pointerRef.current.btnPress = 1;
        pointerRef.current.scaleVel = 0.055;
        pointerRef.current.delight = 1;
        blinkKickRef.current = true;
        onTap?.();
      }}
      style={{ aspectRatio: `${design.w} / ${design.h}` }}
      className={`mx-auto block h-auto w-full cursor-pointer select-none ${
        hero ? 'max-w-[620px]' : compact ? 'max-w-[400px]' : 'max-w-[440px]'
      }`}
      aria-label="Bipo interactivo con oreja USB-C y un solo botón lateral"
    />
  );
}
