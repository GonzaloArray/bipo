#pragma once

#include <Arduino.h>
#include "bipo_audio.h"
#include "bipo_config.h"
#include "bipo_eyes.h"

struct BipoAiReply {
  bool ok = false;
  String transcript;
  String answerText;
  BipoMood mood = BipoMood::Happy;
};

BipoAiReply bipoAiAskVoice(const BipoConfig& cfg, const BipoAudioBuffer& micAudio, void (*onTick)());
