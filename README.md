# bipo

**Robótica e inteligencia artificial al alcance de cualquiera.**

Sitio web oficial, visualizador 3D interactivo y archivos CAD/STL abiertos para imprimir en 3D la estructura de **Bipo**, un robot educativo con IA diseñado y ensamblado en Argentina.

## Qué incluye este repositorio

- **Plataforma Web (Next.js 15 + React 19 + Tailwind v4 + Bun):**
  - `/` — Portada orientada a familias y padres con modelo **3D interactivo en Three.js** (apoyado sobre mesa, 1 clic desarma todas las piezas en 3D y otro clic lo vuelve a armar, 9 expresiones animadas).
  - `/robot` — Configurador 3D en vivo (6 colores de carcasa, 5 colores del botón único lateral, 8 gestos y 3 formatos de compra).
  - `/piezas` — Tienda de componentes verificados (`ESP32-S3 N16R8`, pantalla `ST7789`, audio `I2S` pre-soldado y carcasa 3D) con 10% OFF automático al sumar las 6 piezas.
  - `/armar` — Guía visual paso a paso, pinout GPIO verificado y descarga libre de los STL para impresión 3D.
  - `/center` — Configurador por cable USB-C (Web Serial en Chrome/Edge) para elegir nombre, voz y actualizar software.
- **Maqueta para Impresión 3D ([`hardware/`](hardware/)):**
  - [`hardware/bipo_enclosure.scad`](hardware/bipo_enclosure.scad) — Plano paramétrico OpenSCAD (`68 × 58 × 30 mm`, puerto USB-C embutido en hueco lateral izquierdo, botón único derecho, cero soportes).
  - [`hardware/stl/`](hardware/stl/) — 3 archivos STL binarios listos para laminar (`bipo_front_shell.stl`, `bipo_rear_shell.stl`, `bipo_single_button.stl`).
  - [`hardware/generate_stls.py`](hardware/generate_stls.py) — Generador reproducible en Python puro.

## Desarrollo local

```bash
bun install
bun run dev
```

Compilar para producción:

```bash
bun run typecheck && bun run build
bun run start
```
