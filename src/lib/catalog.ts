export const SITE_URL = 'https://bipo.com.ar';

export const MAX_ITEM_QTY = 20;
export const MAX_CART_LINES = 25;
export const FREE_SHIPPING_THRESHOLD = 60000;

export interface ShellColor {
  id: string;
  name: string;
  hex: string;
  rim: string;
  dark: string;
}

export interface ButtonColor {
  id: string;
  name: string;
  hex: string;
}

export interface ExpressionItem {
  id: string;
  label: string;
  desc: string;
}

export interface EditionItem {
  id: string;
  name: string;
  short: string;
  price: number;
  note: string;
}

export interface ComponentSku {
  id: string;
  num: string;
  category: 'core' | 'carcasa' | 'prototipado' | 'alternativa' | 'herramientas';
  coreKit: boolean;
  code: string;
  name: string;
  specs: string;
  desc: string;
  price: number;
  tag: string;
}

export const SHELL_COLORS: ShellColor[] = [
  { id: 'hueso', name: 'Blanco nube', hex: '#EDE9E0', rim: '#FAF8F3', dark: '#C6C0B3' },
  { id: 'grafito', name: 'Negro grafito', hex: '#1E2024', rim: '#32353C', dark: '#101114' },
  { id: 'celeste', name: 'Celeste cielo', hex: '#63B8F2', rim: '#8FD0FA', dark: '#3988C2' },
  { id: 'arena', name: 'Arena mate', hex: '#C8B088', rim: '#DCC7A2', dark: '#9B835C' },
  { id: 'rio', name: 'Azul río', hex: '#1E344F', rim: '#314D70', dark: '#111F30' },
  { id: 'terracota', name: 'Terracota', hex: '#C85B3C', rim: '#DF7859', dark: '#923B22' },
];

export const BUTTON_COLORS: ButtonColor[] = [
  { id: 'celeste', name: 'Celeste', hex: '#5EBDF7' },
  { id: 'sol', name: 'Amarillo sol', hex: '#F2A922' },
  { id: 'grafito', name: 'Grafito', hex: '#1B1D21' },
  { id: 'hueso', name: 'Blanco', hex: '#EFECE4' },
  { id: 'coral', name: 'Coral', hex: '#E86144' },
];

export const EXPRESSIONS: ExpressionItem[] = [
  { id: 'reposo', label: 'En reposo', desc: 'Parpadea con naturalidad y acompaña en el escritorio.' },
  { id: 'escucha', label: 'Escuchando', desc: 'Presta atención únicamente cuando se presiona el botón lateral.' },
  { id: 'pensando', label: 'Pensando', desc: 'Procesa la pregunta o prepara una explicación paso a paso.' },
  { id: 'feliz', label: 'Feliz', desc: 'Reacciona con entusiasmo ante saludos y logros.' },
  { id: 'risa', label: 'Risa', desc: 'Responde con humor y expresiones animadas mientras juegan.' },
  { id: 'cool', label: 'Relajado', desc: 'Modo tranquilo sobre la mesa de estudio.' },
  { id: 'carino', label: 'Afecto', desc: 'Expresión cálida para cuentos, juegos y charlas en familia.' },
  { id: 'exito', label: '¡Logrado!', desc: 'Celebra cada desafío completado o respuesta correcta.' },
];

export const SCREEN_MODES = [
  { id: 'ojos', label: 'Expresiones' },
  { id: 'habitos', label: 'Hábitos y retos' },
  { id: 'timer', label: 'Temporizador' },
  { id: 'clima', label: 'Clima' },
] as const;

export const EDITIONS: EditionItem[] = [
  {
    id: 'bipo-kit-pro',
    name: 'Kit Completo Bipo — Armá tu primer robot con IA',
    short: 'El más elegido · Juego didáctico completo',
    price: 99900,
    note: 'Incluye todos los módulos electrónicos listos para encastrar sin soldar, carcasa del color elegido, botón lateral, destornillador, cable USB-C y guía ilustrada paso a paso.',
  },
  {
    id: 'bipo-kit-mini',
    name: 'Kit Bipo Inicial — Primer paso en robótica e IA',
    short: 'Armado rápido · Todo integrado',
    price: 64900,
    note: 'Versión compacta y accesible con placa todo-en-uno sin cableado complejo, carcasa a elección, cable USB-C y guía ilustrada. Ideal para empezar hoy.',
  },
  {
    id: 'bipo-armado',
    name: 'Bipo Armado — Listo para usar y regalar',
    short: 'Listo en 2 minutos · Regalo ideal',
    price: 149900,
    note: 'Llega ensamblado, probado y en caja de presentación, con cable USB-C incluido para conectarlo al Wi-Fi y empezar a interactuar al instante.',
  },
];

export const COMPONENTS_CATALOG: ComponentSku[] = [
  {
    id: 'comp-esp32s3',
    num: '01',
    category: 'core',
    coreKit: true,
    code: 'MOD-01',
    name: 'Módulo Cerebro IA (ESP32-S3)',
    specs: 'Wi-Fi integrado · Memoria ampliada · Puerto USB-C lateral',
    desc: 'El procesador principal de Bipo: gestiona la voz, se conecta al Wi-Fi de casa y da vida a las respuestas con inteligencia artificial.',
    price: 24900,
    tag: 'Esencial',
  },
  {
    id: 'comp-st7789',
    num: '02',
    category: 'core',
    coreKit: true,
    code: 'MOD-02',
    name: 'Pantalla de expresiones (IPS 1.3")',
    specs: 'Color nítido 240×240 · Calce exacto en el frente',
    desc: 'Muestra la mirada animada de Bipo, sus gestos, temporizador y modos didácticos sin pantallas adictivas ni redes.',
    price: 13900,
    tag: 'Esencial',
  },
  {
    id: 'comp-inmp441',
    num: '03',
    category: 'core',
    coreKit: true,
    code: 'MOD-03',
    name: 'Módulo Micrófono digital',
    specs: 'Captura de voz clara · Listo para conectar',
    desc: 'Permite que Bipo escuche preguntas, tareas e historias con nitidez, activándose solo al presionar el botón físico.',
    price: 8500,
    tag: 'Plug & play',
  },
  {
    id: 'comp-max98357',
    num: '04',
    category: 'core',
    coreKit: true,
    code: 'MOD-04',
    name: 'Módulo Amplificador de voz',
    specs: 'Audio limpio 3W · Listo para conectar',
    desc: 'Potencia el sonido digital para que la voz de Bipo se escuche clara y natural en cualquier habitación.',
    price: 8900,
    tag: 'Plug & play',
  },
  {
    id: 'comp-speaker',
    num: '05',
    category: 'core',
    coreKit: true,
    code: 'MOD-05',
    name: 'Parlante compacto (4Ω 3W)',
    specs: 'Formato mini · Calce interno detrás de la rejilla',
    desc: 'Emite las respuestas, cuentos, explicaciones educativas y sonidos interactivos de cada actividad.',
    price: 7900,
    tag: 'Esencial',
  },
  {
    id: 'comp-shell',
    num: '06',
    category: 'carcasa',
    coreKit: true,
    code: 'CAR-06',
    name: 'Carcasa Bipo + botón lateral',
    specs: 'Bordes redondeados · Acceso USB-C lateral · Hecha en Argentina',
    desc: 'Estructura resistente impresa en 3D con terminación suave y un único botón físico lateral para interactuar con facilidad.',
    price: 18900,
    tag: 'Hecho en AR',
  },
  {
    id: 'comp-proto',
    num: '07',
    category: 'prototipado',
    coreKit: false,
    code: 'EXT-07',
    name: 'Base de pruebas + cables de colores',
    specs: 'Conexión sin soldadura · Ideal para experimentar',
    desc: 'Permite armar y probar el circuito sobre la mesa antes de cerrar el robot, entendiendo cómo trabaja cada pieza.',
    price: 9500,
    tag: 'Didáctico',
  },
  {
    id: 'comp-mini-aio',
    num: '08',
    category: 'alternativa',
    coreKit: false,
    code: 'AIO-08',
    name: 'Módulo Todo-en-Uno (sin cables)',
    specs: 'Cerebro, pantalla, micrófono y audio en una sola placa',
    desc: 'La alternativa más rápida y económica para armar tu primer robot con IA: se encastra en la carcasa y queda listo.',
    price: 34900,
    tag: 'Armado rápido',
  },
  {
    id: 'comp-tools',
    num: '09',
    category: 'herramientas',
    coreKit: false,
    code: 'TAL-09',
    name: 'Set de herramientas de taller',
    specs: 'Para acompañar nuevos proyectos en casa o en el aula',
    desc: 'Herramientas adicionales pensadas para familias, docentes y entusiastas que quieran seguir creando proyectos de robótica.',
    price: 42900,
    tag: 'Taller',
  },
];

export const CORE_KIT_COMPONENTS = COMPONENTS_CATALOG.filter((c) => c.coreKit);
export const CORE_KIT_SUBTOTAL = CORE_KIT_COMPONENTS.reduce((sum, c) => sum + c.price, 0);
export const CORE_KIT_DISCOUNT = Math.round(CORE_KIT_SUBTOTAL * 0.1);
export const CORE_KIT_FINAL_PRICE = CORE_KIT_SUBTOTAL - CORE_KIT_DISCOUNT;

export interface ResolvedCatalogSku {
  id: string;
  name: string;
  meta: string;
  price: number;
  isCore: boolean;
}

const EDITION_PREFIXES = EDITIONS.map((e) => e.id).sort((a, b) => b.length - a.length);

/**
 * Single source of truth for resolving any cart SKU (component, base edition, or configured edition+colors)
 * shared by both the browser cart and the server-side Mercado Pago checkout route.
 */
export function resolveCatalogSku(rawId: string): ResolvedCatalogSku | null {
  if (typeof rawId !== 'string' || !rawId.trim()) return null;

  const comp = COMPONENTS_CATALOG.find((c) => c.id === rawId);
  if (comp) {
    return {
      id: comp.id,
      name: comp.name,
      meta: comp.specs,
      price: comp.price,
      isCore: comp.coreKit,
    };
  }

  for (const prefix of EDITION_PREFIXES) {
    if (rawId === prefix) {
      const ed = EDITIONS.find((e) => e.id === prefix)!;
      return {
        id: ed.id,
        name: ed.name,
        meta: ed.short,
        price: ed.price,
        isCore: false,
      };
    }
    if (rawId.startsWith(`${prefix}-`)) {
      const rest = rawId.slice(prefix.length + 1);
      const parts = rest.split('-');
      if (parts.length !== 2) return null;
      const [shellId, btnId] = parts;
      const shell = SHELL_COLORS.find((s) => s.id === shellId);
      const btn = BUTTON_COLORS.find((b) => b.id === btnId);
      if (!shell || !btn) return null;
      const ed = EDITIONS.find((e) => e.id === prefix)!;
      return {
        id: rawId,
        name: ed.name,
        meta: `Carcasa ${shell.name} · Botón ${btn.name}`,
        price: ed.price,
        isCore: false,
      };
    }
  }

  return null;
}

export interface NormalizedCartItem {
  id: string;
  name: string;
  meta: string;
  price: number;
  qty: number;
}

/**
 * Sanitizes and re-hydrates cart items from localStorage or user actions against the live catalog.
 * Drops unknown/corrupted SKUs, refreshes stale titles/prices, merges duplicates, and clamps qty to 1..MAX_ITEM_QTY.
 */
export function sanitizeCartItems(raw: unknown): NormalizedCartItem[] {
  if (!Array.isArray(raw)) return [];
  const byId = new Map<string, NormalizedCartItem>();

  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') continue;
    const candidate = entry as { id?: unknown; qty?: unknown };
    if (typeof candidate.id !== 'string') continue;
    const resolved = resolveCatalogSku(candidate.id);
    if (!resolved) continue;

    const rawQty = Number(candidate.qty);
    const qty = Number.isFinite(rawQty) ? Math.floor(rawQty) : 1;
    if (qty <= 0) continue;

    const existing = byId.get(resolved.id);
    if (existing) {
      existing.qty = Math.min(MAX_ITEM_QTY, existing.qty + qty);
    } else if (byId.size < MAX_CART_LINES) {
      byId.set(resolved.id, {
        id: resolved.id,
        name: resolved.name,
        meta: resolved.meta,
        price: resolved.price,
        qty: Math.min(MAX_ITEM_QTY, qty),
      });
    }
  }

  return Array.from(byId.values());
}

export const PINOUT_GROUPS = [
  {
    title: 'Pantalla de expresiones (ST7789)',
    supply: '3.3V',
    partId: 'comp-st7789',
    rows: [
      ['SDA / MOSI', 'GPIO 8'],
      ['SCL / CLK', 'GPIO 9'],
      ['CS (opcional)', 'GPIO 11'],
      ['DC', 'GPIO 12'],
      ['RES / RST', 'GPIO 13'],
      ['BLK (iluminación)', 'GPIO 10'],
      ['VCC / GND', '3V3 / GND'],
    ],
  },
  {
    title: 'Micrófono digital (INMP441)',
    supply: '3.3V',
    partId: 'comp-inmp441',
    rows: [
      ['SCK', 'GPIO 42'],
      ['WS', 'GPIO 40'],
      ['SD', 'GPIO 41'],
      ['L/R', 'GND'],
      ['VDD / GND', '3V3 / GND'],
    ],
  },
  {
    title: 'Amplificador de audio (MAX98357A)',
    supply: '5V',
    partId: 'comp-max98357',
    rows: [
      ['BCLK', 'GPIO 47'],
      ['LRC', 'GPIO 48'],
      ['DIN', 'GPIO 21'],
      ['VIN / GND', '5V / GND'],
      ['+ / −', 'Parlante 4Ω 3W'],
    ],
  },
  {
    title: 'Botón lateral + Puerto USB-C',
    supply: 'GND / 5V',
    partId: 'comp-shell',
    rows: [
      ['Botón único (Hablar / Interactuar)', 'GPIO 0 a GND'],
      ['Puerto lateral izquierdo embutido', 'Cable USB-C de datos'],
      ['LED de estado', 'GPIO 48'],
    ],
  },
];

export const BUILD_STEPS = [
  {
    id: 's1',
    title: 'Abrí el kit y reconocé cada módulo',
    desc: 'Ordená las piezas sobre la mesa y conocé el rol de cada una: cerebro IA, pantalla, micrófono, audio y botón lateral.',
  },
  {
    id: 's2',
    title: 'Conectá la pantalla de expresiones',
    desc: 'Uní los cables de colores entre el módulo cerebro y la pantalla siguiendo el mapa ilustrado paso a paso.',
  },
  {
    id: 's3',
    title: 'Sumá el micrófono y el parlante',
    desc: 'Conectá el módulo de voz y el parlante para que el robot escuche preguntas con claridad y responda en voz alta.',
  },
  {
    id: 's4',
    title: 'Colocá el botón lateral único',
    desc: 'Encastrá el botón en el lateral derecho: funciona como pulsador físico para hablar solo cuando se presiona.',
  },
  {
    id: 's5',
    title: 'Cerrá la carcasa con el destornillador',
    desc: 'Ubicá cada módulo en su soporte interno dentro de la carcasa y fijá los 4 tornillos incluidos en el kit.',
  },
  {
    id: 's6',
    title: 'Conectalo por USB-C y personalizalo',
    desc: 'Enchufá el cable USB-C, abrí Bipo Center para elegir nombre, edad y reglas de uso, ¡y empezá a conversar!',
  },
];

export const FAQS = [
  {
    q: '¿Para qué edades está pensado Bipo?',
    a: 'Como juego didáctico, desde los 8 años pueden armarlo de forma autónoma siguiendo la guía ilustrada; entre los 6 y 8 años es una actividad ideal para armar en equipo con mamá, papá o un adulto. También es muy elegido por jóvenes y adultos que quieren armar su primer robot con IA. Y con la opción Bipo Armado, sale de la caja listo para usar.',
  },
  {
    q: '¿Necesito saber de electrónica o programación para armarlo?',
    a: 'No hace falta ningún conocimiento previo. Todo el kit está diseñado sin soldaduras ni pasos complejos: incluye guía ilustrada paso a paso, mapa imprimible y acompañamiento claro para terminarlo en menos de una hora.',
  },
  {
    q: '¿Es seguro para chicos? ¿Tiene cámara o acceso a redes sociales?',
    a: 'Sí, está diseñado desde cero para la tranquilidad de las familias: no tiene cámara, no tiene redes sociales ni videos adictivos, cuenta con modo descanso nocturno y el micrófono solo escucha mientras se mantiene apretado el botón físico lateral.',
  },
  {
    q: '¿Qué aprenden y cómo se usa todos los días?',
    a: 'Primero aprenden cómo funciona un robot real armándolo con sus propias manos. Después lo usan a diario para hacer preguntas de ciencia, historia o tareas escolares, inventar cuentos, practicar tablas e idiomas o usar el temporizador de estudio.',
  },
  {
    q: '¿Cuánto sale y cómo son los pagos y envíos en Argentina?',
    a: 'Los kits van desde $64.900 (Kit Inicial) hasta $149.900 (Bipo Armado), con envío gratis en pedidos desde $60.000 a todo el país por Correo Argentino o Andreani. Podés pagar online con Mercado Pago (tarjeta, débito, cuotas o dinero en cuenta).',
  },
];

export function formatARS(value: number): string {
  return '$' + Math.round(value).toLocaleString('es-AR');
}
