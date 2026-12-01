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

export interface SumanosPreset {
  id: string;
  name: string;
  role: string;
  prompt: string;
  screenLine: string;
  reply: string;
}

export const SHELL_COLORS: ShellColor[] = [
  { id: 'hueso', name: 'Blanco hueso', hex: '#EDE9E0', rim: '#FAF8F3', dark: '#C6C0B3' },
  { id: 'grafito', name: 'Grafito mate', hex: '#1E2024', rim: '#32353C', dark: '#101114' },
  { id: 'celeste', name: 'Celeste argentino', hex: '#63B8F2', rim: '#8FD0FA', dark: '#3988C2' },
  { id: 'arena', name: 'Arena kraft', hex: '#C8B088', rim: '#DCC7A2', dark: '#9B835C' },
  { id: 'rio', name: 'Azul río', hex: '#1E344F', rim: '#314D70', dark: '#111F30' },
  { id: 'terracota', name: 'Terracota', hex: '#C85B3C', rim: '#DF7859', dark: '#923B22' },
];

export const BUTTON_COLORS: ButtonColor[] = [
  { id: 'celeste', name: 'Celeste', hex: '#5EBDF7' },
  { id: 'sol', name: 'Ámbar Sol', hex: '#F2A922' },
  { id: 'grafito', name: 'Grafito', hex: '#1B1D21' },
  { id: 'hueso', name: 'Hueso', hex: '#EFECE4' },
  { id: 'coral', name: 'Coral', hex: '#E86144' },
];

export const EXPRESSIONS: ExpressionItem[] = [
  { id: 'reposo', label: 'Reposo', desc: 'Ojos suaves, microparpadeo natural y seguimiento del cursor.' },
  { id: 'escucha', label: 'Escucha', desc: 'Pulso de voz activo al presionar el botón único lateral.' },
  { id: 'pensando', label: 'Pensando', desc: 'Procesando tu pregunta con inteligencia artificial.' },
  { id: 'feliz', label: 'Feliz', desc: 'Gesto cálido al completar un hábito o saludarte.' },
  { id: 'risa', label: 'Risa', desc: 'Ojos cerrados > < celebrando con vos.' },
  { id: 'cool', label: 'Cool', desc: 'Modo tranquilo sobre el escritorio.' },
  { id: 'carino', label: 'Cariño', desc: 'Corazones en pantalla cuando le agradecés.' },
  { id: 'exito', label: 'Éxito', desc: 'Confirmación luminosa al cerrar un bloque de enfoque.' },
];

export const SCREEN_MODES = [
  { id: 'ojos', label: 'Ojos' },
  { id: 'habitos', label: 'Hábitos' },
  { id: 'timer', label: 'Modo juego' },
  { id: 'clima', label: 'Clima AR' },
] as const;

export const EDITIONS: EditionItem[] = [
  {
    id: 'bipo-kit-pro',
    name: 'Kit de Herramientas Bipo — Creá tu primer robot',
    short: 'Recomendado · Para armar en casa',
    price: 99900,
    note: 'Caja kraft completa con las 6 piezas reales pre-soldadas, carcasa 3D del color que elijas, destornillador, cable USB-C trenzado y guía visual paso a paso.',
  },
  {
    id: 'bipo-kit-mini',
    name: 'Kit Bipo Inicial — Primer robot sin soldadura',
    short: 'Accesible · Cero soldadura',
    price: 64900,
    note: 'Versión compacta en caja de herramientas con placa integrada, carcasa 3D, cable USB-C y guía ilustrada. Ideal para empezar sin gastar de más.',
  },
  {
    id: 'bipo-armado',
    name: 'Bipo Armado — Listo para regalar y prender',
    short: 'Listo en 2 minutos',
    price: 149900,
    note: 'Llega armado y probado dentro de su caja kraft de regalo, con cable USB-C trenzado, guía para padres y soporte directo en Argentina.',
  },
];

export const COMPONENTS_CATALOG: ComponentSku[] = [
  {
    id: 'comp-esp32s3',
    num: '01',
    category: 'core',
    coreKit: true,
    code: 'BIP-01',
    name: 'ESP32-S3 DevKitC-1 N16R8',
    specs: '16 MB Flash · 8 MB Octal PSRAM · USB-C · Wi-Fi + BLE 5',
    desc: 'El cerebro necesario para audio Opus, wake word offline y pantalla 240×240 sin cortes de memoria.',
    price: 24900,
    tag: 'Esencial',
  },
  {
    id: 'comp-st7789',
    num: '02',
    category: 'core',
    coreKit: true,
    code: 'BIP-02',
    name: 'Pantalla IPS 1.3" 240×240 ST7789',
    specs: 'IPS 65K colores · SPI 7 pines · 3.3V · Calce al ras',
    desc: 'Display cuadrado de alto contraste que encastra limpio en el frente de la cajita Bipo.',
    price: 13900,
    tag: 'Esencial',
  },
  {
    id: 'comp-inmp441',
    num: '03',
    category: 'core',
    coreKit: true,
    code: 'BIP-03',
    name: 'Micrófono Digital I2S INMP441',
    specs: 'MEMS 24-bit omnidireccional · Pines soldados · 3.3V',
    desc: 'Captura de voz clara a distancia de escritorio. Entregado con pines ya soldados y testeado.',
    price: 8500,
    tag: 'Pines soldados',
  },
  {
    id: 'comp-max98357',
    num: '04',
    category: 'core',
    coreKit: true,
    code: 'BIP-04',
    name: 'Amplificador I2S MAX98357A 3W',
    specs: 'Clase D digital · 5V · Pines soldados + bornera',
    desc: 'Salida de audio limpia directa del bus I2S sin ruido analógico.',
    price: 8900,
    tag: 'Pines soldados',
  },
  {
    id: 'comp-speaker',
    num: '05',
    category: 'core',
    coreKit: true,
    code: 'BIP-05',
    name: 'Parlante Compacto 4Ω 3W',
    specs: '35 × 25 mm · Caja acústica cerrada · Cable listo',
    desc: 'Calce exacto dentro de la cajita de 68 × 54 × 28 mm con voz nítida.',
    price: 7900,
    tag: 'Esencial',
  },
  {
    id: 'comp-shell',
    num: '06',
    category: 'carcasa',
    coreKit: true,
    code: 'ARG-06',
    name: 'Carcasa Cajita BIPO 3D (PLA+) + Botón único',
    specs: '68 × 54 × 28 mm · Oreja USB-C lateral · Impresa en Argentina',
    desc: 'Impresa en PLA+ mate nacional con oreja lateral para USB-C y 1 solo botón táctil al ras.',
    price: 18900,
    tag: 'Ind. Argentina',
  },
  {
    id: 'comp-proto',
    num: '07',
    category: 'prototipado',
    coreKit: false,
    code: 'LAB-07',
    name: 'Protoboard 830 + 80 Cables Dupont',
    specs: '40 Macho-Macho + 40 Macho-Hembra 20 cm',
    desc: 'Para armar y testear tu Bipo sobre el banco antes de cerrarlo en la carcasa.',
    price: 9500,
    tag: 'Prototipado',
  },
  {
    id: 'comp-mini-aio',
    num: '08',
    category: 'alternativa',
    coreKit: false,
    code: 'AIO-08',
    name: 'Placa Mini ESP32-S3 N16R8 + OLED + Parlante',
    specs: 'Todo integrado en 1 PCB (39×26 mm) · Cero soldadura',
    desc: 'Alternativa económica con OLED 0.96", micrófono MEMS y parlante ya soldados en placa.',
    price: 34900,
    tag: 'Sin soldar',
  },
  {
    id: 'comp-tools',
    num: '09',
    category: 'herramientas',
    coreKit: false,
    code: 'PRO-09',
    name: 'Pack Taller: Soldador 40W + Estaño + Alicate',
    specs: 'Soldador 40W + multímetro + desoldador + Eximetal 60/40 + alicate',
    desc: 'Kit de herramientas completo si arrancás desde cero.',
    price: 42900,
    tag: 'Taller',
  },
];

export const SUMANOS_PRESETS: SumanosPreset[] = [
  {
    id: 'ventas',
    name: 'Agente Ventas',
    role: 'Consultas y cierre',
    prompt: '«¿Cuántas ventas cerramos hoy?»',
    screenLine: 'Hoy: 14 leads y 4 ventas cerradas ($420k).',
    reply: 'Hoy entraron 14 consultas en tu agente de Sumanos y se cerraron 4 pedidos. ¿Querés que te resuma los pendientes?',
  },
  {
    id: 'ops',
    name: 'Agente Operaciones',
    role: 'Despachos y agenda',
    prompt: '«Repasame las entregas de mañana»',
    screenLine: 'Mañana: 6 despachos Andreani · Call 11:00 hs.',
    reply: 'Tenés 6 cajas listas para Andreani y una reunión de producto mañana a las 11:00.',
  },
  {
    id: 'personal',
    name: 'Agente Personal',
    role: 'Foco y recordatorios',
    prompt: '«Recordame revisar stock a las 18»',
    screenLine: 'Agendado 18:00 hs · Revisar stock ESP32-S3.',
    reply: 'Listo, guardado en tu agente personal de Sumanos. Te aviso a las 18:00 con alerta en pantalla.',
  },
];

export const PINOUT_GROUPS = [
  {
    title: 'Pantalla ST7789 (3.3V)',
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
    title: 'Micrófono INMP441 (3.3V)',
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
    title: 'Amplificador MAX98357A (5V)',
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
    title: 'Botón único + Oreja USB-C',
    supply: 'GND / 5V',
    partId: 'comp-shell',
    rows: [
      ['Botón único (Hablar / Tap)', 'GPIO 0 a GND'],
      ['Oreja USB-C lateral', 'Datos + 5V directo ESP32-S3'],
      ['LED estado interno', 'GPIO 48 (WS2812)'],
    ],
  },
];

export const BUILD_STEPS = [
  { id: 's1', title: 'Verificá tu ESP32-S3 N16R8', desc: 'Confirmá 16 MB Flash + 8 MB PSRAM y usá un cable USB-C de datos.' },
  { id: 's2', title: 'Uní todas las tierras (GND común)', desc: 'Pantalla, micrófono y amplificador comparten el mismo GND de la placa.' },
  { id: 's3', title: 'Cableá la pantalla ST7789 a 3.3V', desc: 'SDA→8, SCL→9, DC→12, RES→13 y BLK→10.' },
  { id: 's4', title: 'Cableá el micrófono INMP441 a 3.3V', desc: 'SCK→42, WS→40, SD→41 y L/R directo a GND.' },
  { id: 's5', title: 'Cableá el amplificador MAX98357A a 5V', desc: 'BCLK→47, LRC→48, DIN→21 y salida al parlante 4Ω 3W.' },
  { id: 's6', title: 'Configurá en Bipo Center y cerrá la carcasa', desc: 'Conectá el cable USB-C en el costado interno desde Chrome, elegí su voz y cerrá los 4 tornillos.' },
];

export const FAQS = [
  {
    q: '¿Para qué edad está pensado Bipo?',
    a: 'Desde los 8 años ya pueden armarlo solos siguiendo la guía visual; desde los 6 años es un planazo para armarlo juntos con mamá o papá. Y si elegís el Bipo Armado, lo sacan de la caja y juegan al instante.',
  },
  {
    q: '¿Necesito saber de robótica o programación para ayudarlo?',
    a: 'Para nada. El kit viene con las piezas verificadas y sin soldaduras complicadas, y nuestra guía muestra cada paso en forma visual. Además tenés soporte directo en Argentina si se traban en algún paso.',
  },
  {
    q: '¿Es seguro para chicos? ¿Tiene redes sociales o cámara?',
    a: 'Sí, está diseñado para la tranquilidad de los padres: no tiene cámara, no tiene navegador ni redes sociales, y solo escucha cuando apretás su botón físico lateral.',
  },
  {
    q: '¿Qué hace Bipo en el día a día?',
    a: 'Responde preguntas curiosas sobre ciencia, espacio, dinosaurios o tareas del cole, inventa cuentos, ayuda con bloques de estudio de 25 minutos, muestra el clima y reacciona con gestos simpáticos.',
  },
  {
    q: '¿Cuánto sale y cómo llega a casa en Argentina?',
    a: 'Tenés opciones en pesos argentinos desde $64.900 (Kit Mini sin soldar) hasta $149.900 (Bipo Armado listo para regalar). Despachamos desde Buenos Aires a todo el país por Correo Argentino y Andreani.',
  },
];

export function formatARS(value: number): string {
  return '$' + Math.round(value).toLocaleString('es-AR');
}
