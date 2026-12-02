#include <Arduino.h>
#include <WiFi.h>

#include "bipo_ai.h"
#include "bipo_audio.h"
#include "bipo_config.h"
#include "bipo_eyes.h"
#include "bipo_pins.h"
#include "bipo_serial_bridge.h"

static BipoConfig cfg;
static uint32_t lastWifiTryMs = 0;
static uint32_t moodResetAtMs = 0;

static void connectWifiIfConfigured(bool resetFirst = false) {
  if (cfg.wifiSsid.isEmpty()) return;
  WiFi.mode(WIFI_STA);
  WiFi.setAutoReconnect(true);
  WiFi.setSleep(false);  // Avoid ESP32-S3 modem sleep drops during HTTPS/TLS calls
  if (resetFirst) {
    WiFi.disconnect(false);
    delay(50);
  }
  WiFi.begin(cfg.wifiSsid.c_str(), cfg.wifiPass.c_str());
  lastWifiTryMs = millis();
}

static void tickEyesAndSerial() {
  bipoEyesTick();
}

void setup() {
  pinMode(PIN_BUTTON, INPUT_PULLUP);
  bipoSerialInit();
  bipoConfigLoad(cfg);

  bipoEyesInit();
  bipoAudioInit();

  // Friendly startup chime + greeting eyes
  bipoEyesSetMood(BipoMood::Happy);
  bipoAudioChime(440, 740, 190);
  delay(220);

  if (cfg.wifiSsid.isEmpty()) {
    bipoEyesSetMood(BipoMood::Setup);
  } else {
    connectWifiIfConfigured();
    bipoEyesSetMood(BipoMood::Idle);
  }
}

void loop() {
  bool wifiOk = (WiFi.status() == WL_CONNECTED);

  // 1. Always listen to Bipo Center over USB-C Web Serial
  if (bipoSerialPoll(cfg, wifiOk)) {
    connectWifiIfConfigured(true);
    moodResetAtMs = millis() + 2200;
  }

  // 2. Auto-reconnect Wi-Fi gently every 15 seconds if configured and not already connecting
  wl_status_t wifiStatus = WiFi.status();
  if (!cfg.wifiSsid.isEmpty() && wifiStatus != WL_CONNECTED &&
      wifiStatus != WL_IDLE_STATUS && (millis() - lastWifiTryMs > 15000)) {
    connectWifiIfConfigured(true);
  }

  // 3. Return to calm Idle eyes after a reaction
  if (moodResetAtMs > 0 && millis() >= moodResetAtMs) {
    moodResetAtMs = 0;
    bipoEyesSetMood(cfg.wifiSsid.isEmpty() ? BipoMood::Setup : BipoMood::Idle);
  }

  // 4. Single Magic Side Button: hold to talk with Bipo!
  if (digitalRead(PIN_BUTTON) == LOW) {
    delay(25);  // debounce
    if (digitalRead(PIN_BUTTON) == LOW) {
      bipoEyesSetMood(BipoMood::Listening);
      bipoAudioChime(500, 660, 90);

      BipoAudioBuffer rec;
      bool hasSpeech = bipoAudioRecordWhileButtonHeld(rec, PIN_BUTTON, tickEyesAndSerial);

      if (!hasSpeech) {
        // Short playful tap -> happy chirp & smile!
        bipoEyesSetMood(BipoMood::Happy);
        bipoAudioChime(580, 920, 130);
        moodResetAtMs = millis() + 1800;
      } else if (!wifiOk || (cfg.aiApiKey.isEmpty() && cfg.aiRelayUrl.isEmpty())) {
        // Offline / not configured yet -> friendly setup screen
        bipoEyesSetMood(BipoMood::Setup);
        bipoAudioChime(440, 320, 180);
        moodResetAtMs = millis() + 3000;
      } else {
        bipoEyesSetMood(BipoMood::Thinking);
        bipoAudioChime(660, 520, 90);
        BipoAiReply reply = bipoAiAskVoice(cfg, rec, tickEyesAndSerial);
        if (!reply.ok) {
          bipoEyesSetMood(BipoMood::Error);
          bipoAudioChime(360, 260, 200);
        }
        moodResetAtMs = millis() + 2200;
      }

      bipoAudioFree(rec);
    }
  }

  bipoEyesTick();
  delay(8);
}
