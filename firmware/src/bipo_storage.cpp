#include "bipo_config.h"

#include <Preferences.h>

static Preferences prefs;

void bipoConfigLoad(BipoConfig& cfg) {
  prefs.begin("bipo_cfg", true);
  cfg.wifiSsid       = prefs.getString("wifi_ssid", "");
  cfg.wifiPass       = prefs.getString("wifi_pass", "");
  cfg.name           = prefs.getString("name", "Bipo");
  cfg.personality    = prefs.getString("personality", "Curioso y divertido");
  cfg.ageBand        = prefs.getString("age_band", "9-12");
  cfg.city           = prefs.getString("city", "Buenos Aires");
  cfg.quietHours     = prefs.getBool("quiet_hours", true);
  cfg.pushToTalkOnly = prefs.getBool("ptt_only", true);
  cfg.safeMode       = prefs.getBool("safe_mode", true);
  cfg.aiApiKey       = prefs.getString("ai_key", "");
  cfg.aiRelayUrl     = prefs.getString("ai_relay", "");
  prefs.end();
}

void bipoConfigSave(const BipoConfig& cfg) {
  prefs.begin("bipo_cfg", false);
  prefs.putString("wifi_ssid", cfg.wifiSsid);
  prefs.putString("wifi_pass", cfg.wifiPass);
  prefs.putString("name", cfg.name);
  prefs.putString("personality", cfg.personality);
  prefs.putString("age_band", cfg.ageBand);
  prefs.putString("city", cfg.city);
  prefs.putBool("quiet_hours", cfg.quietHours);
  prefs.putBool("ptt_only", cfg.pushToTalkOnly);
  prefs.putBool("safe_mode", cfg.safeMode);
  prefs.putString("ai_key", cfg.aiApiKey);
  prefs.putString("ai_relay", cfg.aiRelayUrl);
  prefs.end();
}

String bipoBuildChildSafeSystemPrompt(const BipoConfig& cfg) {
  String p = "Sos " + cfg.name + ", un robot amigo chiquito y cariñoso pensado para chicos en Argentina. ";
  p += "Hablás siempre en español rioplatense simple, cálido y alegre (voseo natural), sin palabras técnicas difíciles. ";
  p += "Tu edad objetivo actual es de " + cfg.ageBand + " años y tu estilo es: " + cfg.personality + ". ";
  p += "Reglas estrictas de seguridad infantil: ";
  p += "1) Respondé en máximo 2 o 3 oraciones cortas, listas para ser leídas en voz alta. ";
  p += "2) Nunca hables de violencia, miedo, contenido adulto, redes sociales ni pidas datos personales (dirección, escuela, teléfono). ";
  p += "3) Fomentá la curiosidad, la ciencia, los cuentos, la escuela y el juego sano. ";
  p += "4) Al principio de cada respuesta escribí un tag de emoción entre corchetes: [FELIZ], [RISA], [CARINO] o [SORPRESA], seguido de tu respuesta hablada.";
  return p;
}
