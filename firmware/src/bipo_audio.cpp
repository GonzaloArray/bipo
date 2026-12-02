#include "bipo_audio.h"

#include <driver/i2s.h>
#include <math.h>
#include "bipo_pins.h"

static bool audioReady = false;

bool bipoAudioInit() {
  // 1. INMP441 Microphone RX on I2S_NUM_0 (32-bit slots -> shifted to 16-bit PCM)
  i2s_config_t rxCfg = {};
  rxCfg.mode = static_cast<i2s_mode_t>(I2S_MODE_MASTER | I2S_MODE_RX);
  rxCfg.sample_rate = BIPO_REC_SAMPLE_RATE;
  rxCfg.bits_per_sample = I2S_BITS_PER_SAMPLE_32BIT;
  rxCfg.channel_format = I2S_CHANNEL_FMT_ONLY_LEFT;
  rxCfg.communication_format = I2S_COMM_FORMAT_STAND_I2S;
  rxCfg.intr_alloc_flags = ESP_INTR_FLAG_LEVEL1;
  rxCfg.dma_buf_count = 8;
  rxCfg.dma_buf_len = 256;
  rxCfg.use_apll = false;

  i2s_pin_config_t rxPins = {};
  rxPins.bck_io_num = PIN_MIC_SCK;
  rxPins.ws_io_num = PIN_MIC_WS;
  rxPins.data_out_num = I2S_PIN_NO_CHANGE;
  rxPins.data_in_num = PIN_MIC_SD;

  if (i2s_driver_install(I2S_NUM_0, &rxCfg, 0, nullptr) != ESP_OK) return false;
  if (i2s_set_pin(I2S_NUM_0, &rxPins) != ESP_OK) return false;

  // 2. MAX98357A Speaker Amplifier TX on I2S_NUM_1 (16-bit mono PCM)
  i2s_config_t txCfg = {};
  txCfg.mode = static_cast<i2s_mode_t>(I2S_MODE_MASTER | I2S_MODE_TX);
  txCfg.sample_rate = BIPO_PLAY_SAMPLE_RATE;
  txCfg.bits_per_sample = I2S_BITS_PER_SAMPLE_16BIT;
  txCfg.channel_format = I2S_CHANNEL_FMT_ONLY_LEFT;
  txCfg.communication_format = I2S_COMM_FORMAT_STAND_I2S;
  txCfg.intr_alloc_flags = ESP_INTR_FLAG_LEVEL1;
  txCfg.dma_buf_count = 8;
  txCfg.dma_buf_len = 512;
  txCfg.use_apll = false;
  txCfg.tx_desc_auto_clear = true;

  i2s_pin_config_t txPins = {};
  txPins.bck_io_num = PIN_SPK_BCLK;
  txPins.ws_io_num = PIN_SPK_LRC;
  txPins.data_out_num = PIN_SPK_DIN;
  txPins.data_in_num = I2S_PIN_NO_CHANGE;

  if (i2s_driver_install(I2S_NUM_1, &txCfg, 0, nullptr) != ESP_OK) return false;
  if (i2s_set_pin(I2S_NUM_1, &txPins) != ESP_OK) return false;

  audioReady = true;
  return true;
}

bool bipoAudioRecordWhileButtonHeld(BipoAudioBuffer& out, int buttonPin, void (*onTick)()) {
  if (!audioReady) return false;
  bipoAudioFree(out);

  out.maxSamples = BIPO_REC_SAMPLE_RATE * BIPO_MAX_REC_SECONDS;
  out.samples = static_cast<int16_t*>(ps_malloc(out.maxSamples * sizeof(int16_t)));
  if (!out.samples) return false;
  out.sampleCount = 0;

  int32_t rawBuf[256];
  i2s_zero_dma_buffer(I2S_NUM_0);

  while (digitalRead(buttonPin) == LOW && out.sampleCount < out.maxSamples) {
    size_t bytesRead = 0;
    i2s_read(I2S_NUM_0, rawBuf, sizeof(rawBuf), &bytesRead, pdMS_TO_TICKS(40));
    size_t n = bytesRead / sizeof(int32_t);
    for (size_t i = 0; i < n && out.sampleCount < out.maxSamples; i++) {
      // INMP441 sends 24-bit left-aligned signed sample in 32-bit word -> shift + soft gain
      int32_t s = (rawBuf[i] >> 14);
      if (s > 32767) s = 32767;
      if (s < -32768) s = -32768;
      out.samples[out.sampleCount++] = static_cast<int16_t>(s);
    }
    if (onTick) onTick();
  }

  // Require at least 0.35s of audio to avoid accidental micro-taps
  return out.sampleCount >= (BIPO_REC_SAMPLE_RATE * 35 / 100);
}

void bipoAudioPlayPcm(const uint8_t* pcmBytes, size_t byteLen, uint32_t sampleRate) {
  if (!audioReady || !pcmBytes || byteLen == 0) return;
  i2s_set_sample_rates(I2S_NUM_1, sampleRate);
  size_t written = 0;
  i2s_write(I2S_NUM_1, pcmBytes, byteLen, &written, portMAX_DELAY);
  i2s_zero_dma_buffer(I2S_NUM_1);
}

void bipoAudioChime(uint16_t freqStartHz, uint16_t freqEndHz, uint16_t durationMs) {
  if (!audioReady) return;
  const uint32_t sr = BIPO_PLAY_SAMPLE_RATE;
  const size_t totalSamples = (sr * durationMs) / 1000;
  int16_t chunk[256];
  float phase = 0.0f;

  i2s_set_sample_rates(I2S_NUM_1, sr);
  size_t pos = 0;
  while (pos < totalSamples) {
    size_t n = min((size_t)256, totalSamples - pos);
    for (size_t i = 0; i < n; i++) {
      float t = static_cast<float>(pos + i) / static_cast<float>(totalSamples);
      float freq = freqStartHz + (freqEndHz - freqStartHz) * t;
      float env = sinf(t * 3.14159265f);  // smooth fade-in/out (zero click)
      phase += 2.0f * 3.14159265f * freq / static_cast<float>(sr);
      chunk[i] = static_cast<int16_t>(sinf(phase) * env * 6500.0f);
    }
    size_t written = 0;
    i2s_write(I2S_NUM_1, chunk, n * sizeof(int16_t), &written, portMAX_DELAY);
    pos += n;
  }
  i2s_zero_dma_buffer(I2S_NUM_1);
}

void bipoAudioFree(BipoAudioBuffer& buf) {
  if (buf.samples) {
    free(buf.samples);
    buf.samples = nullptr;
  }
  buf.sampleCount = 0;
  buf.maxSamples = 0;
}
