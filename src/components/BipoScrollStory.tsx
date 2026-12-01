'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Bipo3DStage } from './Bipo3DStage';

interface StorySegment {
  mood: string;
  screenMode: string;
  exploded: boolean;
  words: string[];
}

const SEGMENTS: StorySegment[] = [
  {
    mood: 'feliz',
    screenMode: 'ojos',
    exploded: false,
    words: ['Bipo', 'es', 'un', 'juguete', 'para', 'el', 'futuro.'],
  },
  {
    mood: 'reposo',
    screenMode: 'ojos',
    exploded: true,
    words: ['Robótica', 'real', 'que', 'armás', 'pieza', 'por', 'pieza.'],
  },
  {
    mood: 'escucha',
    screenMode: 'ojos',
    exploded: false,
    words: ['Tocás', 'un', 'botón,', 'le', 'hablás', 'y', 'cobra', 'vida.'],
  },
  {
    mood: 'risa',
    screenMode: 'ojos',
    exploded: false,
    words: ['Aprender', 'IA', 'nunca', 'fue', 'tan', 'divertido.'],
  },
];

const FLAT_WORDS = SEGMENTS.flatMap((seg, segIdx) =>
  seg.words.map((word) => ({ word, segIdx })),
);

export function BipoScrollStory() {
  const sectionRef = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      setProgress(1);
      return;
    }

    let raf = 0;
    const update = () => {
      raf = 0;
      const rect = el.getBoundingClientRect();
      const total = Math.max(1, el.offsetHeight - window.innerHeight);
      const passed = Math.min(total, Math.max(0, -rect.top));
      setProgress(passed / total);
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const totalWords = FLAT_WORDS.length;
  const activeWordIdx = Math.min(totalWords - 1, Math.floor(progress * (totalWords + 2)));
  const activeSegIdx = FLAT_WORDS[Math.max(0, activeWordIdx)]?.segIdx ?? 0;
  const activeSeg = SEGMENTS[activeSegIdx] ?? SEGMENTS[0]!;
  const ctaOpacity = Math.max(0, Math.min(1, (progress - 0.72) / 0.22));

  return (
    <section
      ref={sectionRef}
      aria-label="Historia de Bipo"
      className="relative border-b"
      style={{
        minHeight: '210vh',
        background: 'var(--bg-2)',
        borderColor: 'var(--border)',
      }}
    >
      <div className="sticky top-[68px] flex h-[calc(100svh-68px)] flex-col items-center justify-center overflow-hidden px-6 py-5 text-center">
        <span
          className="font-mono-tech mb-1 text-[11px] uppercase tracking-widest"
          style={{ color: 'var(--accent)' }}
        >
          {activeSeg.exploded ? 'Vista 3D · Todas sus piezas' : 'Robótica + IA · Un juego real'}
        </span>

        <div className="mb-2 w-full max-w-[440px]">
          <Bipo3DStage
            compact
            shell="hueso"
            buttonColor="celeste"
            mood={activeSeg.mood}
            screenMode={activeSeg.screenMode}
            exploded={activeSeg.exploded}
          />
        </div>

        <p className="font-display mx-auto m-0 max-w-3xl text-xl font-extrabold leading-[1.22] tracking-[-0.025em] sm:text-3xl lg:text-[2.35rem]">
          {FLAT_WORDS.map((item, idx) => {
            const wordStart = idx / (totalWords + 1.5);
            const local = (progress - wordStart) * 9;
            const opacity = Math.max(0.14, Math.min(1, 0.14 + local * 0.86));
            return (
              <span
                key={`${item.word}-${idx}`}
                className="inline-block transition-opacity duration-150"
                style={{ opacity, marginRight: '0.26em' }}
              >
                {item.word}
              </span>
            );
          })}
        </p>

        <div
          className="mt-5 transition-all duration-300"
          style={{
            opacity: ctaOpacity,
            transform: `translateY(${(1 - ctaOpacity) * 12}px)`,
            pointerEvents: ctaOpacity > 0.2 ? 'auto' : 'none',
          }}
        >
          <Link
            href="/robot"
            className="inline-flex items-center gap-2.5 rounded-full px-7 py-3 text-sm font-bold no-underline transition-transform hover:-translate-y-0.5"
            style={{ background: 'var(--fg)', color: 'var(--bg)' }}
          >
            Quiero mi Bipo <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}
