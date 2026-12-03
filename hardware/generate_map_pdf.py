#!/usr/bin/env python3
"""
Generate Bipo's printable 8-page Educational Step-by-Step Workbook PDF (A4 Landscape).

Output:
  - hardware/bipo-mapa-de-armado.pdf
  - public/downloads/bipo-mapa-de-armado.pdf

Structure (1 dedicated learning template per step — 8 pages total):
  Page 1: Portada + Mapa de Ruta + Tablero de Reconocimiento de Módulos
  Page 2: Plantilla Paso 1 — Abrí tu kit y conocé cómo funciona un robot modular
  Page 3: Plantilla Paso 2 — Conectá la pantalla de expresiones (los ojos de Bipo)
  Page 4: Plantilla Paso 3 — Conectá el micrófono digital (el oído de Bipo)
  Page 5: Plantilla Paso 4 — Conectá el amplificador y el parlante (la voz de Bipo)
  Page 6: Plantilla Paso 5 — Colocá el botón lateral y cerrá la carcasa
  Page 7: Plantilla Paso 6 — Conectalo por USB-C y despertá su Inteligencia Artificial
  Page 8: Certificado de Primer Robot con IA + Guía Rápida + 6 Desafíos Didácticos
"""

from __future__ import annotations

import base64
import os
import re
import shutil
import subprocess
import tempfile
import urllib.request

CHROME_BIN = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
FONT_CSS_URL = "https://fonts.googleapis.com/css?family=Plus+Jakarta+Sans:700,800|Inter:400,500,600,700"
EXPECTED_PAGES = 8


def fetch_inlined_fonts_css() -> str:
    """Download legacy single-file TTF Google Fonts and inline them as base64 data URIs."""
    req = urllib.request.Request(FONT_CSS_URL, headers={"User-Agent": "Mozilla/5.0 (Windows NT 6.1)"})
    css = urllib.request.urlopen(req, timeout=20).read().decode("utf-8")

    def replace_url(match: re.Match[str]) -> str:
        url = match.group(1)
        data = urllib.request.urlopen(url, timeout=20).read()
        b64 = base64.b64encode(data).decode("ascii")
        return f"url(data:font/ttf;base64,{b64})"

    return re.sub(r"url\((https://[^)]+)\)", replace_url, css)


BIPO_LOGO_SVG = """
<svg width="42" height="33" viewBox="0 0 40 31" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect x="34.2" y="10.2" width="4.1" height="10.4" rx="2.05" fill="#1c8ce0"/>
  <rect x="1.5" y="1.5" width="33.5" height="28" rx="8.4" fill="#ffffff" stroke="#18202c" stroke-width="1.6"/>
  <rect x="3.6" y="11.2" width="1.65" height="8.6" rx="0.82" fill="#18202c"/>
  <rect x="7.3" y="5.6" width="21.9" height="16" rx="4.4" fill="#0d1118"/>
  <rect x="12.1" y="10.8" width="4.1" height="5.5" rx="2.05" fill="#6cc8ff"/>
  <rect x="20.3" y="10.8" width="4.1" height="5.5" rx="2.05" fill="#6cc8ff"/>
  <circle cx="13.4" cy="12.1" r="0.85" fill="#ffffff"/>
  <circle cx="21.6" cy="12.1" r="0.85" fill="#ffffff"/>
  <g fill="#5b5a55">
    <circle cx="13.4" cy="25.1" r="0.75"/><circle cx="15.8" cy="25.1" r="0.75"/>
    <circle cx="18.25" cy="25.1" r="0.75"/><circle cx="20.7" cy="25.1" r="0.75"/>
    <circle cx="23.1" cy="25.1" r="0.75"/>
  </g>
</svg>
"""

STEP_SVGS: dict[int, str] = {
    1: """<svg viewBox="0 0 380 210" fill="none" xmlns="http://www.w3.org/2000/svg">
      <!-- Workbench surface -->
      <rect x="10" y="14" width="360" height="184" rx="16" fill="#faf7f0" stroke="#d5ccb8" stroke-width="1.5"/>
      <!-- Open Kit Box -->
      <rect x="26" y="68" width="166" height="106" rx="10" fill="#d8b989" stroke="#7c5d32" stroke-width="2.2"/>
      <path d="M26 72 L48 30 L192 30 L192 72 Z" fill="#e6cfa9" stroke="#7c5d32" stroke-width="2.2"/>
      <text x="115" y="55" text-anchor="middle" fill="#694d26" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="800">KIT BIPO · IA</text>
      <!-- Parts inside box -->
      <rect x="38" y="80" width="42" height="36" rx="6" fill="#18202c" stroke="#7c5d32" stroke-width="1.4"/>
      <rect x="46" y="88" width="18" height="14" rx="2.5" fill="#cbd5e1"/>
      <text x="59" y="111" text-anchor="middle" fill="#94a3b8" font-family="Inter, sans-serif" font-size="6.5" font-weight="700">CEREBRO</text>

      <rect x="88" y="80" width="42" height="36" rx="6" fill="#0d1118" stroke="#1c8ce0" stroke-width="1.6"/>
      <rect x="97" y="90" width="8" height="12" rx="4" fill="#6cc8ff"/>
      <rect x="113" y="90" width="8" height="12" rx="4" fill="#6cc8ff"/>
      <text x="109" y="111" text-anchor="middle" fill="#94a3b8" font-family="Inter, sans-serif" font-size="6.5" font-weight="700">PANTALLA</text>

      <circle cx="159" cy="98" r="16" fill="#1a2230" stroke="#1c8ce0" stroke-width="1.6"/>
      <circle cx="159" cy="98" r="5" fill="#f5a623"/>
      <text x="159" y="124" text-anchor="middle" fill="#5e4523" font-family="Inter, sans-serif" font-size="6.5" font-weight="700">MIC</text>

      <rect x="38" y="126" width="54" height="36" rx="6" fill="#5b21b6" stroke="#8b5cf6" stroke-width="1.5"/>
      <text x="65" y="147" text-anchor="middle" fill="#ffffff" font-family="Inter, sans-serif" font-size="7" font-weight="700">AUDIO</text>

      <rect x="102" y="126" width="48" height="36" rx="8" fill="#ffffff" stroke="#7c5d32" stroke-width="1.5"/>
      <rect x="150" y="138" width="7" height="12" rx="3.5" fill="#1c8ce0"/>
      <text x="126" y="147" text-anchor="middle" fill="#18202c" font-family="Inter, sans-serif" font-size="7" font-weight="700">CARCASA</text>

      <!-- Tools next to box -->
      <rect x="216" y="54" width="136" height="44" rx="10" fill="#ffffff" stroke="#18202c" stroke-width="1.8"/>
      <rect x="228" y="68" width="46" height="16" rx="8" fill="#5ec2ff" stroke="#1c8ce0" stroke-width="1.6"/>
      <rect x="274" y="73" width="38" height="6" rx="3" fill="#94a3b8" stroke="#475569" stroke-width="1"/>
      <circle cx="328" cy="76" r="5" fill="#cbd5e1" stroke="#475569" stroke-width="1.2"/>
      <text x="284" y="45" text-anchor="middle" fill="#18202c" font-family="Plus Jakarta Sans, sans-serif" font-size="9.5" font-weight="800">HERRAMIENTAS INCLUIDAS</text>

      <!-- Input -> Process -> Output learning diagram -->
      <rect x="216" y="118" width="136" height="58" rx="10" fill="#eef7ff" stroke="#1c8ce0" stroke-width="1.8"/>
      <text x="284" y="134" text-anchor="middle" fill="#0e4a7b" font-family="Plus Jakarta Sans, sans-serif" font-size="8.5" font-weight="800">CICLO DE UN ROBOT</text>
      <rect x="224" y="142" width="36" height="24" rx="5" fill="#ffffff" stroke="#1c8ce0" stroke-width="1.2"/>
      <text x="242" y="157" text-anchor="middle" fill="#18202c" font-family="Inter, sans-serif" font-size="6.8" font-weight="700">ENTRA</text>
      <text x="264" y="157" text-anchor="middle" fill="#1c8ce0" font-family="Inter, sans-serif" font-size="9" font-weight="800">→</text>
      <rect x="268" y="142" width="36" height="24" rx="5" fill="#1c8ce0"/>
      <text x="286" y="157" text-anchor="middle" fill="#ffffff" font-family="Inter, sans-serif" font-size="6.8" font-weight="700">PIENSA</text>
      <text x="308" y="157" text-anchor="middle" fill="#1c8ce0" font-family="Inter, sans-serif" font-size="9" font-weight="800">→</text>
      <rect x="312" y="142" width="34" height="24" rx="5" fill="#ffffff" stroke="#1c8ce0" stroke-width="1.2"/>
      <text x="329" y="157" text-anchor="middle" fill="#18202c" font-family="Inter, sans-serif" font-size="6.8" font-weight="700">SALE</text>
    </svg>""",
    2: """<svg viewBox="0 0 380 210" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="10" y="14" width="360" height="184" rx="16" fill="#faf7f0" stroke="#d5ccb8" stroke-width="1.5"/>
      <!-- ESP32-S3 Brain Module -->
      <rect x="28" y="38" width="110" height="134" rx="12" fill="#18202c" stroke="#334155" stroke-width="2.2"/>
      <rect x="20" y="88" width="12" height="32" rx="3" fill="#94a3b8" stroke="#475569" stroke-width="1.4"/>
      <rect x="48" y="64" width="52" height="44" rx="5" fill="#cbd5e1"/>
      <text x="74" y="90" text-anchor="middle" fill="#18202c" font-family="Plus Jakarta Sans, sans-serif" font-size="9" font-weight="800">ESP32-S3</text>
      <text x="83" y="54" text-anchor="middle" fill="#6cc8ff" font-family="Inter, sans-serif" font-size="8" font-weight="700">CEREBRO IA</text>
      <text x="83" y="156" text-anchor="middle" fill="#94a3b8" font-family="Inter, sans-serif" font-size="7.5" font-weight="600">3V3 · GND · GPIO 8–13</text>

      <!-- Color-coded wires (7 lines) -->
      <path d="M138 56 C174 56, 186 52, 224 52" stroke="#ef4444" stroke-width="4" stroke-linecap="round"/>
      <path d="M138 72 C174 72, 186 70, 224 70" stroke="#1f2937" stroke-width="4" stroke-linecap="round"/>
      <path d="M138 88 C174 88, 186 88, 224 88" stroke="#f59e0b" stroke-width="4" stroke-linecap="round"/>
      <path d="M138 104 C174 104, 186 106, 224 106" stroke="#22c55e" stroke-width="4" stroke-linecap="round"/>
      <path d="M138 120 C174 120, 186 124, 224 124" stroke="#38bdf8" stroke-width="4" stroke-linecap="round"/>
      <path d="M138 136 C174 136, 186 142, 224 142" stroke="#a855f7" stroke-width="4" stroke-linecap="round"/>
      <path d="M138 152 C174 152, 186 160, 224 160" stroke="#ec4899" stroke-width="4" stroke-linecap="round"/>

      <!-- Wire labels -->
      <rect x="160" y="25" width="44" height="16" rx="8" fill="#1c8ce0"/>
      <text x="182" y="36" text-anchor="middle" fill="#ffffff" font-family="Inter, sans-serif" font-size="7.5" font-weight="700">7 CABLES</text>

      <!-- ST7789 IPS Display -->
      <rect x="224" y="32" width="128" height="146" rx="16" fill="#0d1118" stroke="#1c8ce0" stroke-width="2.6"/>
      <rect x="238" y="48" width="100" height="94" rx="10" fill="#111827" stroke="#253247" stroke-width="1.5"/>
      <!-- Glowing animated eyes -->
      <rect x="256" y="76" width="22" height="36" rx="11" fill="#6cc8ff"/>
      <rect x="298" y="76" width="22" height="36" rx="11" fill="#6cc8ff"/>
      <circle cx="263" cy="86" r="4" fill="#ffffff"/>
      <circle cx="305" cy="86" r="4" fill="#ffffff"/>
      <text x="288" y="162" text-anchor="middle" fill="#6cc8ff" font-family="Plus Jakarta Sans, sans-serif" font-size="8.5" font-weight="800">PANTALLA IPS 240×240</text>
    </svg>""",
    3: """<svg viewBox="0 0 380 210" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="10" y="14" width="360" height="184" rx="16" fill="#faf7f0" stroke="#d5ccb8" stroke-width="1.5"/>
      <!-- Voice sound waves -->
      <text x="48" y="60" text-anchor="middle" fill="#0e4a7b" font-family="Plus Jakarta Sans, sans-serif" font-size="8" font-weight="800">TU VOZ</text>
      <path d="M36 74 C22 92, 22 118, 36 136" stroke="#1c8ce0" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M52 84 C42 96, 42 114, 52 126" stroke="#1c8ce0" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M68 94 C62 100, 62 110, 68 116" stroke="#6cc8ff" stroke-width="3.5" stroke-linecap="round"/>

      <!-- Circular INMP441 Microphone -->
      <circle cx="122" cy="105" r="36" fill="#18202c" stroke="#1c8ce0" stroke-width="2.6"/>
      <circle cx="122" cy="105" r="12" fill="#f5a623" stroke="#fde68a" stroke-width="2"/>
      <circle cx="122" cy="105" r="4" fill="#18202c"/>
      <text x="122" y="160" text-anchor="middle" fill="#18202c" font-family="Plus Jakarta Sans, sans-serif" font-size="8.5" font-weight="800">MICRÓFONO INMP441</text>

      <!-- Digital 0/1 stream + wires -->
      <path d="M158 84 L234 84" stroke="#ef4444" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M158 98 L234 98" stroke="#1f2937" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M158 112 L234 112" stroke="#22c55e" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M158 126 L234 126" stroke="#38bdf8" stroke-width="3.6" stroke-linecap="round"/>
      <rect x="166" y="42" width="60" height="24" rx="8" fill="#eef7ff" stroke="#1c8ce0" stroke-width="1.4"/>
      <text x="196" y="57" text-anchor="middle" fill="#0e4a7b" font-family="Inter, sans-serif" font-size="8" font-weight="700">01011010</text>
      <text x="196" y="148" text-anchor="middle" fill="#545b68" font-family="Inter, sans-serif" font-size="7.5" font-weight="700">AUDIO DIGITAL I2S</text>

      <!-- ESP32-S3 Brain -->
      <rect x="234" y="42" width="118" height="126" rx="12" fill="#18202c" stroke="#334155" stroke-width="2.2"/>
      <rect x="256" y="70" width="74" height="48" rx="6" fill="#cbd5e1"/>
      <text x="293" y="98" text-anchor="middle" fill="#18202c" font-family="Plus Jakarta Sans, sans-serif" font-size="9.5" font-weight="800">CEREBRO IA</text>
      <text x="293" y="140" text-anchor="middle" fill="#6cc8ff" font-family="Inter, sans-serif" font-size="7.8" font-weight="700">GPIO 40 · 41 · 42</text>
      <text x="293" y="154" text-anchor="middle" fill="#94a3b8" font-family="Inter, sans-serif" font-size="7" font-weight="600">L/R conectado a GND</text>
    </svg>""",
    4: """<svg viewBox="0 0 380 210" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="10" y="14" width="360" height="184" rx="16" fill="#faf7f0" stroke="#d5ccb8" stroke-width="1.5"/>
      <!-- Brain -->
      <rect x="24" y="50" width="90" height="110" rx="10" fill="#18202c" stroke="#334155" stroke-width="2"/>
      <rect x="38" y="74" width="62" height="38" rx="5" fill="#cbd5e1"/>
      <text x="69" y="97" text-anchor="middle" fill="#18202c" font-family="Plus Jakarta Sans, sans-serif" font-size="8.5" font-weight="800">CEREBRO IA</text>
      <text x="69" y="136" text-anchor="middle" fill="#6cc8ff" font-family="Inter, sans-serif" font-size="7" font-weight="700">GPIO 21 · 47 · 48</text>
      <text x="69" y="148" text-anchor="middle" fill="#94a3b8" font-family="Inter, sans-serif" font-size="7" font-weight="600">5V + GND</text>

      <!-- Wires Brain -> Amp -->
      <path d="M114 82 L152 82" stroke="#ef4444" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M114 96 L152 96" stroke="#22c55e" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M114 110 L152 110" stroke="#38bdf8" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M114 124 L152 124" stroke="#f59e0b" stroke-width="3.5" stroke-linecap="round"/>

      <!-- MAX98357A Amp -->
      <rect x="152" y="64" width="76" height="82" rx="10" fill="#5b21b6" stroke="#8b5cf6" stroke-width="2.4"/>
      <rect x="172" y="84" width="36" height="32" rx="5" fill="#2e1065"/>
      <text x="190" y="103" text-anchor="middle" fill="#e9d5ff" font-family="Plus Jakarta Sans, sans-serif" font-size="8" font-weight="800">AMP 3W</text>
      <text x="190" y="135" text-anchor="middle" fill="#ddd6fe" font-family="Inter, sans-serif" font-size="7" font-weight="700">MAX98357A</text>
      <text x="190" y="54" text-anchor="middle" fill="#5b21b6" font-family="Plus Jakarta Sans, sans-serif" font-size="8" font-weight="800">POTENCIADOR</text>

      <!-- Amp -> Speaker (+ / -) -->
      <path d="M228 96 L262 96" stroke="#ef4444" stroke-width="4" stroke-linecap="round"/>
      <path d="M228 114 L262 114" stroke="#1f2937" stroke-width="4" stroke-linecap="round"/>
      <text x="245" y="90" text-anchor="middle" fill="#dc2626" font-family="Inter, sans-serif" font-size="9" font-weight="800">+</text>
      <text x="245" y="130" text-anchor="middle" fill="#18202c" font-family="Inter, sans-serif" font-size="9" font-weight="800">−</text>

      <!-- Speaker -->
      <rect x="262" y="54" width="64" height="102" rx="12" fill="#1f242d" stroke="#475569" stroke-width="2.2"/>
      <circle cx="294" cy="105" r="22" fill="#0d1118" stroke="#64748b" stroke-width="2.2"/>
      <circle cx="294" cy="105" r="9" fill="#5ec2ff"/>
      <text x="294" y="172" text-anchor="middle" fill="#18202c" font-family="Plus Jakarta Sans, sans-serif" font-size="8" font-weight="800">PARLANTE 4Ω 3W</text>

      <!-- Output voice waves -->
      <path d="M336 86 C346 96, 346 114, 336 124" stroke="#f59e0b" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M348 76 C362 92, 362 118, 348 134" stroke="#f59e0b" stroke-width="2.8" stroke-linecap="round" opacity="0.7"/>
    </svg>""",
    5: """<svg viewBox="0 0 380 210" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="10" y="14" width="360" height="184" rx="16" fill="#faf7f0" stroke="#d5ccb8" stroke-width="1.5"/>
      <!-- Front Shell -->
      <rect x="34" y="42" width="106" height="122" rx="22" fill="#ffffff" stroke="#8a8172" stroke-width="2.4"/>
      <rect x="52" y="60" width="70" height="56" rx="11" fill="#0d1118"/>
      <rect x="66" y="78" width="14" height="22" rx="7" fill="#6cc8ff"/>
      <rect x="94" y="78" width="14" height="22" rx="7" fill="#6cc8ff"/>
      <g fill="#64748b">
        <circle cx="72" cy="134" r="2.2"/><circle cx="82" cy="134" r="2.2"/>
        <circle cx="92" cy="134" r="2.2"/><circle cx="102" cy="134" r="2.2"/>
      </g>
      <text x="87" y="180" text-anchor="middle" fill="#18202c" font-family="Plus Jakarta Sans, sans-serif" font-size="8.5" font-weight="800">TAPA FRONTAL</text>

      <!-- Join Arrows -->
      <path d="M148 103 L178 103 M156 95 L148 103 L156 111 M170 95 L178 103 L170 111" stroke="#1c8ce0" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>

      <!-- Rear Shell with left USB-C slot + 4 screws + right single button -->
      <rect x="188" y="42" width="106" height="122" rx="22" fill="#ece6da" stroke="#8a8172" stroke-width="2.4"/>
      <!-- Recessed USB-C port on left -->
      <rect x="184" y="88" width="10" height="30" rx="4" fill="#18202c"/>
      <text x="163" y="140" text-anchor="middle" fill="#545b68" font-family="Inter, sans-serif" font-size="7" font-weight="700">USB-C</text>

      <!-- 4 corner screw holes -->
      <circle cx="206" cy="60" r="5" fill="#94a3b8" stroke="#475569" stroke-width="1.5"/>
      <circle cx="276" cy="60" r="5" fill="#94a3b8" stroke="#475569" stroke-width="1.5"/>
      <circle cx="206" cy="146" r="5" fill="#94a3b8" stroke="#475569" stroke-width="1.5"/>
      <circle cx="276" cy="146" r="5" fill="#94a3b8" stroke="#475569" stroke-width="1.5"/>
      <text x="241" y="106" text-anchor="middle" fill="#545b68" font-family="Plus Jakarta Sans, sans-serif" font-size="8.5" font-weight="800">4 TORNILLOS</text>
      <text x="241" y="118" text-anchor="middle" fill="#545b68" font-family="Inter, sans-serif" font-size="7.5" font-weight="600">M2.5 × 8 mm</text>
      <text x="241" y="180" text-anchor="middle" fill="#18202c" font-family="Plus Jakarta Sans, sans-serif" font-size="8.5" font-weight="800">CHASIS TRASERO</text>

      <!-- Right Side Button clicking in -->
      <rect x="304" y="78" width="12" height="50" rx="5" fill="#1c8ce0"/>
      <rect x="314" y="85" width="22" height="36" rx="11" fill="#6cc8ff" stroke="#1c8ce0" stroke-width="2.2"/>
      <path d="M362 103 L342 103 M349 96 L342 103 L349 110" stroke="#1c8ce0" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
      <text x="334" y="66" text-anchor="middle" fill="#0e4a7b" font-family="Plus Jakarta Sans, sans-serif" font-size="8" font-weight="800">BOTÓN ÚNICO</text>
      <text x="334" y="142" text-anchor="middle" fill="#545b68" font-family="Inter, sans-serif" font-size="7" font-weight="700">GPIO 0 → GND</text>
    </svg>""",
    6: """<svg viewBox="0 0 380 210" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="10" y="14" width="360" height="184" rx="16" fill="#faf7f0" stroke="#d5ccb8" stroke-width="1.5"/>
      <!-- USB-C cable -->
      <path d="M24 128 C52 128, 56 102, 82 102" stroke="#334155" stroke-width="6" stroke-linecap="round"/>
      <rect x="78" y="94" width="18" height="16" rx="4" fill="#475569"/>
      <text x="50" y="148" text-anchor="middle" fill="#475569" font-family="Inter, sans-serif" font-size="7.5" font-weight="700">CABLE USB-C</text>

      <!-- Assembled Smiling Bipo -->
      <rect x="94" y="48" width="114" height="106" rx="22" fill="#ffffff" stroke="#8a8172" stroke-width="2.4"/>
      <rect x="208" y="82" width="12" height="34" rx="6" fill="#6cc8ff" stroke="#1c8ce0" stroke-width="2"/>
      <rect x="112" y="66" width="78" height="58" rx="12" fill="#0d1118"/>
      <path d="M128 96 Q137 82 146 96" stroke="#78d2ff" stroke-width="4" stroke-linecap="round"/>
      <path d="M156 96 Q165 82 174 96" stroke="#78d2ff" stroke-width="4" stroke-linecap="round"/>
      <g fill="#64748b">
        <circle cx="139" cy="138" r="2"/><circle cx="151" cy="138" r="2"/><circle cx="163" cy="138" r="2"/>
      </g>

      <!-- Speech Bubble -->
      <rect x="228" y="34" width="126" height="44" rx="14" fill="#1c8ce0"/>
      <path d="M240 76 L226 88 L254 78 Z" fill="#1c8ce0"/>
      <text x="291" y="54" text-anchor="middle" fill="#ffffff" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="800">¡Hola! Soy Bipo</text>
      <text x="291" y="68" text-anchor="middle" fill="#dbeafe" font-family="Inter, sans-serif" font-size="7.8" font-weight="600">¿Qué aprendemos hoy?</text>

      <!-- 4-step AI Loop Card -->
      <rect x="228" y="96" width="126" height="84" rx="12" fill="#eef7ff" stroke="#1c8ce0" stroke-width="1.8"/>
      <text x="291" y="112" text-anchor="middle" fill="#0e4a7b" font-family="Plus Jakarta Sans, sans-serif" font-size="8" font-weight="800">ASÍ FUNCIONA LA IA</text>
      <text x="238" y="128" fill="#18202c" font-family="Inter, sans-serif" font-size="7.5" font-weight="600">1. Tu voz → Texto</text>
      <text x="238" y="142" fill="#18202c" font-family="Inter, sans-serif" font-size="7.5" font-weight="600">2. IA piensa según edad</text>
      <text x="238" y="156" fill="#18202c" font-family="Inter, sans-serif" font-size="7.5" font-weight="600">3. Texto → Voz clara</text>
      <text x="238" y="170" fill="#18202c" font-family="Inter, sans-serif" font-size="7.5" font-weight="600">4. Gestos en pantalla</text>
    </svg>""",
}


STEPS_DATA = [
    {
        "num": 1,
        "badge": "PLANTILLA 1 DE 6 · RECONOCIMIENTO",
        "title": "Abrí tu kit y conocé las partes de un robot",
        "subtitle": "Antes de conectar cables, entendé qué sentido cumple cada módulo sobre la mesa.",
        "time": "5 a 8 min",
        "difficulty": "Muy fácil",
        "materials": ["Caja del Kit Bipo", "6 módulos principales", "Destornillador y 4 tornillos", "Cable USB-C de datos"],
        "actions": [
            ("Despejá la mesa de trabajo", "Apoyá las piezas sobre una superficie limpia y bien iluminada, separadas una al lado de la otra."),
            ("Identificá los 6 módulos", "Usá el tablero de la página 1 para reconocer cuál es el cerebro, la pantalla, el micrófono, el amplificador, el parlante y la carcasa."),
            ("Revisá tus herramientas", "Confirmá que tenés los cables de colores, el botón lateral, los 4 tornillos y el cable USB-C a mano."),
        ],
        "learning_title": "¿Qué estás aprendiendo hoy? · Arquitectura de un robot",
        "learning_text": "Todo robot real funciona igual que el cuerpo humano con 3 sistemas: ENTRADAS (el micrófono y el botón captan qué querés), PROCESAMIENTO (el cerebro ESP32-S3 conecta con la IA para pensar) y SALIDAS (la pantalla muestra emociones y el parlante habla).",
        "wiring": None,
        "checks": [
            "Tengo las 6 piezas ordenadas sobre la mesa.",
            "Sé cuál módulo escucha (entrada) y cuál responde (salida).",
            "Tengo el destornillador y los cables listos.",
        ],
        "family_tip": "Tip de aprendizaje: preguntale a los chicos qué parte del cuerpo humano representa cada módulo (cerebro, ojos, oído, voz y piel).",
    },
    {
        "num": 2,
        "badge": "PLANTILLA 2 DE 6 · VISIÓN Y PANTALLA",
        "title": "Conectá la pantalla de expresiones",
        "subtitle": "Uní el módulo Cerebro IA con la pantalla a color para darle mirada y gestos a Bipo.",
        "time": "8 a 10 min",
        "difficulty": "Fácil · Sin soldar",
        "materials": ["Módulo Cerebro IA (ESP32-S3)", "Pantalla IPS 1.3\" (ST7789)", "7 cables de colores (10 cm)"],
        "actions": [
            ("Empezá por la energía", "Conectá primero VCC al pin 3V3 y GND a GND. Nunca intercambies estos dos cables: son los que alimentan la pantalla."),
            ("Sumá los cables de imagen", "Conectá SCL (reloj), SDA (datos), RES, DC y BLK siguiendo la tabla de colores de abajo, uno por uno con calma."),
            ("Revisá que queden firmes", "Verificá suavemente que cada ficha haya encajado hasta el fondo en su pin correspondiente."),
        ],
        "learning_title": "¿Qué estás aprendiendo hoy? · Cómo nacen las imágenes",
        "learning_text": "La pantalla tiene 240 × 240 puntitos de luz llamados píxeles (57.600 en total). A través de un idioma súper rápido llamado SPI, el cerebro le manda instrucciones miles de veces por segundo para dibujar ojos, parpadeos y relojes.",
        "wiring": [
            ("Rojo", "#ef4444", "VCC", "3V3"),
            ("Negro", "#1f2937", "GND", "GND"),
            ("Naranja", "#f59e0b", "SCL", "GPIO 9"),
            ("Verde", "#22c55e", "SDA", "GPIO 8"),
            ("Celeste", "#38bdf8", "RES", "GPIO 13"),
            ("Violeta", "#a855f7", "DC", "GPIO 12"),
            ("Rosa", "#ec4899", "BLK", "GPIO 10"),
        ],
        "checks": [
            "Verifiqué que VCC vaya a 3V3 y GND a GND.",
            "Conecté los 5 cables de señal (GPIO 8, 9, 10, 12 y 13).",
            "Ningún cable quedó flojo o tocando un pin vecino.",
        ],
        "family_tip": "Tip de aprendizaje: contá los pines con el dedo mientras leés la tabla en voz alta; revisar en pareja evita errores y enseña método.",
    },
    {
        "num": 3,
        "badge": "PLANTILLA 3 DE 6 · AUDICIÓN DIGITAL",
        "title": "Conectá el micrófono digital",
        "subtitle": "Dale oído a Bipo para que entienda preguntas, cuentos y cuentas en español.",
        "time": "6 a 8 min",
        "difficulty": "Fácil · Sin soldar",
        "materials": ["Módulo Micrófono (INMP441)", "Módulo Cerebro IA (ESP32-S3)", "6 cables de colores (10 cm)"],
        "actions": [
            ("Alimentá el micrófono", "Conectá VDD a 3V3 y GND a GND en el cerebro. Además, uní el pin L/R a GND para indicarle que es el canal principal."),
            ("Conectá la señal de voz I2S", "Uní SCK al GPIO 42, WS al GPIO 40 y SD al GPIO 41 siguiendo la tabla de colores."),
            ("Ubicá el orificio acústico", "Mirando la placa redonda, el puntito dorado es por donde entra el sonido: cuando cierres Bipo, va mirando hacia el frente."),
        ],
        "learning_title": "¿Qué estás aprendiendo hoy? · Cómo el sonido se vuelve números",
        "learning_text": "Cuando hablás, tu voz hace vibrar el aire. Este micrófono mide esas vibraciones 16.000 veces por segundo y las transforma en números (unos y ceros) que el cerebro puede enviar de forma nítida para que la IA entienda cada palabra.",
        "wiring": [
            ("Rojo", "#ef4444", "VDD", "3V3"),
            ("Negro", "#1f2937", "GND + L/R", "GND"),
            ("Verde", "#22c55e", "SCK", "GPIO 42"),
            ("Celeste", "#38bdf8", "WS", "GPIO 40"),
            ("Amarillo", "#eab308", "SD", "GPIO 41"),
        ],
        "checks": [
            "Conecté VDD a 3V3 y tanto GND como L/R a GND.",
            "Conecté SCK (42), WS (40) y SD (41).",
            "Identifiqué el orificio dorado por donde escucha el micrófono.",
        ],
        "family_tip": "Tip de aprendizaje: probá apoyar suavemente la mano en tu garganta al hablar — esa vibración que sentís es exactamente lo que mide el micrófono.",
    },
    {
        "num": 4,
        "badge": "PLANTILLA 4 DE 6 · VOZ Y SONIDO",
        "title": "Conectá el amplificador y el parlante",
        "subtitle": "Armá el sistema de audio para que Bipo responda con voz clara y agradable.",
        "time": "6 a 8 min",
        "difficulty": "Fácil · Sin soldar",
        "materials": ["Amplificador MAX98357A", "Parlante 4Ω 3W", "5 cables de colores (10 cm)"],
        "actions": [
            ("Conectá energía de 5V", "A diferencia de la pantalla, el amplificador necesita más fuerza: conectá VIN al pin 5V y GND a GND."),
            ("Conectá el canal de voz", "Uní BCLK al GPIO 47, LRC al GPIO 48 y DIN al GPIO 21 del Cerebro IA."),
            ("Acoplá el parlante", "Conectá los dos cables del parlante en los bornes + y − del amplificador, verificando que queden bien sujetos."),
        ],
        "learning_title": "¿Qué estás aprendiendo hoy? · ¿Por qué hace falta un amplificador?",
        "learning_text": "La señal de audio que sale del cerebro es tan chiquita que no tendría fuerza para mover el parlante. El amplificador recibe esa señal digital limpia y le suma potencia de 5V para hacer vibrar el cono y crear sonido real en la habitación.",
        "wiring": [
            ("Rojo", "#ef4444", "VIN", "5V"),
            ("Negro", "#1f2937", "GND", "GND"),
            ("Naranja", "#f59e0b", "BCLK", "GPIO 47"),
            ("Verde", "#22c55e", "LRC", "GPIO 48"),
            ("Celeste", "#38bdf8", "DIN", "GPIO 21"),
            ("Parlante", "#5b21b6", "+ y −", "Salida SPK"),
        ],
        "checks": [
            "Conecté VIN a 5V (no a 3V3) y GND a GND.",
            "Conecté BCLK (47), LRC (48) y DIN (21).",
            "El parlante quedó firme en la salida + / − del amplificador.",
        ],
        "family_tip": "Tip de aprendizaje: explicá que el micrófono y el parlante hacen exactamente lo opuesto: uno pasa sonido a electricidad, el otro electricidad a sonido.",
    },
    {
        "num": 5,
        "badge": "PLANTILLA 5 DE 6 · ENSAMBLE Y PRIVACIDAD",
        "title": "Colocá el botón lateral y cerrá la carcasa",
        "subtitle": "Acomodá cada módulo en su soporte interno, instalá el botón único y cerrá tu Bipo.",
        "time": "10 a 12 min",
        "difficulty": "Fácil · Con destornillador",
        "materials": ["Tapa frontal y chasis trasero", "Botón lateral + pulsador", "4 tornillos M2.5 y destornillador"],
        "actions": [
            ("Conectá el botón físico", "Uní una pata del pulsador al GPIO 0 y la otra a GND, y calzá el botón celeste en la pared lateral derecha."),
            ("Ubicá los módulos en sus cunas", "Colocá la pantalla detrás de la ventana frontal, el micrófono frente al orificio delantero, el parlante detrás de la rejilla y el cerebro alineado al puerto USB-C izquierdo."),
            ("Acomodá los cables sin apretarlos", "Plegá suavemente los cables en el centro para que nada estorbe al unir las dos mitades."),
            ("Cerrá con los 4 tornillos", "Alineá tapa frontal y chasis trasero y ajustá los 4 tornillos traseros sin hacer fuerza excesiva."),
        ],
        "learning_title": "¿Qué estás aprendiendo hoy? · Interruptores y privacidad real",
        "learning_text": "Un pulsador es el circuito más simple de la electrónica: cuando lo apretás, une GPIO 0 con GND y le avisa al cerebro «ahora escuchame». Mientras está suelto, el micrófono descansa — así un botón físico protege la privacidad en casa.",
        "wiring": [
            ("Botón", "#1c8ce0", "Pata 1", "GPIO 0"),
            ("Botón", "#1f2937", "Pata 2", "GND"),
        ],
        "checks": [
            "Al apretar el botón lateral se siente un «clic» limpio y vuelve solo.",
            "El puerto USB-C coincide con la abertura lateral izquierda.",
            "Los 4 tornillos quedaron parejos y la carcasa cerró firme.",
        ],
        "family_tip": "Tip de aprendizaje: antes de ajustar los 4 tornillos al máximo, probá que el cable USB-C entre derecho y que el botón haga clic con suavidad.",
    },
    {
        "num": 6,
        "badge": "PLANTILLA 6 DE 6 · ENCENDIDO E IA",
        "title": "Conectalo por USB-C y despertá su IA",
        "subtitle": "Personalizá su nombre, idioma, rango de edad y reglas de uso desde el navegador.",
        "time": "5 min",
        "difficulty": "Muy fácil",
        "materials": ["Tu Bipo ya armado", "Cable USB-C de datos", "Computadora con Chrome o Edge", "Red Wi-Fi de casa (2.4 GHz)"],
        "actions": [
            ("Enchufá el cable USB-C lateral", "Conectá Bipo a la computadora por el puerto lateral izquierdo: vas a ver encenderse sus ojos y escuchar su saludo inicial."),
            ("Abrí Bipo Center", "Entrá en bipo.com.ar/center desde Chrome o Edge y tocá «Conectar mi Bipo» para enlazarlo sin instalar programas."),
            ("Definí perfil y reglas de casa", "Elegí nombre, personalidad, rango de edad (6–8, 9–12 o 13+), modo descanso nocturno y cargá el Wi-Fi de casa."),
            ("¡Tu primera pregunta con IA!", "Mantené apretado el botón lateral, preguntale algo que te dé curiosidad, soltá el botón y escuchá su respuesta."),
        ],
        "learning_title": "¿Qué estás aprendiendo hoy? · Cómo piensa una IA en 2 segundos",
        "learning_text": "Cuando soltás el botón ocurren 4 pasos rapidísimos: (1) tu voz se transcribe a texto, (2) un modelo de IA redacta una respuesta segura para tu edad, (3) ese texto se convierte en voz natural y (4) Bipo cambia su expresión en pantalla.",
        "wiring": None,
        "checks": [
            "Bipo encendió su pantalla y sonó el saludo inicial.",
            "Configuré el nombre, el Wi-Fi y las reglas de casa en Bipo Center.",
            "¡Apreté el botón lateral y Bipo respondió mi primera pregunta!",
        ],
        "family_tip": "Tip de aprendizaje: probá hacer la misma pregunta en modo «Curioso y divertido» y luego en «Profe de ciencia» para ver cómo cambia una IA según sus instrucciones.",
    },
]


def render_progress_strip(active_step: int) -> str:
    nodes = []
    for n in range(1, 7):
        if n < active_step:
            cls = "prog-node done"
            label = "✓"
        elif n == active_step:
            cls = "prog-node active"
            label = str(n)
        else:
            cls = "prog-node"
            label = str(n)
        nodes.append(f'<span class="{cls}">{label}</span>')
    return '<div class="prog-strip">' + '<span class="prog-line"></span>'.join(nodes) + "</div>"


def render_step_page(step: dict) -> str:
    num = step["num"]
    materials_html = "".join(f'<span class="mat-pill">{m}</span>' for m in step["materials"])
    actions_html = "".join(
        f"""<div class="act-row">
              <span class="act-num">{idx}</span>
              <div>
                <strong>{title}</strong>
                <p>{desc}</p>
              </div>
            </div>"""
        for idx, (title, desc) in enumerate(step["actions"], start=1)
    )

    wiring_html = ""
    if step["wiring"]:
        chips = "".join(
            f"""<div class="wire-chip">
                  <span class="wire-dot" style="background:{color}"></span>
                  <span class="wire-name">{name}</span>
                  <span class="wire-pins"><strong>{src}</strong> → <code>{dst}</code></span>
                </div>"""
            for name, color, src, dst in step["wiring"]
        )
        wiring_html = f"""
        <div class="wiring-box">
          <div class="box-kicker">GUÍA DE CONEXIONES SIN SOLDADURA</div>
          <div class="wire-grid">{chips}</div>
        </div>
        """

    checks_html = "".join(
        f'<div class="check-item"><span class="check-box"></span><span>{c}</span></div>'
        for c in step["checks"]
    )

    return f"""
<section class="page step-page">
  <header class="step-header">
    <div class="brand-group">
      {BIPO_LOGO_SVG}
      <div class="title-block">
        <span class="step-kicker">{step["badge"]}</span>
        <h1>Paso {num} · {step["title"]}</h1>
        <p>{step["subtitle"]}</p>
      </div>
    </div>
    <div class="header-right">
      {render_progress_strip(num)}
      <div class="meta-pills">
        <span>⏱ {step["time"]}</span>
        <span>★ {step["difficulty"]}</span>
      </div>
    </div>
  </header>

  <div class="step-body">
    <!-- Left Column: Visual diagram + Materials + Wiring -->
    <div class="col-left">
      <div class="diagram-card">
        {STEP_SVGS[num]}
      </div>

      <div class="materials-box">
        <div class="box-kicker">QUÉ NECESITÁS EN ESTA PLANTILLA</div>
        <div class="mat-pills">{materials_html}</div>
      </div>

      {wiring_html}
    </div>

    <!-- Right Column: Numbered Step-by-Step + Learning Concept + Verification -->
    <div class="col-right">
      <div class="actions-card">
        <div class="box-kicker">PASO A PASO</div>
        <div class="actions-list">
          {actions_html}
        </div>
      </div>

      <div class="learning-card">
        <div class="learning-badge">💡 {step["learning_title"]}</div>
        <p>{step["learning_text"]}</p>
      </div>

      <div class="check-card">
        <div class="box-kicker">CONTROL ANTES DE PASAR AL PASO {num + 1 if num < 6 else "FINAL"}</div>
        <div class="check-list">
          {checks_html}
        </div>
      </div>
    </div>
  </div>

  <footer class="step-footer">
    <span><strong>{step["family_tip"]}</strong></span>
    <span class="page-num">Bipo Argentina · Plantilla Paso {num} de 6 · Pág. {num + 1}/{EXPECTED_PAGES}</span>
  </footer>
</section>
"""


def build_html(inlined_fonts_css: str) -> str:
    step_pages_html = "\n".join(render_step_page(s) for s in STEPS_DATA)

    overview_stations = "".join(
        f"""<div class="ov-station">
              <div class="ov-top">
                <span class="ov-num">PASO {s["num"]}</span>
                <span class="ov-check"></span>
              </div>
              <strong>{s["title"]}</strong>
              <span>Pág. {s["num"] + 1} · {s["time"]}</span>
            </div>"""
        for s in STEPS_DATA
    )

    return f"""<!doctype html>
<html lang="es-AR">
<head>
<meta charset="utf-8"/>
<title>Bipo — Cuaderno Didáctico Paso a Paso para Armar tu Primer Robot con IA</title>
<style>
{inlined_fonts_css}

@page {{
  size: A4 landscape;
  margin: 0;
}}

* {{
  box-sizing: border-box;
  margin: 0;
  padding: 0;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}}

body {{
  font-family: 'Inter', system-ui, sans-serif;
  background: #f5f1e6;
  color: #141820;
}}

/* Exact A4 landscape minus 1mm slack so headless Chrome never emits trailing blank pages */
.page {{
  width: 297mm;
  height: 209mm;
  padding: 8.5mm 10.5mm 7.5mm;
  background-color: #f6f2e8;
  background-image: radial-gradient(rgba(20, 24, 32, 0.08) 1px, transparent 1px);
  background-size: 5.5mm 5.5mm;
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 4.5mm;
  page-break-after: always;
}}

.page:last-child {{
  page-break-after: auto;
}}

/* Shared Header */
.step-header {{
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8mm;
  background: #ffffff;
  border: 2px solid #18202c;
  border-radius: 14px;
  padding: 3.5mm 5.5mm;
  box-shadow: 0 3px 0 #18202c;
}}

.brand-group {{
  display: flex;
  align-items: center;
  gap: 3.5mm;
  min-width: 0;
}}

.step-kicker {{
  display: inline-block;
  font-size: 7.4pt;
  font-weight: 800;
  letter-spacing: 0.08em;
  color: #1c8ce0;
  text-transform: uppercase;
  margin-bottom: 0.6mm;
}}

.title-block h1 {{
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-weight: 800;
  font-size: 16pt;
  letter-spacing: -0.025em;
  line-height: 1.08;
  color: #141820;
}}

.title-block h1 span {{
  color: #1c8ce0;
}}

.title-block p {{
  font-size: 8.6pt;
  color: #545b68;
  margin-top: 0.8mm;
}}

.header-right {{
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 2mm;
  flex-shrink: 0;
}}

.prog-strip {{
  display: flex;
  align-items: center;
  gap: 1.4mm;
}}

.prog-node {{
  width: 6.2mm;
  height: 6.2mm;
  border-radius: 999px;
  border: 1.6px solid #94a3b8;
  background: #ffffff;
  color: #64748b;
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 8pt;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}}

.prog-node.done {{
  background: #16a34a;
  border-color: #16a34a;
  color: #ffffff;
}}

.prog-node.active {{
  background: #1c8ce0;
  border-color: #18202c;
  color: #ffffff;
  box-shadow: 0 2px 0 #18202c;
}}

.prog-line {{
  width: 3mm;
  height: 1.5px;
  background: #cbd5e1;
}}

.meta-pills {{
  display: flex;
  gap: 2mm;
  font-size: 7.6pt;
  font-weight: 700;
  color: #334155;
}}

.meta-pills span {{
  background: #f1f5f9;
  border: 1px solid #cbd5e1;
  border-radius: 999px;
  padding: 0.8mm 2.8mm;
}}

/* Step Body 2-column grid */
.step-body {{
  display: grid;
  grid-template-columns: 1.04fr 0.96fr;
  gap: 5.5mm;
  flex: 1;
  min-height: 0;
}}

.col-left, .col-right {{
  display: flex;
  flex-direction: column;
  gap: 4mm;
  min-height: 0;
}}

.diagram-card {{
  background: #ffffff;
  border: 2px solid #18202c;
  border-radius: 14px;
  padding: 2.5mm;
  box-shadow: 0 3px 0 #18202c;
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 0;
}}

.diagram-card svg {{
  width: 100%;
  height: 100%;
  max-height: 76mm;
}}

.materials-box, .wiring-box, .actions-card, .check-card {{
  background: #ffffff;
  border: 1.8px solid #18202c;
  border-radius: 12px;
  padding: 3.5mm 4.5mm;
}}

.box-kicker {{
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 7.5pt;
  font-weight: 800;
  letter-spacing: 0.08em;
  color: #1c8ce0;
  text-transform: uppercase;
  margin-bottom: 2.2mm;
}}

.mat-pills {{
  display: flex;
  flex-wrap: wrap;
  gap: 1.8mm;
}}

.mat-pill {{
  background: #f6f2e8;
  border: 1.2px solid #c9bfa9;
  border-radius: 999px;
  padding: 1mm 2.8mm;
  font-size: 8pt;
  font-weight: 600;
  color: #18202c;
}}

.wire-grid {{
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1.8mm 3mm;
}}

.wire-chip {{
  display: flex;
  align-items: center;
  gap: 1.8mm;
  background: #f8fafc;
  border: 1px solid #dbe4ee;
  border-radius: 8px;
  padding: 1.2mm 2.4mm;
  font-size: 7.8pt;
}}

.wire-dot {{
  width: 2.8mm;
  height: 2.8mm;
  border-radius: 999px;
  flex-shrink: 0;
}}

.wire-name {{
  color: #64748b;
  font-weight: 600;
  min-width: 13mm;
}}

.wire-pins {{
  margin-left: auto;
  color: #18202c;
}}

.wire-pins code {{
  background: #e0f2fe;
  color: #0369a1;
  font-weight: 700;
  padding: 0.3mm 1.4mm;
  border-radius: 4px;
  font-size: 7.5pt;
}}

.actions-card {{
  flex: 1;
  display: flex;
  flex-direction: column;
}}

.actions-list {{
  display: flex;
  flex-direction: column;
  gap: 2.8mm;
}}

.act-row {{
  display: grid;
  grid-template-columns: 6.5mm 1fr;
  gap: 2.5mm;
  align-items: start;
}}

.act-num {{
  width: 6.2mm;
  height: 6.2mm;
  border-radius: 8px;
  background: #18202c;
  color: #ffffff;
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 8.5pt;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-top: 0.3mm;
}}

.act-row strong {{
  display: block;
  font-size: 9.2pt;
  color: #141820;
  margin-bottom: 0.4mm;
}}

.act-row p {{
  font-size: 8.2pt;
  line-height: 1.38;
  color: #475569;
}}

.learning-card {{
  background: #eef7ff;
  border: 2px solid #1c8ce0;
  border-radius: 12px;
  padding: 3.5mm 4.5mm;
}}

.learning-badge {{
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 8.6pt;
  font-weight: 800;
  color: #0e4a7b;
  margin-bottom: 1.2mm;
}}

.learning-card p {{
  font-size: 8.2pt;
  line-height: 1.42;
  color: #1e3a5f;
}}

.check-list {{
  display: flex;
  flex-direction: column;
  gap: 1.8mm;
}}

.check-item {{
  display: flex;
  align-items: center;
  gap: 2.4mm;
  font-size: 8.2pt;
  font-weight: 600;
  color: #18202c;
}}

.check-box {{
  width: 4.2mm;
  height: 4.2mm;
  border: 1.8px solid #1c8ce0;
  border-radius: 4px;
  background: #ffffff;
  flex-shrink: 0;
}}

.step-footer {{
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6mm;
  background: #18202c;
  color: #f5f3ee;
  border-radius: 10px;
  padding: 2.6mm 4.8mm;
  font-size: 7.8pt;
}}

.step-footer strong {{
  color: #7dd3fc;
  font-weight: 600;
}}

.page-num {{
  color: #cbd5e1;
  font-weight: 700;
  white-space: nowrap;
}}

/* Page 1: Cover + Roadmap + Parts Recognition Mat */
.cover-top {{
  display: grid;
  grid-template-columns: 1.35fr 0.65fr;
  gap: 5mm;
}}

.cover-hero {{
  background: #18202c;
  color: #ffffff;
  border: 2px solid #18202c;
  border-radius: 16px;
  padding: 5.5mm 6.5mm;
  box-shadow: 0 4px 0 #1c8ce0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}}

.cover-hero .kicker {{
  font-size: 8pt;
  font-weight: 800;
  letter-spacing: 0.1em;
  color: #6cc8ff;
  text-transform: uppercase;
  margin-bottom: 1.5mm;
}}

.cover-hero h1 {{
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 22pt;
  font-weight: 800;
  line-height: 1.06;
  letter-spacing: -0.03em;
  margin-bottom: 2.2mm;
}}

.cover-hero p {{
  font-size: 9.2pt;
  line-height: 1.45;
  color: #cbd5e1;
}}

.cover-inventor {{
  background: #ffffff;
  border: 2px solid #18202c;
  border-radius: 16px;
  padding: 4.5mm 5.5mm;
  box-shadow: 0 3px 0 #18202c;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}}

.cover-inventor h2 {{
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 10.5pt;
  font-weight: 800;
  color: #18202c;
  margin-bottom: 2mm;
}}

.field-line {{
  display: flex;
  align-items: flex-end;
  gap: 2mm;
  font-size: 8.2pt;
  font-weight: 600;
  color: #475569;
  margin-bottom: 2.6mm;
}}

.field-line span:last-child {{
  flex: 1;
  border-bottom: 1.4px dashed #94a3b8;
  height: 4mm;
}}

.ov-section {{
  background: #ffffff;
  border: 2px solid #18202c;
  border-radius: 14px;
  padding: 4mm 5mm;
}}

.ov-grid {{
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 3mm;
}}

.ov-station {{
  background: #f8fafc;
  border: 1.5px solid #cbd5e1;
  border-radius: 10px;
  padding: 2.8mm;
  display: flex;
  flex-direction: column;
  gap: 1.4mm;
}}

.ov-top {{
  display: flex;
  justify-content: space-between;
  align-items: center;
}}

.ov-num {{
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 7.4pt;
  font-weight: 800;
  color: #1c8ce0;
}}

.ov-check {{
  width: 3.8mm;
  height: 3.8mm;
  border: 1.5px solid #1c8ce0;
  border-radius: 4px;
  background: #ffffff;
}}

.ov-station strong {{
  font-size: 8pt;
  line-height: 1.25;
  color: #18202c;
}}

.ov-station span:last-child {{
  font-size: 7pt;
  color: #64748b;
  margin-top: auto;
}}

.parts-mat {{
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 3mm;
}}

.part-tile {{
  background: #faf7f0;
  border: 1.5px dashed #8a8172;
  border-radius: 10px;
  padding: 2.8mm;
  display: flex;
  flex-direction: column;
  gap: 1mm;
}}

.part-role {{
  font-size: 7pt;
  font-weight: 800;
  text-transform: uppercase;
  color: #0e4a7b;
  background: #e0f2fe;
  align-self: flex-start;
  padding: 0.4mm 1.8mm;
  border-radius: 4px;
}}

.part-tile strong {{
  font-size: 8.2pt;
  color: #18202c;
}}

.part-tile p {{
  font-size: 7.2pt;
  line-height: 1.32;
  color: #545b68;
}}

/* Page 8: Final Diploma + Quick Reference + 6 Learning Challenges */
.final-grid {{
  display: grid;
  grid-template-columns: 1.05fr 0.95fr;
  gap: 5.5mm;
  flex: 1;
}}

.diploma-card {{
  background: #ffffff;
  border: 3px solid #18202c;
  border-radius: 18px;
  padding: 6mm 7mm;
  box-shadow: 0 5px 0 #1c8ce0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  position: relative;
}}

.diploma-inner {{
  border: 1.6px dashed #1c8ce0;
  border-radius: 12px;
  padding: 5.5mm 6mm;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}}

.diploma-head {{
  display: flex;
  align-items: center;
  justify-content: space-between;
}}

.diploma-inner h2 {{
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 20pt;
  font-weight: 800;
  letter-spacing: -0.025em;
  color: #141820;
  margin: 2mm 0 1.5mm;
}}

.diploma-inner p {{
  font-size: 9.2pt;
  line-height: 1.45;
  color: #475569;
}}

.challenges-grid {{
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 2.6mm;
}}

.challenge-box {{
  background: #f8fafc;
  border: 1.5px solid #cbd5e1;
  border-radius: 10px;
  padding: 2.8mm 3.2mm;
}}

.challenge-box span {{
  display: block;
  font-size: 7pt;
  font-weight: 800;
  text-transform: uppercase;
  color: #1c8ce0;
  margin-bottom: 0.8mm;
}}

.challenge-box strong {{
  display: block;
  font-size: 8.2pt;
  line-height: 1.3;
  color: #18202c;
}}

.button-cheat {{
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 3mm;
}}

.cheat-pill {{
  background: #eef7ff;
  border: 1.6px solid #1c8ce0;
  border-radius: 10px;
  padding: 3mm 3.5mm;
}}

.cheat-pill strong {{
  display: block;
  font-size: 8.8pt;
  color: #0e4a7b;
  margin-bottom: 0.8mm;
}}

.cheat-pill p {{
  font-size: 7.8pt;
  line-height: 1.35;
  color: #1e3a5f;
}}
</style>
</head>
<body>

<!-- PAGE 1: PORTADA + MAPA DE RUTA + TABLERO DE RECONOCIMIENTO -->
<section class="page">
  <div class="cover-top">
    <div class="cover-hero">
      <div>
        <div class="kicker">BIPO ARGENTINA · CUADERNO DIDÁCTICO IMPRIMIBLE</div>
        <h1>Armá tu primer robot con <span style="color:#6cc8ff">Inteligencia Artificial</span></h1>
        <p>
          Una plantilla por paso para aprender haciendo en casa o en el aula. Sin soldaduras ni
          conocimientos previos: en 6 etapas vas a entender cómo ve, escucha, piensa y habla un robot real.
        </p>
      </div>
      <div style="display:flex; gap:3mm; margin-top:3mm; font-size:8pt; font-weight:700; color:#e2e8f0;">
        <span>✓ 6 plantillas paso a paso</span>
        <span>✓ Explicaciones de aprendizaje</span>
        <span>✓ Certificado final</span>
      </div>
    </div>

    <div class="cover-inventor">
      <div style="display:flex; align-items:center; gap:2.5mm; margin-bottom:2mm;">
        {BIPO_LOGO_SVG}
        <h2>Ficha del equipo constructor</h2>
      </div>
      <div>
        <div class="field-line"><span>Nombre:</span><span></span></div>
        <div class="field-line"><span>Ayudante / Familia:</span><span></span></div>
        <div class="field-line"><span>Nombre de mi Bipo:</span><span></span></div>
        <div class="field-line" style="margin-bottom:0;"><span>Fecha:</span><span></span></div>
      </div>
    </div>
  </div>

  <div class="ov-section">
    <div class="box-kicker">TU RUTA DE APRENDIZAJE — TILDÁ CADA PLANTILLA AL TERMINARLA</div>
    <div class="ov-grid">
      {overview_stations}
    </div>
  </div>

  <div class="ov-section">
    <div class="box-kicker">TABLERO DE MÓDULOS — APOYÁ CADA PIEZA ENCIMA PARA RECONOCERLA ANTES DE EMPEZAR</div>
    <div class="parts-mat">
      <div class="part-tile">
        <span class="part-role">1 · CEREBRO</span>
        <strong>ESP32-S3 IA</strong>
        <p>Procesa preguntas, conecta al Wi-Fi y coordina todos los módulos.</p>
      </div>
      <div class="part-tile">
        <span class="part-role">2 · OJOS</span>
        <strong>Pantalla IPS</strong>
        <p>Dibuja expresiones animadas y modos de estudio en color.</p>
      </div>
      <div class="part-tile">
        <span class="part-role">3 · OÍDO</span>
        <strong>Micrófono I2S</strong>
        <p>Convierte tu voz en audio digital limpio cuando apretás el botón.</p>
      </div>
      <div class="part-tile">
        <span class="part-role">4 · FUERZA</span>
        <strong>Amplificador</strong>
        <p>Toma la voz digital del cerebro y le da potencia para sonar fuerte.</p>
      </div>
      <div class="part-tile">
        <span class="part-role">5 · VOZ</span>
        <strong>Parlante 3W</strong>
        <p>Transforma la señal amplificada en la voz clara de Bipo.</p>
      </div>
      <div class="part-tile">
        <span class="part-role">6 · CUERPO</span>
        <strong>Carcasa + Botón</strong>
        <p>Protege cada pieza y suma un botón físico para cuidar la privacidad.</p>
      </div>
    </div>
  </div>

  <footer class="step-footer">
    <span><strong>Cómo usar este cuaderno:</strong> imprimilo en hojas A4 horizontal y completá una plantilla por etapa, marcando cada casilla con lápiz.</span>
    <span class="page-num">Bipo Argentina · Portada y Mapa · Pág. 1/{EXPECTED_PAGES}</span>
  </footer>
</section>

<!-- PAGES 2..7: 1 DEDICATED TEMPLATE PER STEP -->
{step_pages_html}

<!-- PAGE 8: DIPLOMA + GUÍA RÁPIDA + 6 DESAFÍOS DE APRENDIZAJE -->
<section class="page">
  <header class="step-header">
    <div class="brand-group">
      {BIPO_LOGO_SVG}
      <div class="title-block">
        <span class="step-kicker">¡MISIÓN CUMPLIDA! · CIERRE Y PRIMEROS JUEGOS</span>
        <h1>Tu primer robot con IA ya está listo</h1>
        <p>Completá tu certificado oficial y probá estos 6 desafíos didácticos para seguir aprendiendo juntos.</p>
      </div>
    </div>
    <div class="header-right">
      {render_progress_strip(7)}
      <div class="meta-pills">
        <span>🏆 6/6 Pasos completos</span>
      </div>
    </div>
  </header>

  <div class="final-grid">
    <div class="diploma-card">
      <div class="diploma-inner">
        <div>
          <div class="diploma-head">
            <span class="step-kicker" style="margin:0;">CERTIFICADO OFICIAL · BIPO ARGENTINA</span>
            <span style="font-size:16pt;">🏅</span>
          </div>
          <h2>Diploma de Constructor IA</h2>
          <p>
            Se certifica que completó con éxito las 6 plantillas de armado y aprendizaje,
            construyendo desde cero su primer robot real con inteligencia artificial.
          </p>
        </div>

        <div style="display:flex; justify-content:center; align-items:center; margin: 2mm 0;">
          <svg width="210" height="118" viewBox="0 0 210 118" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="6" y="8" width="198" height="102" rx="16" fill="#f6f2e8" stroke="#dbe4ee" stroke-width="1.5"/>
            <!-- Celebratory smiling Bipo -->
            <rect x="62" y="20" width="84" height="68" rx="17" fill="#ffffff" stroke="#18202c" stroke-width="2.2"/>
            <rect x="146" y="42" width="10" height="24" rx="5" fill="#6cc8ff" stroke="#1c8ce0" stroke-width="1.8"/>
            <rect x="57" y="46" width="6" height="16" rx="3" fill="#18202c"/>
            <rect x="75" y="32" width="58" height="38" rx="9" fill="#0d1118"/>
            <path d="M88 53 Q95 43 102 53" stroke="#6cc8ff" stroke-width="3.4" stroke-linecap="round"/>
            <path d="M108 53 Q115 43 122 53" stroke="#6cc8ff" stroke-width="3.4" stroke-linecap="round"/>
            <g fill="#64748b">
              <circle cx="96" cy="78" r="1.6"/><circle cx="104" cy="78" r="1.6"/><circle cx="112" cy="78" r="1.6"/>
            </g>
            <!-- Stars -->
            <path d="M32 34 L34.5 40 L41 42 L34.5 44 L32 50 L29.5 44 L23 42 L29.5 40 Z" fill="#f59e0b"/>
            <path d="M178 30 L180 35 L185 37 L180 39 L178 44 L176 39 L171 37 L176 35 Z" fill="#1c8ce0"/>
            <path d="M174 68 L176 72 L180 73.5 L176 75 L174 79 L172 75 L168 73.5 L172 72 Z" fill="#f59e0b"/>
            <rect x="44" y="92" width="122" height="14" rx="7" fill="#1c8ce0"/>
            <text x="105" y="102" text-anchor="middle" fill="#ffffff" font-family="Plus Jakarta Sans, sans-serif" font-size="7.4" font-weight="800">MI PRIMER ROBOT CON IA · 6/6</text>
          </svg>
        </div>

        <div style="margin-top:2mm;">
          <div class="field-line"><span>Otorgado a:</span><span></span></div>
          <div class="field-line"><span>Nombre de mi robot:</span><span></span></div>
          <div class="field-line"><span>Acompañado por:</span><span></span></div>
          <div class="field-line" style="margin-bottom:0;"><span>Fecha y lugar:</span><span></span></div>
        </div>
      </div>
    </div>

    <div class="col-right">
      <div class="actions-card" style="flex:0;">
        <div class="box-kicker">CÓMO USAR EL BOTÓN LATERAL ÚNICO</div>
        <div class="button-cheat">
          <div class="cheat-pill">
            <strong>👆 Toque corto</strong>
            <p>Despierta a Bipo, cambia su expresión y te saluda con un sonido simpático.</p>
          </div>
          <div class="cheat-pill">
            <strong>🎙 Mantener apretado</strong>
            <p>Mientras lo apretás, hablale. Al soltarlo, piensa con IA y te contesta en voz alta.</p>
          </div>
        </div>
      </div>

      <div class="actions-card">
        <div class="box-kicker">6 DESAFÍOS DIDÁCTICOS PARA PROBAR HOY</div>
        <div class="challenges-grid">
          <div class="challenge-box">
            <span>🔬 Ciencia</span>
            <strong>«¿Por qué el cielo es celeste y al atardecer se pone naranja?»</strong>
          </div>
          <div class="challenge-box">
            <span>➗ Matemática</span>
            <strong>«Haceme 3 cuentas de la tabla del 7 como si fuera un juego»</strong>
          </div>
          <div class="challenge-box">
            <span>📖 Creatividad</span>
            <strong>«Inventá un cuento corto de un robot que viaja a la Patagonia»</strong>
          </div>
          <div class="challenge-box">
            <span>🌍 Idiomas</span>
            <strong>«Enseñame 5 palabras nuevas en inglés sobre el espacio»</strong>
          </div>
          <div class="challenge-box">
            <span>🦖 Historia y naturaleza</span>
            <strong>«Contame 3 datos sorprendentes sobre dinosaurios argentinos»</strong>
          </div>
          <div class="challenge-box">
            <span>⏱ Hábitos</span>
            <strong>«Ayudame a estudiar 15 minutos y haceme preguntas al final»</strong>
          </div>
        </div>
      </div>
    </div>
  </div>

  <footer class="step-footer">
    <span><strong>Seguí aprendiendo:</strong> podés cambiar la personalidad, edad y reglas de tu robot cuando quieras en <strong>bipo.com.ar/center</strong>.</span>
    <span class="page-num">Bipo Argentina · Certificado y Desafíos · Pág. {EXPECTED_PAGES}/{EXPECTED_PAGES}</span>
  </footer>
</section>

</body>
</html>
"""


def main() -> None:
    base = os.path.dirname(os.path.abspath(__file__))
    hw_pdf = os.path.join(base, "bipo-mapa-de-armado.pdf")
    pub_pdf = os.path.join(os.path.dirname(base), "public", "downloads", "bipo-mapa-de-armado.pdf")
    os.makedirs(os.path.dirname(pub_pdf), exist_ok=True)

    print("Fetching & inlining Plus Jakarta Sans + Inter TTF webfonts...")
    fonts_css = fetch_inlined_fonts_css()
    html = build_html(fonts_css)

    with tempfile.TemporaryDirectory() as tmp:
        html_path = os.path.join(tmp, "bipo-cuaderno.html")
        with open(html_path, "w", encoding="utf-8") as f:
            f.write(html)

        cmd = [
            CHROME_BIN,
            "--headless=new",
            "--disable-gpu",
            "--no-pdf-header-footer",
            f"--print-to-pdf={hw_pdf}",
            f"file://{html_path}",
        ]
        subprocess.run(cmd, check=True)

    shutil.copy2(hw_pdf, pub_pdf)

    # Verify page count & embedded fonts directly from the generated PDF bytes
    raw = open(hw_pdf, "rb").read()
    pages = len(re.findall(rb"/Type\s*/Page\b", raw))
    fonts = sorted(
        set(x.decode("latin1").split("+")[-1] for x in re.findall(rb"/BaseFont\s*/([#A-Za-z0-9\-\+,\.]+)", raw))
    )
    print(f"PDF generated: {hw_pdf} ({os.path.getsize(hw_pdf)} bytes)")
    print(f"Page count: {pages} (expected: {EXPECTED_PAGES})")
    print(f"Embedded fonts: {fonts}")
    if pages != EXPECTED_PAGES:
        raise SystemExit(f"ERROR: Expected {EXPECTED_PAGES} pages, got {pages}!")


if __name__ == "__main__":
    main()
