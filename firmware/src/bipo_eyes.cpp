#include "bipo_eyes.h"

#include <LovyanGFX.hpp>
#include "bipo_pins.h"

class BipoDisplay : public lgfx::LGFX_Device {
  lgfx::Panel_ST7789 _panel;
  lgfx::Bus_SPI _bus;
  lgfx::Light_PWM _light;

 public:
  BipoDisplay() {
    {
      auto cfg = _bus.config();
      cfg.spi_host = SPI2_HOST;
      cfg.spi_mode = 3;  // GMT130-V1.0 7-pin ST7789 uses SPI Mode 3 (no CS required)
      cfg.freq_write = 40000000;
      cfg.freq_read = 16000000;
      cfg.pin_sclk = PIN_LCD_SCLK;
      cfg.pin_mosi = PIN_LCD_MOSI;
      cfg.pin_miso = -1;
      cfg.pin_dc   = PIN_LCD_DC;
      _bus.config(cfg);
      _panel.setBus(&_bus);
    }
    {
      auto cfg = _panel.config();
      cfg.pin_cs = PIN_LCD_CS;
      cfg.pin_rst = PIN_LCD_RST;
      cfg.pin_busy = -1;
      cfg.panel_width = 240;
      cfg.panel_height = 240;
      cfg.offset_x = 0;
      cfg.offset_y = 0;
      cfg.invert = true;
      cfg.rgb_order = false;
      _panel.config(cfg);
    }
    {
      auto cfg = _light.config();
      cfg.pin_bl = PIN_LCD_BLK;
      cfg.invert = false;
      cfg.freq = 12000;
      cfg.pwm_channel = 7;
      _light.config(cfg);
      _panel.setLight(&_light);
    }
    setPanel(&_panel);
  }
};

static BipoDisplay lcd;
static lgfx::LGFX_Sprite canvas(&lcd);

static BipoMood currentMood = BipoMood::Idle;
static uint32_t lastFrameMs = 0;
static uint32_t nextBlinkMs = 2800;
static bool blinking = false;

static constexpr uint16_t COL_BG   = 0x0842;  // Deep obsidian screen
static constexpr uint16_t COL_CYAN = 0x7E9F;  // Signature Bipo glowing sky-blue (#78d2ff)
static constexpr uint16_t COL_WARN = 0xFD20;  // Warm amber for setup/alert
static constexpr uint16_t COL_PINK = 0xF9F0;  // Warm heart pink

void bipoEyesInit() {
  lcd.init();
  lcd.setRotation(0);
  lcd.setBrightness(210);
  lcd.fillScreen(COL_BG);
  canvas.setColorDepth(16);
  canvas.createSprite(240, 240);
  bipoEyesSetMood(BipoMood::Idle);
}

void bipoEyesSetBrightness(uint8_t level) {
  lcd.setBrightness(level);
}

void bipoEyesSetMood(BipoMood mood) {
  currentMood = mood;
  lastFrameMs = 0;  // force immediate redraw
}

BipoMood bipoMoodFromTag(const String& tag) {
  if (tag.indexOf("RISA") >= 0) return BipoMood::Laugh;
  if (tag.indexOf("CARINO") >= 0) return BipoMood::Love;
  if (tag.indexOf("SORPRESA") >= 0) return BipoMood::Surprise;
  return BipoMood::Happy;
}

static void drawRoundedEye(int cx, int cy, int w, int h, uint16_t color) {
  int r = min(w, h) / 2;
  canvas.fillRoundRect(cx - w / 2, cy - h / 2, w, h, r, color);
  // Subtle white catchlight dot when eye is open
  if (h >= 24) {
    canvas.fillCircle(cx - w / 5, cy - h / 5, 5, TFT_WHITE);
  }
}

static void drawHappyArc(int cx, int cy, int r, uint16_t color) {
  for (int i = -4; i <= 4; i++) {
    canvas.drawArc(cx, cy + 8, r + i, r + i - 1, 200, 340, color);
  }
}

void bipoEyesTick() {
  uint32_t now = millis();
  if (now - lastFrameMs < 40) return;  // ~25 FPS smooth animation
  lastFrameMs = now;

  // Natural blinking timer in Idle
  if (currentMood == BipoMood::Idle) {
    if (!blinking && now >= nextBlinkMs) {
      blinking = true;
      nextBlinkMs = now + 130;
    } else if (blinking && now >= nextBlinkMs) {
      blinking = false;
      nextBlinkMs = now + 2600 + (now % 2400);
    }
  } else {
    blinking = false;
  }

  canvas.fillSprite(COL_BG);
  float phase = now * 0.004f;

  switch (currentMood) {
    case BipoMood::Idle: {
      int lookX = (int)(sinf(phase * 0.35f) * 8.0f);
      int eyeH = blinking ? 8 : 56;
      drawRoundedEye(78 + lookX, 118, 42, eyeH, COL_CYAN);
      drawRoundedEye(162 + lookX, 118, 42, eyeH, COL_CYAN);
      break;
    }

    case BipoMood::Listening: {
      int pulse = (int)(sinf(phase * 3.0f) * 6.0f);
      drawRoundedEye(78, 102, 46 + pulse / 2, 58 + pulse, COL_CYAN);
      drawRoundedEye(162, 102, 46 + pulse / 2, 58 + pulse, COL_CYAN);
      // Animated voice equalizer bars along bottom
      for (int i = -3; i <= 3; i++) {
        int barH = 10 + (int)(fabsf(sinf(phase * 4.2f + i * 0.7f)) * 22.0f);
        canvas.fillRoundRect(120 + i * 16 - 4, 198 - barH / 2, 8, barH, 4, COL_CYAN);
      }
      break;
    }

    case BipoMood::Thinking: {
      drawRoundedEye(78, 106, 40, 38, COL_CYAN);
      drawRoundedEye(162, 106, 40, 38, COL_CYAN);
      for (int i = 0; i < 3; i++) {
        int dy = (int)(sinf(phase * 3.2f - i * 0.9f) * 7.0f);
        canvas.fillCircle(96 + i * 24, 184 + dy, 6, COL_CYAN);
      }
      break;
    }

    case BipoMood::Happy: {
      drawHappyArc(78, 122, 26, COL_CYAN);
      drawHappyArc(162, 122, 26, COL_CYAN);
      break;
    }

    case BipoMood::Laugh: {
      int bounce = (int)(sinf(phase * 5.0f) * 4.0f);
      // > < joyful laughing eyes
      for (int t = -3; t <= 3; t++) {
        canvas.drawLine(58, 100 + bounce + t, 96, 120 + bounce + t, COL_CYAN);
        canvas.drawLine(96, 120 + bounce + t, 58, 140 + bounce + t, COL_CYAN);
        canvas.drawLine(182, 100 + bounce + t, 144, 120 + bounce + t, COL_CYAN);
        canvas.drawLine(144, 120 + bounce + t, 182, 140 + bounce + t, COL_CYAN);
      }
      break;
    }

    case BipoMood::Love: {
      int beat = (int)(fabsf(sinf(phase * 2.4f)) * 5.0f);
      for (int cx : {78, 162}) {
        canvas.fillCircle(cx - 10, 110, 13 + beat / 2, COL_PINK);
        canvas.fillCircle(cx + 10, 110, 13 + beat / 2, COL_PINK);
        canvas.fillTriangle(cx - 22, 116, cx + 22, 116, cx, 142 + beat, COL_PINK);
      }
      break;
    }

    case BipoMood::Surprise: {
      drawRoundedEye(78, 118, 52, 68, COL_CYAN);
      drawRoundedEye(162, 118, 52, 68, COL_CYAN);
      break;
    }

    case BipoMood::Setup: {
      drawRoundedEye(78, 96, 36, 36, COL_WARN);
      drawRoundedEye(162, 96, 36, 36, COL_WARN);
      canvas.setTextColor(TFT_WHITE, COL_BG);
      canvas.setTextDatum(middle_center);
      canvas.setTextSize(2);
      canvas.drawString("Enchufame en", 120, 168);
      canvas.drawString("Bipo Center", 120, 194);
      break;
    }

    case BipoMood::Error: {
      drawRoundedEye(78, 118, 42, 14, COL_WARN);
      drawRoundedEye(162, 118, 42, 14, COL_WARN);
      break;
    }
  }

  canvas.pushSprite(0, 0);
}
