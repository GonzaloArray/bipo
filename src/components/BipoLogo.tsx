'use client';

import { useEffect, useId, useRef } from 'react';

interface BipoLogoProps {
  size?: 'sm' | 'md' | 'lg';
  interactive?: boolean;
  showWordmark?: boolean;
  tagline?: string;
}

const SIZE_MAP = {
  sm: { width: 32, height: 25, text: 'text-[17px]' },
  md: { width: 36, height: 28, text: 'text-[19px]' },
  lg: { width: 44, height: 34, text: 'text-[24px]' },
};

export function BipoLogo({
  size = 'md',
  interactive = false,
  showWordmark = true,
  tagline,
}: BipoLogoProps) {
  const uid = useId().replace(/:/g, '');
  const eyesRef = useRef<SVGGElement>(null);
  const dims = SIZE_MAP[size];

  useEffect(() => {
    if (!interactive) return;
    const onMove = (e: PointerEvent) => {
      const el = eyesRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const dx = Math.max(-1.8, Math.min(1.8, (e.clientX - (r.left + r.width / 2)) / 120));
      const dy = Math.max(-1.2, Math.min(1.2, (e.clientY - (r.top + r.height / 2)) / 120));
      el.style.transform = `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px)`;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [interactive]);

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={dims.width}
        height={dims.height}
        viewBox="0 0 40 31"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0 overflow-visible"
      >
        <defs>
          <linearGradient id={`shell-${uid}`} x1="4" y1="2" x2="32" y2="29" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="var(--logo-shell-top)" />
            <stop offset="100%" stopColor="var(--logo-shell-bottom)" />
          </linearGradient>
          <linearGradient id={`visor-${uid}`} x1="8" y1="6" x2="28" y2="22" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#141821" />
            <stop offset="100%" stopColor="#07090d" />
          </linearGradient>
          <filter id={`glow-${uid}`} x="-35%" y="-35%" width="170%" height="170%">
            <feGaussianBlur stdDeviation="1.15" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Single right tactile button (signature Bipo silhouette) */}
        <rect x="34.2" y="10.2" width="4.1" height="10.4" rx="2.05" fill="var(--accent)" />

        {/* Main rounded matte chassis */}
        <rect
          x="1.5"
          y="1.5"
          width="33.5"
          height="28"
          rx="8.4"
          fill={`url(#shell-${uid})`}
          stroke="var(--logo-shell-stroke)"
          strokeWidth="1.2"
        />

        {/* Recessed internal left USB-C ear-hole */}
        <rect x="3.5" y="11.2" width="1.65" height="8.6" rx="0.82" fill="var(--logo-port)" />

        {/* Recessed dark OLED visor */}
        <rect
          x="7.3"
          y="5.6"
          width="21.9"
          height="16"
          rx="4.4"
          fill={`url(#visor-${uid})`}
          stroke="rgba(255,255,255,0.12)"
          strokeWidth="0.7"
        />

        {/* Expressive glowing OLED eyes */}
        <g
          ref={eyesRef}
          className="bipo-logo-eyes"
          style={{ transition: 'transform 90ms ease-out', transformOrigin: '18.25px 13.6px' }}
          filter={`url(#glow-${uid})`}
        >
          <rect x="12.1" y="10.8" width="4.1" height="5.5" rx="2.05" fill="#78d2ff" />
          <rect x="20.3" y="10.8" width="4.1" height="5.5" rx="2.05" fill="#78d2ff" />
          <circle cx="13.4" cy="12.1" r="0.8" fill="#ffffff" opacity="0.92" />
          <circle cx="21.6" cy="12.1" r="0.8" fill="#ffffff" opacity="0.92" />
        </g>

        {/* Minimal 5-dot speaker grille */}
        <g fill="var(--logo-speaker)">
          <circle cx="13.4" cy="25.1" r="0.75" />
          <circle cx="15.8" cy="25.1" r="0.75" />
          <circle cx="18.25" cy="25.1" r="0.75" />
          <circle cx="20.7" cy="25.1" r="0.75" />
          <circle cx="23.1" cy="25.1" r="0.75" />
        </g>
      </svg>

      {showWordmark ? (
        <span className="inline-flex flex-col leading-none">
          <span
            className={`font-display ${dims.text} font-extrabold tracking-[-0.045em]`}
            style={{ color: 'var(--fg)' }}
          >
            bipo
            <span style={{ color: 'var(--accent)' }}>.</span>
          </span>
          {tagline ? (
            <span
              className="font-mono-tech mt-1 text-[10px] uppercase tracking-[0.14em]"
              style={{ color: 'var(--fg-muted)' }}
            >
              {tagline}
            </span>
          ) : null}
        </span>
      ) : null}
    </span>
  );
}
