#pragma once

#include <Arduino.h>

struct BipoAudioBuffer {
  int16_t* samples = nullptr;
  size_t sampleCount = 0;
  size_t maxSamples = 0;
};

bool bipoAudioInit();
bool bipoAudioRecordWhileButtonHeld(BipoAudioBuffer& out, int buttonPin, void (*onTick)());
void bipoAudioPlayPcm(const uint8_t* pcmBytes, size_t byteLen, uint32_t sampleRate);
void bipoAudioChime(uint16_t freqStartHz, uint16_t freqEndHz, uint16_t durationMs);
void bipoAudioFree(BipoAudioBuffer& buf);
