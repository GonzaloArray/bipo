#pragma once

#include <Arduino.h>

struct BipoConfig {
  String wifiSsid;
  String wifiPass;
  String name;
  String personality;  // "Curioso y divertido" | "Profe de robótica y ciencia" | "Compañero tranquilo de estudio"
  String ageBand;      // "6-8" | "9-12" | "13+"
  String city;
  bool quietHours;
  bool pushToTalkOnly;
  bool safeMode;
  String aiApiKey;
  String aiRelayUrl;   // Optional single-hop Bipo Cloud Relay URL (overrides direct OpenAI when set)
};

void bipoConfigLoad(BipoConfig& cfg);
void bipoConfigSave(const BipoConfig& cfg);
String bipoBuildChildSafeSystemPrompt(const BipoConfig& cfg);
