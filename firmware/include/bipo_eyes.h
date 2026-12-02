#pragma once

#include <Arduino.h>

enum class BipoMood {
  Idle,
  Listening,
  Thinking,
  Happy,
  Laugh,
  Love,
  Surprise,
  Setup,
  Error,
};

void bipoEyesInit();
void bipoEyesSetMood(BipoMood mood);
void bipoEyesSetBrightness(uint8_t level);  // 0..255
void bipoEyesTick();
BipoMood bipoMoodFromTag(const String& tag);
