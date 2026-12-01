# BIPO v1.1 — Maqueta y Archivos para Impresión 3D

Carcasa abierta y lista para imprimir en 3D para **Bipo** (`68 × 58 × 30 mm`), diseñada con **cero soportes** y **puerto USB-C embutido en el costado izquierdo** (*oreja interna tipo agujero*) para que nada sobresalga ni se quiebre en manos de chicos.

## Archivos incluidos

| Archivo | Pieza | Medidas | Orientación en cama | Soportes |
| :--- | :--- | :--- | :--- | :--- |
| [`stl/bipo_front_shell.stl`](stl/bipo_front_shell.stl) | Carcasa frontal + ventana ST7789 + hueco USB-C interno | `68 × 58 × 19 mm` | Cara frontal hacia abajo (`Z=0`) | **No** |
| [`stl/bipo_rear_shell.stl`](stl/bipo_rear_shell.stl) | Tapa trasera con encastre + postes ESP32-S3 + cuna parlante | `68 × 58 × 12 mm` | Cara trasera hacia abajo (`Z=0`) | **No** |
| [`stl/bipo_single_button.stl`](stl/bipo_single_button.stl) | Botón lateral único (`GPIO 0`) con tope interno | `10.6 × 18.6 × 5.6 mm` | Base plana hacia abajo (`Z=0`) | **No** |
| [`bipo_enclosure.scad`](bipo_enclosure.scad) | Fuente paramétrica OpenSCAD editable | Todo paramétrico | — | — |
| [`generate_stls.py`](generate_stls.py) | Generador Python reproducible de los 3 STL binarios | — | — | — |

## Parámetros recomendados de impresión (Bambu Studio / PrusaSlicer / Cura)

- **Material:** PLA+ mate (blanco hueso, grafito, celeste, arena, azul río o terracota).
- **Boquilla:** `0.4 mm`
- **Altura de capa:** `0.20 mm` (`0.16 mm` opcional para el botón único).
- **Paredes (perímetros):** `3`
- **Relleno:** `15%` Gyroid.
- **Soportes:** Desactivados (todas las piezas apoyan planas en `Z=0`).
- **Tolerancia de encastre:** `0.25 mm` integrada en la pestaña perimetral y `0.30 mm` en la ranura del botón único.

## Compatibilidad de electrónica interna

- **MCU:** `ESP32-S3 DevKitC-1 N16R8` (`55 × 28 mm`) alineado con el hueco lateral izquierdo USB-C.
- **Pantalla:** `IPS 1.3" 240×240 ST7789` (`24.6 × 24.6 mm` área visible + rieles internos de retención).
- **Audio:** `INMP441` + `MAX98357A` + parlante compacto `4Ω 3W` (`35 × 25 mm`).
- **Botón único:** Pulsador táctil `6 × 6 × 5 mm` conectado a `GPIO 0` y `GND`.

## Regenerar los STL localmente

```bash
python3 hardware/generate_stls.py
```
