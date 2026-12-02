# Bipo v2.0 — Guía de Compra de Componentes en Argentina

Lista de materiales (BOM) verificada para armar el prototipo real de **Bipo v2.0** con medidas compatibles 1:1 con la carcasa 3D de [`hardware/stl/`](stl/) (`84.0 × 66.0 × 38.0 mm`).

## 1. Lista exacta de los 8 componentes

| # | Componente | Especificación obligatoria (para que encaje en la carcasa) | Término exacto de búsqueda | Tiendas recomendadas en Argentina |
| :--- | :--- | :--- | :--- | :--- |
| 1 | **Cerebro IA** | `ESP32-S3 DevKitC-1 N16R8` (16MB Flash + 8MB PSRAM OPI, USB-C, 44 pines). Cuna acepta hasta `69.6 × 28.6 mm`. | `ESP32-S3 N16R8` | **HobbyTronica**, **Starware**, **MercadoLibre AR** |
| 2 | **Pantalla de ojos** | `IPS 1.3" 240×240 ST7789` (SPI 7 pines sin CS o 8 pines, PCB `~27.8 × 39.2 mm`, ventana `24.2 × 24.2 mm`). | `Display IPS 1.3 ST7789 240x240` | **TodoMicro**, **Starware**, **Nubbeo** |
| 3 | **Micrófono I2S** | `INMP441` omnidireccional I2S (PCB circular `Ø 14.0 × 2.2 mm`, puerto acústico inferior). | `Modulo microfono INMP441 I2S` | **TodoMicro**, **Starware**, **Robopic-s** |
| 4 | **Amplificador I2S** | `MAX98357A` amplificador Clase D 3W I2S (`19.4 × 17.8 mm`, cuna hasta `21.6 × 21.6 mm`). | `Amplificador MAX98357A I2S` | **Starware**, **TodoMicro**, **Nubbeo** |
| 5 | **Parlante** | Mini parlante `4Ω 3W` compacto (`35 × 25 × 8 mm` o rectangular ovalado ≤ `35 × 25 × 8 mm`, mejor si trae conector JST o cables soldados). | `Parlante 4 ohm 3w arduino mini` | **HobbyTronica**, **TodoMicro**, **MercadoLibre AR** |
| 6 | **Botón lateral único** | Pulsador táctil `6 × 6 × 5 mm` (4 pines, altura de vástago `5 mm` para apoyar contra `bipo_single_button.stl`). | `Pulsador tactil 6x6x5mm` | **HobbyTronica**, **TodoMicro**, **Starware** |
| 7 | **Cables y tornillería** | Pack de cables **Dupont Hembra-Hembra 10 cm** (15+ hilos) + 4 tornillos **M2.5 × 8 mm** cabeza fresada/avellanada + cable **USB-C de datos** (no solo carga). | `Cables Dupont hembra hembra 10cm` / `Tornillos M2.5 x 8` | **TodoMicro**, **HobbyTronica**, bulonera local |
| 8 | **Carcasa impresa 3D** | Filamento **PLA+ mate** (blanco hueso para `front` + `rear` y celeste para el botón) o servicio de impresión 3D usando los STL en `hardware/stl/`. | `PLA+ mate blanco` / impresión 3D FDM | **Starware** (filamento) o imprenta 3D local |

## 2. Dónde comprar en Argentina (tiendas verificadas)

> **Tip para ahorrar envío:** Conviene concentrar la electrónica en **1 o 2 tiendas** (por ejemplo **TodoMicro + HobbyTronica**, o **Starware + HobbyTronica**) o armar un solo carrito en **MercadoLibre** filtrando por el mismo vendedor con **Envío Full**.

1. **TodoMicro (`todomicro.com.ar`)** — Villa Urquiza (CABA), retiro en local y envíos a todo el país.
   - Excelente stock habitual de `ST7789 1.3" 240×240`, `INMP441`, `MAX98357A`, cables Dupont 10 cm y pulsadores `6×6×5 mm`.
2. **HobbyTronica (`hobbytronica.com.ar`)** — CABA y envíos a todo el país.
   - Stock confirmado de placas `ESP32-S3-N16R8` (16MB Flash + 8MB PSRAM), mini parlantes `4Ω 3W`, pulsadores táctiles y accesorios de prototipado.
3. **Starware (`starware.com.ar`)** — CABA y envíos a todo el país.
   - Muy fuerte en módulos I2S (`INMP441`, `MAX98357A`), pantallas `ST7789` y filamentos `PLA+` para imprimir la carcasa.
4. **Alternativas locales con envíos a todo el país:**
   - **Nubbeo (`nubbeo.com.ar`)** — Electrónica educativa y módulos Arduino/ESP32.
   - **Robopic-s (`robopics.com.ar`)** — Módulos ESP32, sensores y audio I2S.
   - **MercadoLibre Argentina (`mercadolibre.com.ar`)** — Útil para resolver todo en un envío único (buscar un vendedor de electrónica que tenga `ESP32-S3 N16R8`, `ST7789`, `INMP441` y `MAX98357A` bajo la misma tienda).

## 3. Verificaciones clave antes de pagar

- **Confirmar que el ESP32-S3 sea `N16R8`:** necesita **8 MB de PSRAM** para grabar el audio WAV de voz en RAM antes de enviarlo a la IA. Las versiones `N8` o sin PSRAM se quedan sin memoria al grabar voz.
- **Confirmar que el cable USB-C sea de DATOS:** muchos cables baratos de celular traen solo 2 hilos de energía y no dejan cargar firmware ni usar *Bipo Center* por Web Serial.
- **Verificar altura del pulsador (`6×6×5 mm`):** el archivo [`stl/bipo_single_button.stl`](stl/bipo_single_button.stl) está calibrado para un pulsador de `5 mm` de altura total (si comprás de `7 mm` o más, la tecla queda sobresaliendo).
- **Largo de cables Dupont (`10 cm`):** los cables de `20 cm` ocupan demasiado volumen adentro de la caja de `84 × 66 × 38 mm`; con `10 cm` cierra sin apretar.

## 4. Estado de los archivos 3D para imprimir la carcasa de Bipo

La carcasa 3D de Bipo **ya está lista, validada (`non_manifold = 0`) y sin soportes** en [`hardware/stl/`](stl/):

- [`stl/bipo_front_shell.stl`](stl/bipo_front_shell.stl) — Tapa frontal con ventana para `ST7789`, rejilla y orificio del `INMP441`.
- [`stl/bipo_rear_shell.stl`](stl/bipo_rear_shell.stl) — Chasis trasero con hueco lateral izquierdo para USB-C, cunas internas y alojamiento del botón derecho.
- [`stl/bipo_single_button.stl`](stl/bipo_single_button.stl) — Botón lateral único (`GPIO 0`).
- [`stl/bipo_full_assembly.stl`](stl/bipo_full_assembly.stl) — Ensamble completo de referencia visual (`84 × 66 × 38 mm`).
