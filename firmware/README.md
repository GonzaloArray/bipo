# BIPO v1.0 — Firmware de IA para ESP32-S3 N16R8

Todo el software que va cargado adentro del cerebro de Bipo (**ESP32-S3 DevKitC-1 N16R8**, 16 MB Flash + 8 MB Octal PSRAM) para que escuche, piense con IA segura para chicos, responda con voz cálida y mueva sus ojitos en la pantalla de 1.3".

## Qué incluye este firmware

| Módulo | Archivo | Qué hace |
| :--- | :--- | :--- |
| **Ojitos animados** | [`src/bipo_eyes.cpp`](src/bipo_eyes.cpp) | Pantalla `ST7789 240×240` con parpadeo natural, ondas al escuchar, puntos al pensar, sonrisa, risa, corazones y modo configuración. |
| **Oído + Voz I2S** | [`src/bipo_audio.cpp`](src/bipo_audio.cpp) | Graba voz `16 kHz` desde el `INMP441` en la PSRAM mientras apretás el botón único y reproduce audio `24 kHz` + soniditos amigables por el `MAX98357A`. |
| **Cerebro IA seguro** | [`src/bipo_ai.cpp`](src/bipo_ai.cpp) | Envía tu audio (`Whisper` español) → genera respuesta infantil en español rioplatense (`gpt-4o-mini` con reglas de seguridad estrictas + tag de emoción) → reproduce voz natural (`tts-1` PCM 24 kHz). |
| **Memoria interna (NVS)** | [`src/bipo_storage.cpp`](src/bipo_storage.cpp) | Guarda Wi-Fi, nombre de Bipo, personalidad, edad, reglas parentales y llave de IA sin volver a programar. |
| **Puente USB-C (`/center`)** | [`src/bipo_serial_bridge.cpp`](src/bipo_serial_bridge.cpp) | Recibe la configuración directa desde la web **Bipo Center** en Chrome/Edge por el puerto USB-C (`115200 baud`, JSON). |

## Cómo cargarlo en tu ESP32-S3 (una sola vez)

1. Instalá [PlatformIO](https://platformio.org/) (extensión en VS Code o `brew install platformio`).
2. Enchufá el ESP32-S3 N16R8 por USB-C a tu computadora.
3. Ejecutá:

```bash
cd firmware
pio run -t upload
```

4. ¡Listo! Desde ahí los chicos o padres nunca más tocan código: enchufan Bipo en **`/center`** desde Chrome o Edge, cargan el Wi-Fi de casa, el nombre de Bipo y su personalidad, y sale hablando.

## Pines exactos (coinciden con la carcasa 3D v2.0)

- **Pantalla ST7789:** `MOSI=8`, `SCLK=9`, `BLK=10`, `CS=11`, `DC=12`, `RST=13` (`3.3V`)
- **Micrófono INMP441:** `SCK=42`, `WS=40`, `SD=41`, `L/R=GND` (`3.3V`)
- **Amplificador MAX98357A:** `BCLK=47`, `LRC=48`, `DIN=21` (`5V`)
- **Botón único lateral:** `GPIO 0` → `GND`
