# bipo

**Tu primera caja de herramientas para crear un robot amigo de verdad.**

Sitio web oficial, visualizador 3D interactivo, mapa imprimible estilo juego de mesa, archivos 3D listos para impresora, firmware de IA para ESP32-S3 y cobros con **Mercado Pago Checkout Pro**.

## Qué incluye este repositorio

- **Plataforma Web (Next.js 15 + React 19 + Tailwind v4 + Three.js + Bun):**
  - `/` — Portada para chicos y familias con **Bipo 3D interactivo** y packaging de caja de herramientas.
  - `/robot` — Configurador 3D en vivo (6 colores de casita, 5 colores de botón mágico, 8 caritas y 3 formatos).
  - `/armar` — Guía ilustrada de 6 pasos con dibujos, **PDF imprimible estilo mapa de juego** ([`hardware/bipo-mapa-de-armado.pdf`](hardware/bipo-mapa-de-armado.pdf)) y descarga libre de STL.
  - `/piezas` — Piecitas individuales y combo de 6 piezas con 10% OFF automático.
  - `/center` — Simulador de voz en vivo, reglas para padres y sincronización directa por cable USB-C (Web Serial).
  - `/api/mercadopago/preference`, `/api/mercadopago/webhook` y `/pago/[status]` — Integración completa con **Mercado Pago Checkout Pro** (precios validados 100% en servidor + verificación de firma HMAC-SHA256).
- **Maqueta para Impresión 3D v2.0 ([`hardware/`](hardware/)):**
  - Carcasa `84 × 66 × 38 mm` generada con Blender 5.2 LTS (`non_manifold = 0`, cero soportes): [`hardware/stl/`](hardware/stl/), [`hardware/build_bipo_cad_blender.py`](hardware/build_bipo_cad_blender.py).
- **Firmware de IA para ESP32-S3 N16R8 ([`firmware/`](firmware/)):**
  - Proyecto PlatformIO con ojitos ST7789, audio doble I2S (`INMP441` + `MAX98357A`), IA de voz segura para chicos y puente USB-C para `/center`.

## Configurar pagos con Mercado Pago

1. Copiá el archivo de ejemplo:
   ```bash
   cp .env.example .env.local
   ```
2. Completá tu `MERCADOPAGO_ACCESS_TOKEN` (de `developers.mercadopago.com`: empieza con `TEST-` para sandbox o `APP_USR-` para producción) y opcionalmente `MERCADOPAGO_WEBHOOK_SECRET` + `NEXT_PUBLIC_SITE_URL`.
3. Reiniciá el servidor: el botón **Pagar con Mercado Pago** del carrito ya abre Checkout Pro automáticamente.

## Desarrollo local y tests

```bash
bun install
bun test
bun run typecheck && bun run build
bun run start
```
