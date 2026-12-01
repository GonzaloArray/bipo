import Link from 'next/link';
import { BipoCenterStage } from '@/components/BipoCenterStage';
import { JsonLd } from '@/components/JsonLd';
import { PackagingKitShowcase } from '@/components/PackagingKitShowcase';
import { Reveal } from '@/components/Reveal';
import { FAQS, SITE_URL } from '@/lib/catalog';

const SQUARE_CARDS = [
  {
    num: '01',
    href: '/robot',
    title: 'Elegí sus colores',
    subtitle: '¡Hacelo tuyo!',
    desc: 'Combiná el color de su casita y de su botón mágico, probá sus caras graciosas y elegí si lo querés en caja para armar o ya listo.',
    cta: 'Elegir mi Bipo',
    img: '/images/card-bipo.png',
    alt: 'Bipo armado en blanco con botón celeste y cable escondido al costado',
    bg: 'var(--rio)',
    fg: 'var(--rio-fg)',
    arrowBg: '#6cc8ff',
    arrowFg: '#0b141c',
  },
  {
    num: '02',
    href: '/piezas',
    title: 'Conocé sus piecitas',
    subtitle: 'Sin secretos',
    desc: 'Ves qué tiene adentro de verdad: su cerebro, sus ojitos, su oído y su voz. Y si se pierde una piecita, se consigue suelta.',
    cta: 'Ver todas las piezas',
    img: '/images/card-piezas.png',
    alt: 'Todas las piezas internas de Bipo abiertas en 3D',
    bg: '#111216',
    fg: '#f5f3ee',
    arrowBg: '#6cc8ff',
    arrowFg: '#0b141c',
  },
  {
    num: '03',
    href: '/armar',
    title: 'Armalo en 6 pasos',
    subtitle: 'Guía con dibujos',
    desc: 'Explicado bien fácil para chicos y familias, aunque sea la primera vez que armás un robot. También podés imprimir su casita en 3D.',
    cta: 'Ver los 6 pasos',
    img: '/images/card-armar.png',
    alt: 'Bipo celeste sonriendo feliz después de armarlo en casa',
    bg: 'var(--surface)',
    fg: 'var(--fg)',
    arrowBg: 'var(--fg)',
    arrowFg: 'var(--bg)',
  },
  {
    num: '04',
    href: '/center',
    title: 'Elegí su voz y nombre',
    subtitle: 'Enchufalo y jugá',
    desc: 'Conectás su cable en el agujerito del costado, le ponés el nombre que quieras y probás cómo contesta tus preguntas.',
    cta: 'Probar cómo habla',
    img: '/images/card-center.png',
    alt: 'Bipo escuchando atentamente con ondas de voz',
    bg: 'var(--kraft)',
    fg: 'var(--kraft-fg)',
    arrowBg: '#14120e',
    arrowFg: '#f5f3ee',
  },
];

const PARENT_PILLARS = [
  {
    num: '01 · SÚPER FÁCIL',
    title: 'Cualquiera puede crear su robot.',
    desc: 'No hace falta saber nada antes de empezar. Abrís la caja de herramientas, seguís los 6 pasos simples y ves cómo cobra vida en tus manos.',
  },
  {
    num: '02 · JUEGO SANO',
    title: 'Pura curiosidad, sin redes ni cámara.',
    desc: 'Nada de pantallas adictivas ni videos infinitos. Solo charlas divertidas, cuentos, juegos y preguntas sobre el mundo.',
  },
  {
    num: '03 · HECHO EN ARGENTINA',
    title: 'Accesible y con ayuda de verdad.',
    desc: 'Kits desde $64.900, repuestos locales si alguna vez necesitás cambiar una piecita y envíos a todo el país.',
  },
];

export default function HomePage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#organization`,
        name: 'Bipo Argentina',
        url: SITE_URL,
        logo: `${SITE_URL}/images/card-bipo.png`,
        areaServed: { '@type': 'Country', name: 'Argentina' },
      },
      {
        '@type': 'Product',
        name: 'Bipo — Kit de herramientas para crear tu primer robot con IA (Argentina)',
        description:
          'El primer kit de herramientas para crear un robot real con inteligencia artificial en casa, pensado para que chicos y padres armen juntos sin saber electrónica.',
        image: [
          `${SITE_URL}/images/packaging-kit-box.jpg`,
          `${SITE_URL}/images/card-bipo.png`,
          `${SITE_URL}/images/card-piezas.png`,
        ],
        brand: { '@type': 'Brand', name: 'Bipo' },
        countryOfOrigin: 'AR',
        offers: {
          '@type': 'AggregateOffer',
          priceCurrency: 'ARS',
          lowPrice: '64900',
          highPrice: '149900',
          offerCount: '3',
          availability: 'https://schema.org/InStock',
        },
      },
      {
        '@type': 'FAQPage',
        mainEntity: FAQS.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
    ],
  };

  return (
    <>
      <JsonLd data={jsonLd} />

      {/* 1. GROUNDED 3D BIPO HERO — SPEAKS DIRECTLY TO PARENTS */}
      <BipoCenterStage />

      {/* 2. PACKAGING SHOWCASE — KIT DE HERRAMIENTAS PARA CREAR TU PRIMER ROBOT */}
      <PackagingKitShowcase />

      {/* 3. FULL-BLEED W-100 FLUSH-JOINED SQUARE CARDS */}
      <section className="w-full" aria-label="Conocé cómo funciona Bipo">
        <div className="square-wall">
          {SQUARE_CARDS.map((card) => (
            <Link
              key={card.href}
              href={card.href}
              className="square-tile"
              style={{ background: card.bg, color: card.fg }}
            >
              <div className="square-tile-media">
                <img src={card.img} alt={card.alt} />
                <span
                  className="font-mono-tech absolute top-3.5 left-4 px-2 py-0.5 text-[11px] font-bold tracking-widest"
                  style={{ background: 'rgba(11,12,14,0.68)', color: '#f5f3ee' }}
                >
                  {card.num}
                </span>
              </div>

              <div className="square-tile-body">
                <span className="font-mono-tech text-[10px] uppercase tracking-wider opacity-70">
                  {card.subtitle}
                </span>
                <h2 className="font-display m-0 text-2xl font-extrabold tracking-tight">{card.title}</h2>
                <p className="m-0 mb-2 text-xs leading-relaxed opacity-85">{card.desc}</p>
                <span className="mt-auto inline-flex items-center gap-2.5 text-xs font-semibold">
                  {card.cta}
                  <span
                    className="circle-arrow inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-transform"
                    style={{ background: card.arrowBg, color: card.arrowFg }}
                  >
                    →
                  </span>
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. WHY PARENTS CHOOSE BIPO — CLEAN 3-COLUMN TRUST STRIP */}
      <section className="border-b py-20" style={{ borderColor: 'var(--border)', background: 'var(--bg-2)' }}>
        <div className="bipo-container">
          <Reveal className="mb-12 max-w-2xl">
            <span className="font-mono-tech mb-2 block text-xs uppercase tracking-widest" style={{ color: 'var(--accent)' }}>
              Aprender sin barreras
            </span>
            <h2 className="font-display m-0 text-3xl font-extrabold leading-[1.08] tracking-tight sm:text-4xl">
              La robótica y la IA no tienen que ser caras ni difíciles.
            </h2>
          </Reveal>

          <Reveal delay={80}>
            <div className="swiss-grid">
              {PARENT_PILLARS.map((p) => (
                <article key={p.num} className="swiss-cell">
                  <span className="font-mono-tech mb-4 text-[11px] uppercase tracking-widest" style={{ color: 'var(--accent)' }}>
                    {p.num}
                  </span>
                  <h3 className="font-display m-0 mb-2 text-xl font-extrabold">{p.title}</h3>
                  <p className="m-0 text-sm leading-relaxed" style={{ color: 'var(--fg-muted)' }}>
                    {p.desc}
                  </p>
                </article>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* 4. PARENT-FIRST FAQ */}
      <section className="py-20" style={{ background: 'var(--bg)' }}>
        <div className="bipo-container grid items-start gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <Reveal>
            <span className="font-mono-tech mb-3 block text-xs uppercase tracking-widest" style={{ color: 'var(--accent)' }}>
              Dudas de madres y padres
            </span>
            <h2 className="font-display m-0 mb-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Todo claro antes de elegir.
            </h2>
            <p className="m-0 text-sm leading-relaxed" style={{ color: 'var(--fg-muted)' }}>
              Si nunca armaron un robot en casa, no pasa nada: Bipo está pensado para que lo
              disfruten sin estrés desde el minuto uno.
            </p>
          </Reveal>

          <Reveal delay={90}>
            <div>
              {FAQS.map((f) => (
                <details key={f.q} className="faq-row">
                  <summary>{f.q}</summary>
                  <p className="m-0 mt-3 text-sm leading-relaxed" style={{ color: 'var(--fg-muted)' }}>
                    {f.a}
                  </p>
                </details>
              ))}
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
