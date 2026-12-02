#pragma once

// ============================================================================
// BIPO v1.0 — Verified Hardware Pinout (ESP32-S3 DevKitC-1 N16R8)
// Matches Bipo v2.0 3D-printable enclosure (84 x 66 x 38 mm)
// ============================================================================

// Display: 1.3" 240x240 IPS ST7789 (SPI, 3.3V)
constexpr int PIN_LCD_MOSI = 8;
constexpr int PIN_LCD_SCLK = 9;
constexpr int PIN_LCD_BLK  = 10;
constexpr int PIN_LCD_CS   = 11;
constexpr int PIN_LCD_DC   = 12;
constexpr int PIN_LCD_RST  = 13;

// Microphone: INMP441 I2S MEMS (3.3V, L/R tied to GND -> Left channel)
constexpr int PIN_MIC_WS   = 40;
constexpr int PIN_MIC_SD   = 41;
constexpr int PIN_MIC_SCK  = 42;

// Speaker Amplifier: MAX98357A I2S 3W Class-D (5V)
constexpr int PIN_SPK_DIN  = 21;
constexpr int PIN_SPK_BCLK = 47;
constexpr int PIN_SPK_LRC  = 48;

// Single Side Magic Button (active LOW, internal pull-up enabled)
constexpr int PIN_BUTTON   = 0;

// Audio constants
constexpr uint32_t BIPO_REC_SAMPLE_RATE  = 16000;  // 16 kHz mono 16-bit for Whisper STT
constexpr uint32_t BIPO_PLAY_SAMPLE_RATE = 24000;  // 24 kHz mono 16-bit for OpenAI TTS PCM
constexpr uint32_t BIPO_MAX_REC_SECONDS  = 10;
