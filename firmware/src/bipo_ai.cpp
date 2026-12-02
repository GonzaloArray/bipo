#include "bipo_ai.h"

#include <ArduinoJson.h>
#include <HTTPClient.h>
#include <WiFiClientSecure.h>
#include "bipo_pins.h"

static void writeWavHeader(uint8_t* dst, uint32_t pcmBytes, uint32_t sampleRate) {
  uint32_t fileSize = pcmBytes + 36;
  uint32_t byteRate = sampleRate * 2;  // 16-bit mono
  memcpy(dst + 0, "RIFF", 4);
  memcpy(dst + 4, &fileSize, 4);
  memcpy(dst + 8, "WAVE", 4);
  memcpy(dst + 12, "fmt ", 4);
  uint32_t sub1 = 16;
  uint16_t audioFmt = 1, channels = 1, blockAlign = 2, bitsPerSample = 16;
  memcpy(dst + 16, &sub1, 4);
  memcpy(dst + 20, &audioFmt, 2);
  memcpy(dst + 22, &channels, 2);
  memcpy(dst + 24, &sampleRate, 4);
  memcpy(dst + 28, &byteRate, 4);
  memcpy(dst + 32, &blockAlign, 2);
  memcpy(dst + 34, &bitsPerSample, 2);
  memcpy(dst + 36, "data", 4);
  memcpy(dst + 40, &pcmBytes, 4);
}

static bool isRetryableHttpCode(int code) {
  return code <= 0 || code == 408 || code == 429 || (code >= 500 && code < 600);
}

static void sleepWithTick(uint32_t ms, void (*onTick)()) {
  uint32_t start = millis();
  while (millis() - start < ms) {
    if (onTick) onTick();
    delay(20);
  }
}

static String runWhisperStt(const BipoConfig& cfg, const BipoAudioBuffer& micAudio, void (*onTick)()) {
  const uint32_t pcmBytes = micAudio.sampleCount * sizeof(int16_t);
  const String boundary = "----BipoAudioBoundary987654";

  String head = "--" + boundary + "\r\n";
  head += "Content-Disposition: form-data; name=\"model\"\r\n\r\nwhisper-1\r\n";
  head += "--" + boundary + "\r\n";
  head += "Content-Disposition: form-data; name=\"language\"\r\n\r\nes\r\n";
  head += "--" + boundary + "\r\n";
  head += "Content-Disposition: form-data; name=\"file\"; filename=\"voice.wav\"\r\n";
  head += "Content-Type: audio/wav\r\n\r\n";
  String tail = "\r\n--" + boundary + "--\r\n";

  const size_t totalLen = head.length() + 44 + pcmBytes + tail.length();
  uint8_t* body = static_cast<uint8_t*>(ps_malloc(totalLen));
  if (!body) return "";

  size_t off = 0;
  memcpy(body + off, head.c_str(), head.length());
  off += head.length();
  writeWavHeader(body + off, pcmBytes, BIPO_REC_SAMPLE_RATE);
  off += 44;
  memcpy(body + off, micAudio.samples, pcmBytes);
  off += pcmBytes;
  memcpy(body + off, tail.c_str(), tail.length());

  String text;
  for (int attempt = 0; attempt < 2; ++attempt) {
    WiFiClientSecure client;
    client.setInsecure();  // Replace with root CA bundle for production signed releases
    client.setTimeout(15);
    HTTPClient http;
    int code = -1;
    if (http.begin(client, "https://api.openai.com/v1/audio/transcriptions")) {
      http.setConnectTimeout(8000);
      http.setTimeout(15000);
      http.addHeader("Authorization", "Bearer " + cfg.aiApiKey);
      http.addHeader("Content-Type", "multipart/form-data; boundary=" + boundary);
      code = http.POST(body, totalLen);
      if (code == 200) {
        JsonDocument doc;
        if (!deserializeJson(doc, http.getString())) {
          text = doc["text"].as<String>();
        }
      }
      http.end();
    }
    if (code == 200 || !isRetryableHttpCode(code) || attempt == 1) {
      break;
    }
    sleepWithTick(450 * (attempt + 1), onTick);
  }

  free(body);
  text.trim();
  return text;
}

static String runChildSafeChat(const BipoConfig& cfg, const String& userText, void (*onTick)()) {
  JsonDocument req;
  req["model"] = "gpt-4o-mini";
  req["max_tokens"] = 140;
  req["temperature"] = 0.7;
  JsonArray msgs = req["messages"].to<JsonArray>();
  JsonObject sys = msgs.add<JsonObject>();
  sys["role"] = "system";
  sys["content"] = bipoBuildChildSafeSystemPrompt(cfg);
  JsonObject usr = msgs.add<JsonObject>();
  usr["role"] = "user";
  usr["content"] = userText;

  String payload;
  serializeJson(req, payload);

  String reply;
  for (int attempt = 0; attempt < 2; ++attempt) {
    WiFiClientSecure client;
    client.setInsecure();
    client.setTimeout(15);
    HTTPClient http;
    int code = -1;
    if (http.begin(client, "https://api.openai.com/v1/chat/completions")) {
      http.setConnectTimeout(8000);
      http.setTimeout(15000);
      http.addHeader("Authorization", "Bearer " + cfg.aiApiKey);
      http.addHeader("Content-Type", "application/json");
      code = http.POST(payload);
      if (code == 200) {
        JsonDocument doc;
        if (!deserializeJson(doc, http.getString())) {
          reply = doc["choices"][0]["message"]["content"].as<String>();
        }
      }
      http.end();
    }
    if (code == 200 || !isRetryableHttpCode(code) || attempt == 1) {
      break;
    }
    sleepWithTick(450 * (attempt + 1), onTick);
  }
  reply.trim();
  return reply;
}

static bool streamTtsToSpeaker(const BipoConfig& cfg, const String& spokenText, void (*onTick)()) {
  JsonDocument req;
  req["model"] = "tts-1";
  req["voice"] = "nova";  // Warm, friendly voice in Spanish
  req["response_format"] = "pcm";  // Raw 24 kHz 16-bit signed little-endian mono PCM!
  req["input"] = spokenText;

  String payload;
  serializeJson(req, payload);

  for (int attempt = 0; attempt < 2; ++attempt) {
    WiFiClientSecure client;
    client.setInsecure();
    client.setTimeout(20);
    HTTPClient http;
    if (!http.begin(client, "https://api.openai.com/v1/audio/speech")) {
      if (attempt == 1) return false;
      sleepWithTick(450, onTick);
      continue;
    }
    http.setConnectTimeout(8000);
    http.setTimeout(20000);
    http.addHeader("Authorization", "Bearer " + cfg.aiApiKey);
    http.addHeader("Content-Type", "application/json");

    int code = http.POST(payload);
    if (code != 200) {
      http.end();
      if (!isRetryableHttpCode(code) || attempt == 1) {
        return false;
      }
      sleepWithTick(450 * (attempt + 1), onTick);
      continue;
    }

    WiFiClient* stream = http.getStreamPtr();
    uint8_t chunk[2048];
    uint32_t lastByteMs = millis();

    while (http.connected() && (millis() - lastByteMs < 3500)) {
      size_t avail = stream->available();
      if (avail > 0) {
        size_t toRead = min(avail, sizeof(chunk));
        // Keep even byte alignment for 16-bit PCM samples
        toRead &= ~static_cast<size_t>(1);
        if (toRead > 0) {
          int n = stream->readBytes(chunk, toRead);
          if (n > 0) {
            bipoAudioPlayPcm(chunk, static_cast<size_t>(n), BIPO_PLAY_SAMPLE_RATE);
            lastByteMs = millis();
          }
        }
      } else {
        delay(5);
      }
      if (onTick) onTick();
    }

    http.end();
    return true;
  }

  return false;
}

BipoAiReply bipoAiAskVoice(const BipoConfig& cfg, const BipoAudioBuffer& micAudio, void (*onTick)()) {
  BipoAiReply out;
  if (cfg.aiApiKey.isEmpty()) {
    return out;
  }

  // Step 1: Speech-to-Text (Spanish)
  out.transcript = runWhisperStt(cfg, micAudio, onTick);
  if (out.transcript.isEmpty()) return out;
  if (onTick) onTick();

  // Step 2: Child-safe Spanish LLM answer with mood tag
  String rawAnswer = runChildSafeChat(cfg, out.transcript, onTick);
  if (rawAnswer.isEmpty()) return out;

  // Parse leading mood tag e.g. "[FELIZ] ¡Hola!"
  out.mood = BipoMood::Happy;
  out.answerText = rawAnswer;
  if (rawAnswer.startsWith("[")) {
    int closeIdx = rawAnswer.indexOf(']');
    if (closeIdx > 1 && closeIdx < 16) {
      String tag = rawAnswer.substring(1, closeIdx);
      out.mood = bipoMoodFromTag(tag);
      out.answerText = rawAnswer.substring(closeIdx + 1);
      out.answerText.trim();
    }
  }

  // Step 3: Animate happy mood + stream spoken TTS voice straight to speaker!
  bipoEyesSetMood(out.mood);
  out.ok = streamTtsToSpeaker(cfg, out.answerText, onTick);
  return out;
}
