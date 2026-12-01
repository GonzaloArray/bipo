# BIPO v2.0 — Maqueta 1:1 y Archivos para Impresión 3D

Carcasa abierta y validada mecánicamente para **Bipo v2.0** (`84.0 × 66.0 × 38.0 mm`, pared `2.6 mm`, radios `11 mm`), generada con **Blender 5.2 LTS (`MANIFOLD` solver)** con **0 bordes no-manifold**, **cero soportes** y **puerto USB-C embutido en el costado izquierdo** (*oreja interna tipo agujero*).

## Archivos incluidos

| Archivo | Pieza | Medidas reales | Orientación en cama | Soportes |
| :--- | :--- | :--- | :--- | :--- |
| [`stl/bipo_front_shell.stl`](stl/bipo_front_shell.stl) | Tapa frontal (ventana ST7789 + rejilla + agujero mic INMP441 + postes M2.5) | `84.0 × 66.0 × 15.0 mm` | Cara frontal hacia abajo (`Z=0`) | **No** |
| [`stl/bipo_rear_shell.stl`](stl/bipo_rear_shell.stl) | Chasis trasero (hueco USB-C interno izquierdo + soporte botón derecho + cunas ESP32-S3/MAX98357A/parlante) | `84.0 × 66.0 × 25.0 mm` | Espalda plana hacia abajo (`Z=0`) | **No** |
| [`stl/bipo_single_button.stl`](stl/bipo_single_button.stl) | Botón lateral único (`GPIO 0`) con brida anti-caída | `11.2 × 19.2 × 6.8 mm` | Base plana hacia abajo (`Z=0`) | **No** |
| [`stl/bipo_full_assembly.stl`](stl/bipo_full_assembly.stl) | Ensamble cerrado completo (referencia visual) | `84.0 × 66.0 × 38.0 mm` | Referencia | — |
| [`bipo_cad_assembly.glb`](bipo_cad_assembly.glb) | Ensamble 3D en color con carcasas + todos los PCBs reales adentro | Escala 1:1 | Visor web `/maqueta` / Blender | — |
| [`build_bipo_cad_blender.py`](build_bipo_cad_blender.py) | Script paramétrico reproducible en Blender 5.2 LTS | Todo paramétrico | — | — |

## Parámetros recomendados de impresión (Bambu Studio / PrusaSlicer / Cura)

- **Material:** PLA+ mate (blanco hueso para carcasa, celeste para el botón único).
- **Boquilla:** `0.4 mm`
- **Altura de capa:** `0.20 mm` (`0.16 mm` opcional para el botón).
- **Perímetros (paredes):** `3`
- **Relleno:** `15%` Gyroid.
- **Soportes:** **Desactivados** (las 3 piezas apoyan planas en `Z=0`).
- **Tolerancias integradas:** `0.25 mm` en la pestaña perimetral y `0.30 mm` alrededor de la tecla.

## Electrónica verificada (medidas reales en mm)

- **Cerebro IA:** `ESP32-S3 DevKitC-1 N16R8` (`62.8 × 25.4 mm`, cuna compatible con clones hasta `69.6 × 28.6 mm`).
- **Pantalla:** `IPS 1.3" 240×240 ST7789` 7 pines (`27.8 × 39.2 mm` PCB, ventana visible `24.2 × 24.2 mm`).
- **Micrófono:** `INMP441` I2S circular (`Ø 14.0 × 2.2 mm`, agujero acústico frontal `Ø 2.4 mm`).
- **Amplificador:** `MAX98357A` I2S 3W (`19.4 × 17.8 mm`, cuna hasta `21.6 × 21.6 mm`).
- **Parlante:** `4Ω 3W` compacto (`35 × 25 × 8 mm`).
- **Botón único:** Pulsador táctil `6 × 6 × 5 mm` (`GPIO 0` → `GND`).
- **Cierre:** 4 tornillos `M2.5 × 8 mm` (avellanados atrás, piloto `Ø 2.1 mm` adelante).

## Regenerar STLs y GLB localmente

```bash
blender --background --python hardware/build_bipo_cad_blender.py
```
