#include "bipo_serial_bridge.h"

#include <ArduinoJson.h>
#include "bipo_audio.h"
#include "bipo_eyes.h"

static String lineBuf;

void bipoSerialInit() {
  Serial.begin(115200);
  lineBuf.reserve(512);
}

static void sendStatus(const BipoConfig& cfg, bool wifiConnected, bool saved) {
  JsonDocument res;
  res["ok"] = true;
  res["device"] = "bipo";
  res["fw"] = BIPO_FW_VERSION;
  res["name"] = cfg.name;
  res["personality"] = cfg.personality;
  res["age"] = cfg.ageBand;
  res["wifi"] = wifiConnected;
  res["hasKey"] = !cfg.aiApiKey.isEmpty();
  if (saved) res["saved"] = true;
  serializeJson(res, Serial);
  Serial.println();
}

bool bipoSerialPoll(BipoConfig& cfg, bool wifiConnected) {
  bool configChanged = false;
  while (Serial.available()) {
    char c = static_cast<char>(Serial.read());
    if (c == '\r') continue;
    if (c != '\n') {
      if (lineBuf.length() < 1024) lineBuf += c;
      continue;
    }

    lineBuf.trim();
    if (lineBuf.isEmpty()) continue;

    JsonDocument doc;
    DeserializationError err = deserializeJson(doc, lineBuf);
    lineBuf = "";
    if (err) {
      Serial.println("{\"ok\":false,\"error\":\"invalid_json\"}");
      continue;
    }

    String cmd = doc["cmd"] | "";
    if (cmd == "ping") {
      sendStatus(cfg, wifiConnected, false);
    } else if (cmd == "set_config") {
      if (doc["name"].is<const char*>()) cfg.name = doc["name"].as<String>();
      if (doc["personality"].is<const char*>()) cfg.personality = doc["personality"].as<String>();
      if (doc["age"].is<const char*>()) cfg.ageBand = doc["age"].as<String>();
      if (doc["city"].is<const char*>()) cfg.city = doc["city"].as<String>();
      if (doc["quietHours"].is<bool>()) cfg.quietHours = doc["quietHours"].as<bool>();
      if (doc["pushToTalk"].is<bool>()) cfg.pushToTalkOnly = doc["pushToTalk"].as<bool>();
      if (doc["safeMode"].is<bool>()) cfg.safeMode = doc["safeMode"].as<bool>();
      if (doc["wifiSsid"].is<const char*>()) {
        String s = doc["wifiSsid"].as<String>();
        if (!s.isEmpty()) cfg.wifiSsid = s;
      }
      if (doc["wifiPass"].is<const char*>()) {
        String p = doc["wifiPass"].as<String>();
        if (!p.isEmpty()) cfg.wifiPass = p;
      }
      if (doc["apiKey"].is<const char*>()) {
        String k = doc["apiKey"].as<String>();
        if (!k.isEmpty()) cfg.aiApiKey = k;
      }
      if (doc["relayUrl"].is<const char*>()) {
        cfg.aiRelayUrl = doc["relayUrl"].as<String>();
      }

      bipoConfigSave(cfg);
      bipoEyesSetMood(BipoMood::Happy);
      bipoAudioChime(520, 880, 180);
      sendStatus(cfg, wifiConnected, true);
      configChanged = true;
    } else if (cmd == "test_mood") {
      String m = doc["mood"] | "feliz";
      m.toUpperCase();
      bipoEyesSetMood(bipoMoodFromTag(m));
      bipoAudioChime(600, 780, 120);
      Serial.println("{\"ok\":true}");
    } else {
      Serial.println("{\"ok\":false,\"error\":\"unknown_cmd\"}");
    }
  }
  return configChanged;
}
