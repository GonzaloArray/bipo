export const SITE_URL = 'https://bipo.com.ar';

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
  { id: 'grafito', name: 'Negro espacio', hex: '#1E2024', rim: '#32353C', dark: '#101114' },
  { id: 'celeste', name: 'Celeste cielo', hex: '#63B8F2', rim: '#8FD0FA', dark: '#3988C2' },
  { id: 'arena', name: 'Arena suave', hex: '#C8B088', rim: '#DCC7A2', dark: '#9B835C' },
  { id: 'rio', name: 'Azul mar', hex: '#1E344F', rim: '#314D70', dark: '#111F30' },
  { id: 'terracota', name: 'Naranja ladrillo', hex: '#C85B3C', rim: '#DF7859', dark: '#923B22' },
];

export const BUTTON_COLORS: ButtonColor[] = [
  { id: 'celeste', name: 'Celeste', hex: '#5EBDF7' },
  { id: 'sol', name: 'Amarillo sol', hex: '#F2A922' },
  { id: 'grafito', name: 'Negro', hex: '#1B1D21' },
  { id: 'hueso', name: 'Blanco', hex: '#EFECE4' },
  { id: 'coral', name: 'Coral', hex: '#E86144' },
];

export const EXPRESSIONS: ExpressionItem[] = [
  { id: 'reposo', label: 'Tranquilo', desc: 'Parpadea suave y te sigue con la mirada mientras jugás.' },
  { id: 'escucha', label: 'Escuchando', desc: 'Presta mucha atención cuando apretás su botón del costado.' },
  { id: 'pensando', label: 'Pensando', desc: 'Está buscando la mejor respuesta o inventando una historia.' },
  { id: 'feliz', label: 'Feliz', desc: 'Pone cara contenta cuando lo saludás o terminás un reto.' },
  { id: 'risa', label: 'Risa', desc: 'Se tienta de risa cerrando sus ojitos con vos.' },
  { id: 'cool', label: 'Canchero', desc: 'Modo relajado sobre tu escritorio.' },
  { id: 'carino', label: 'Cariño', desc: 'Te regala corazones cuando le decís algo lindo.' },
  { id: 'exito', label: '¡Lo logramos!', desc: 'Festeja con brillo cada vez que completás una misión.' },
];

export const SCREEN_MODES = [
  { id: 'ojos', label: 'Ojitos' },
  { id: 'habitos', label: 'Misiones' },
  { id: 'timer', label: 'Reloj de juego' },
  { id: 'clima', label: 'El clima' },
] as const;

export const EDITIONS: EditionItem[] = [
  {
    id: 'bipo-kit-pro',
    name: 'Caja de herramientas Bipo — Creá tu primer robot',
    short: 'El favorito · Para armar en casa',
    price: 99900,
    note: 'Trae todas las piecitas listas para encastrar, su casita del color que elijas, destornillador para chicos, cable y guía con dibujos paso a paso.',
  },
  {
    id: 'bipo-kit-mini',
    name: 'Kit Bipo Inicial — Tu primer paso en robótica',
    short: 'Súper fácil · Sin cables difíciles',
    price: 64900,
    note: 'Versión chiquita y económica con todo unido en una sola pieza, su casita de color, cable y guía con dibujos. Ideal para empezar hoy.',
  },
  {
    id: 'bipo-armado',
    name: 'Bipo Listo — Sacalo de la caja y jugá',
    short: 'Listo en 2 minutos',
    price: 149900,
    note: 'Llega ya armado y probado adentro de su caja de regalo, con cable incluido para enchufarlo y empezar a charlar al instante.',
  },
];

export const COMPONENTS_CATALOG: ComponentSku[] = [
  {
    id: 'comp-esp32s3',
    num: '01',
    category: 'core',
    coreKit: true,
    code: 'PIEZA-01',
    name: 'El cerebro de Bipo',
    specs: 'Piensa rápido · Se conecta al Wi-Fi de casa · Enchufe lateral',
    desc: 'Es la piecita inteligente que guarda los recuerdos de Bipo, entiende tus preguntas y hace que cobre vida.',
    price: 24900,
    tag: 'Principal',
  },
  {
    id: 'comp-st7789',
    num: '02',
    category: 'core',
    coreKit: true,
    code: 'PIEZA-02',
    name: 'La pantallita de sus ojitos',
    specs: 'Colores brillantes · Calza justo en la carita',
    desc: 'La ventanita donde Bipo parpadea, sonríe, se sorprende y te muestra cómo está el día.',
    price: 13900,
    tag: 'Principal',
  },
  {
    id: 'comp-inmp441',
    num: '03',
    category: 'core',
    coreKit: true,
    code: 'PIEZA-03',
    name: 'El oído de Bipo',
    specs: 'Escucha clarito · Ya viene listo para conectar',
    desc: 'Una piecita redonda chiquita para que Bipo escuche tus preguntas y cuentos desde tu escritorio.',
    price: 8500,
    tag: 'Listo para usar',
  },
  {
    id: 'comp-max98357',
    num: '04',
    category: 'core',
    coreKit: true,
    code: 'PIEZA-04',
    name: 'El potenciador de voz',
    specs: 'Sonido limpio · Ya viene listo para conectar',
    desc: 'Le da fuerza a la voz de Bipo para que se escuche clarito cuando te contesta o cuenta una historia.',
    price: 8900,
    tag: 'Listo para usar',
  },
  {
    id: 'comp-speaker',
    num: '05',
    category: 'core',
    coreKit: true,
    code: 'PIEZA-05',
    name: 'La boquita parlante',
    specs: 'Compacto · Calza detrás de los puntitos del frente',
    desc: 'El mini parlante por donde sale la voz de Bipo, sus risas y los sonidos de cada juego.',
    price: 7900,
    tag: 'Principal',
  },
  {
    id: 'comp-shell',
    num: '06',
    category: 'carcasa',
    coreKit: true,
    code: 'PIEZA-06',
    name: 'El cuerpito de Bipo + botón mágico',
    specs: 'Bordes suaves · Agujerito lateral para el cable · Hecho en Argentina',
    desc: 'Su casita de colores resistentes con 1 solo botón al costado para hablarle fácil.',
    price: 18900,
    tag: 'Hecho en AR',
  },
  {
    id: 'comp-proto',
    num: '07',
    category: 'prototipado',
    coreKit: false,
    code: 'EXTRA-07',
    name: 'Tablero de pruebas + cables de colores',
    specs: 'Cables listos para enchufar y desenchufar jugando',
    desc: 'Para experimentar sobre la mesa y probar cómo se conectan las piezas antes de cerrar tu Bipo.',
    price: 9500,
    tag: 'Para jugar',
  },
  {
    id: 'comp-mini-aio',
    num: '08',
    category: 'alternativa',
    coreKit: false,
    code: 'FACIL-08',
    name: 'Corazón Todo-en-Uno (sin cables)',
    specs: 'Cerebro, ojitos, oído y voz juntos en una sola pieza',
    desc: 'La forma más rápida y económica de armar tu primer robot: ponés esta pieza adentro de la casita y listo.',
    price: 34900,
    tag: 'Súper fácil',
  },
  {
    id: 'comp-tools',
    num: '09',
    category: 'herramientas',
    coreKit: false,
    code: 'TALLER-09',
    name: 'Set de herramientas de inventor',
    specs: 'Para armar proyectos nuevos en casa con un grande',
    desc: 'Herramientas extras para familias curiosas que quieren seguir inventando robots después de Bipo.',
    price: 42900,
    tag: 'Para grandes',
  },
];

export const PINOUT_GROUPS = [
  {
    title: 'Ojitos (Pantalla ST7789)',
    supply: '3.3V',
    partId: 'comp-st7789',
    rows: [
      ['SDA / MOSI', 'GPIO 8'],
      ['SCL / CLK', 'GPIO 9'],
      ['CS (opcional)', 'GPIO 11'],
      ['DC', 'GPIO 12'],
      ['RES / RST', 'GPIO 13'],
      ['BLK (luz)', 'GPIO 10'],
      ['VCC / GND', '3V3 / GND'],
    ],
  },
  {
    title: 'Oído (Micrófono INMP441)',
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
    title: 'Voz (Amplificador MAX98357A)',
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
    title: 'Botón mágico + Cable del costado',
    supply: 'GND / 5V',
    partId: 'comp-shell',
    rows: [
      ['Botón único (Hablar / Tocar)', 'GPIO 0 a GND'],
      ['Enchufe escondido izquierdo', 'Cable USB-C de datos'],
      ['Luz de estado', 'GPIO 48'],
    ],
  },
];

export const BUILD_STEPS = [
  {
    id: 's1',
    title: 'Abrí tu caja de herramientas sobre la mesa',
    desc: 'Sacá cada piecita de su lugar y mirá qué hace cada una: el cerebro, los ojitos, el oído, la voz y el botón mágico.',
  },
  {
    id: 's2',
    title: 'Despertá los ojitos de Bipo',
    desc: 'Conectá los cables de colores entre el cerebro y la pantallita siguiendo los dibujos de tu guía.',
  },
  {
    id: 's3',
    title: 'Sumá su oído y su voz',
    desc: 'Conectá el micrófono chiquito y el parlante para que Bipo te escuche clarito y pueda contestarte.',
  },
  {
    id: 's4',
    title: 'Colocá el botón mágico del costado',
    desc: 'Acomodá el botón celeste en la pared derecha: con un solo toque Bipo te presta atención y juega con vos.',
  },
  {
    id: 's5',
    title: 'Cerrá su casita de colores',
    desc: 'Guardá cada pieza en su huequito adentro del cuerpito y ajustá los 4 tornillitos con el destornillador del kit.',
  },
  {
    id: 's6',
    title: '¡Enchufalo y elegí cómo se llama!',
    desc: 'Conectá el cable en el agujerito del costado, abrí Bipo Center para darle nombre y voz, ¡y empezá a charlar!',
  },
];

export const FAQS = [
  {
    q: '¿Desde qué edad se puede armar y jugar con Bipo?',
    a: 'Desde los 8 años ya pueden armarlo solos siguiendo la guía con dibujos; desde los 6 años es un plan hermoso para armarlo en equipo con mamá o papá. Y si elegís Bipo Listo, lo sacan de la caja y juegan al instante.',
  },
  {
    q: '¿Hace falta saber de robótica o compus para armarlo?',
    a: '¡Para nada! Todo está pensado en lenguaje simple, sin cosas complicadas ni peligrosas. Abrís la caja de herramientas, seguís los 6 pasos y en menos de una hora ya tienen su propio robot hablando.',
  },
  {
    q: '¿Es seguro para chicos? ¿Tiene cámara o redes sociales?',
    a: 'Es 100% seguro: no tiene cámara, no tiene redes sociales ni videos que distraen, y solo escucha cuando apretás su botón del costado.',
  },
  {
    q: '¿A qué se puede jugar con Bipo todos los días?',
    a: 'Le podés preguntar sobre dinosaurios, planetas, animales o tareas del cole, pedirle que invente cuentos antes de dormir, practicar las tablas jugando o ver sus gestos y caritas en el escritorio.',
  },
  {
    q: '¿Cuánto sale y cómo llega a casa en Argentina?',
    a: 'Hay opciones desde $64.900 (Kit Inicial) hasta $149.900 (Bipo Listo para regalar). Llega a cualquier punto de Argentina por Correo Argentino o Andreani.',
  },
];

export function formatARS(value: number): string {
  return '$' + Math.round(value).toLocaleString('es-AR');
}
