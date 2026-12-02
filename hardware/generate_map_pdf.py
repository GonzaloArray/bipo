#!/usr/bin/env python3
"""
Generate Bipo's printable board-game adventure map instruction PDF (A4 Landscape, 2 pages).

Output:
  - hardware/bipo-mapa-de-armado.pdf
  - public/downloads/bipo-mapa-de-armado.pdf

Page 1 (Frente): "¡MAPA DE AVENTURA BIPO!" — winding board-game path from SALIDA -> Pasos 1..6 -> ¡META!
Page 2 (Dorso):  "TABLERO DE PIECITAS + CARNET DE INVENTOR" — 1:1 table sorting mat + magic button cheat sheet + starter questions + mini certificate.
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
FONT_CSS_URL = "https://fonts.googleapis.com/css?family=Plus+Jakarta+Sans:700,800|Inter:400,600,700"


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
<svg width="44" height="34" viewBox="0 0 40 31" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect x="34.2" y="10.2" width="4.1" height="10.4" rx="2.05" fill="#1c8ce0"/>
  <rect x="1.5" y="1.5" width="33.5" height="28" rx="8.4" fill="#ffffff" stroke="#1d2432" stroke-width="1.5"/>
  <rect x="3.6" y="11.2" width="1.65" height="8.6" rx="0.82" fill="#1d2432"/>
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

STEP_SVGS = {
    1: """<svg viewBox="0 0 220 110" fill="none">
      <rect x="16" y="38" width="112" height="58" rx="7" fill="#d3b486" stroke="#8a6b3e" stroke-width="2"/>
      <path d="M16 42 L32 14 L128 14 L128 42 Z" fill="#e2c9a1" stroke="#8a6b3e" stroke-width="2"/>
      <rect x="24" y="46" width="28" height="20" rx="4" fill="#f7f4ec" stroke="#8a6b3e" stroke-width="1.3"/>
      <rect x="57" y="46" width="28" height="20" rx="4" fill="#141923" stroke="#8a6b3e" stroke-width="1.3"/>
      <rect x="63" y="52" width="6" height="8" rx="3" fill="#6cc8ff"/>
      <rect x="73" y="52" width="6" height="8" rx="3" fill="#6cc8ff"/>
      <circle cx="104" cy="56" r="9.5" fill="#1e2430" stroke="#8a6b3e" stroke-width="1.3"/>
      <circle cx="104" cy="56" r="3" fill="#f5a623"/>
      <rect x="24" y="71" width="38" height="17" rx="4" fill="#232833"/>
      <circle cx="43" cy="79.5" r="5" fill="#475569"/>
      <rect x="69" y="73" width="22" height="13" rx="6.5" fill="#5ec2ff" stroke="#1c8ce0" stroke-width="1.4"/>
      <rect x="142" y="64" width="38" height="15" rx="7.5" fill="#5ec2ff" stroke="#1c8ce0" stroke-width="1.6"/>
      <rect x="150" y="68.5" width="22" height="6" rx="3" fill="#ffffff" opacity="0.75"/>
      <rect x="180" y="69.5" width="24" height="4" rx="2" fill="#94a3b8" stroke="#475569" stroke-width="1"/>
      <path d="M162 24 L165 31 L172 34 L165 37 L162 44 L159 37 L152 34 L159 31 Z" fill="#f5a623"/>
    </svg>""",
    2: """<svg viewBox="0 0 220 110" fill="none">
      <rect x="16" y="26" width="66" height="58" rx="8" fill="#1a202c" stroke="#334155" stroke-width="2"/>
      <rect x="28" y="38" width="24" height="20" rx="3" fill="#cbd5e1"/>
      <rect x="11" y="45" width="8" height="20" rx="2.5" fill="#94a3b8"/>
      <path d="M82 37 C102 37, 108 33, 128 33" stroke="#ef4444" stroke-width="3" stroke-linecap="round"/>
      <path d="M82 47 C102 47, 108 46, 128 46" stroke="#f59e0b" stroke-width="3" stroke-linecap="round"/>
      <path d="M82 57 C102 57, 108 59, 128 59" stroke="#22c55e" stroke-width="3" stroke-linecap="round"/>
      <path d="M82 67 C102 67, 108 71, 128 71" stroke="#38bdf8" stroke-width="3" stroke-linecap="round"/>
      <path d="M82 76 C102 76, 108 82, 128 82" stroke="#a855f7" stroke-width="3" stroke-linecap="round"/>
      <rect x="128" y="20" width="74" height="72" rx="11" fill="#0d1118" stroke="#1c8ce0" stroke-width="2.2"/>
      <rect x="145" y="44" width="14" height="20" rx="7" fill="#78d2ff"/>
      <rect x="171" y="44" width="14" height="20" rx="7" fill="#78d2ff"/>
      <circle cx="149.5" cy="49.5" r="2.6" fill="#ffffff"/>
      <circle cx="175.5" cy="49.5" r="2.6" fill="#ffffff"/>
      <path d="M165 8 L165 14 M147 11 L151 16 M183 11 L179 16" stroke="#1c8ce0" stroke-width="2" stroke-linecap="round"/>
    </svg>""",
    3: """<svg viewBox="0 0 220 110" fill="none">
      <circle cx="48" cy="52" r="21" fill="#1a202c" stroke="#1c8ce0" stroke-width="2"/>
      <circle cx="48" cy="52" r="7" fill="#f5a623"/>
      <path d="M17 42 C12 48, 12 56, 17 62" stroke="#1c8ce0" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M23 46 C20 50, 20 54, 23 58" stroke="#1c8ce0" stroke-width="2.2" stroke-linecap="round"/>
      <rect x="90" y="36" width="38" height="36" rx="7" fill="#5b21b6" stroke="#8b5cf6" stroke-width="2"/>
      <rect x="100" y="46" width="18" height="16" rx="3" fill="#2e1065"/>
      <path d="M69 52 L90 52" stroke="#22c55e" stroke-width="3" stroke-linecap="round"/>
      <path d="M128 54 L148 54" stroke="#f59e0b" stroke-width="3" stroke-linecap="round"/>
      <rect x="148" y="24" width="46" height="60" rx="9" fill="#1f242d" stroke="#475569" stroke-width="2"/>
      <circle cx="171" cy="54" r="15" fill="#0d1118" stroke="#475569" stroke-width="2"/>
      <circle cx="171" cy="54" r="6" fill="#5ec2ff"/>
      <path d="M201 42 C207 48, 207 60, 201 66" stroke="#f59e0b" stroke-width="2.3" stroke-linecap="round"/>
      <path d="M208 36 C216 46, 216 62, 208 72" stroke="#f59e0b" stroke-width="2" stroke-linecap="round" opacity="0.6"/>
    </svg>""",
    4: """<svg viewBox="0 0 220 110" fill="none">
      <rect x="24" y="16" width="102" height="78" rx="18" fill="#ffffff" stroke="#9e9584" stroke-width="2.2"/>
      <rect x="40" y="30" width="64" height="44" rx="9" fill="#0d1118"/>
      <path d="M56 53 Q62 45 68 53" stroke="#78d2ff" stroke-width="3" stroke-linecap="round"/>
      <path d="M78 53 Q84 45 90 53" stroke="#78d2ff" stroke-width="3" stroke-linecap="round"/>
      <rect x="112" y="46" width="12" height="18" rx="3" fill="#475569"/>
      <rect x="138" y="38" width="10" height="34" rx="4" fill="#1c8ce0"/>
      <rect x="146" y="43" width="20" height="24" rx="10" fill="#6cc8ff" stroke="#1c8ce0" stroke-width="2"/>
      <path d="M196 55 L174 55 M181 48 L174 55 L181 62" stroke="#1c8ce0" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M156 24 L159 31 M168 27 L164 33 M145 27 L149 33" stroke="#f59e0b" stroke-width="2.2" stroke-linecap="round"/>
    </svg>""",
    5: """<svg viewBox="0 0 220 110" fill="none">
      <rect x="18" y="20" width="68" height="70" rx="15" fill="#ffffff" stroke="#9e9584" stroke-width="2"/>
      <rect x="32" y="32" width="40" height="32" rx="7" fill="#0d1118"/>
      <circle cx="46" cy="48" r="4" fill="#78d2ff"/>
      <circle cx="58" cy="48" r="4" fill="#78d2ff"/>
      <rect x="114" y="20" width="68" height="70" rx="15" fill="#e9e3d7" stroke="#9e9584" stroke-width="2"/>
      <circle cx="126" cy="32" r="3.6" fill="#94a3b8" stroke="#475569" stroke-width="1.2"/>
      <circle cx="170" cy="32" r="3.6" fill="#94a3b8" stroke="#475569" stroke-width="1.2"/>
      <circle cx="126" cy="78" r="3.6" fill="#94a3b8" stroke="#475569" stroke-width="1.2"/>
      <circle cx="170" cy="78" r="3.6" fill="#94a3b8" stroke="#475569" stroke-width="1.2"/>
      <path d="M90 55 L110 55 M96 49 L90 55 L96 61 M104 49 L110 55 L104 61" stroke="#1c8ce0" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M180 26 L196 14" stroke="#64748b" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M192 17 L206 7" stroke="#5ec2ff" stroke-width="8" stroke-linecap="round"/>
    </svg>""",
    6: """<svg viewBox="0 0 220 110" fill="none">
      <path d="M10 74 C30 74, 34 56, 54 56" stroke="#334155" stroke-width="4.5" stroke-linecap="round"/>
      <rect x="52" y="50" width="14" height="12" rx="3.5" fill="#475569"/>
      <rect x="64" y="20" width="84" height="72" rx="17" fill="#ffffff" stroke="#9e9584" stroke-width="2.2"/>
      <rect x="148" y="44" width="9" height="22" rx="4.5" fill="#6cc8ff" stroke="#1c8ce0" stroke-width="1.6"/>
      <rect x="78" y="32" width="56" height="40" rx="9" fill="#0d1118"/>
      <path d="M90 53 Q96 43 102 53" stroke="#78d2ff" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M110 53 Q116 43 122 53" stroke="#78d2ff" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="99" cy="81" r="1.5" fill="#64748b"/><circle cx="106" cy="81" r="1.5" fill="#64748b"/><circle cx="113" cy="81" r="1.5" fill="#64748b"/>
      <rect x="156" y="10" width="56" height="28" rx="11" fill="#1c8ce0"/>
      <path d="M166 36 L158 44 L175 38 Z" fill="#1c8ce0"/>
      <text x="184" y="28" text-anchor="middle" fill="#ffffff" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="800">¡Hola!</text>
    </svg>""",
}


def build_html(inlined_fonts_css: str) -> str:
    return f"""<!doctype html>
<html lang="es-AR">
<head>
<meta charset="utf-8"/>
<title>Bipo — Mapa de Aventura para armar tu primer robot</title>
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

/* Exact A4 landscape minus 1mm slack so headless Chrome never emits a trailing blank page */
.page {{
  width: 297mm;
  height: 209mm;
  padding: 9mm 11mm 8mm;
  background-color: #f6f2e8;
  background-image: radial-gradient(rgba(20, 24, 32, 0.085) 1px, transparent 1px);
  background-size: 5.5mm 5.5mm;
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  page-break-after: always;
}}

.page:last-child {{
  page-break-after: auto;
}}

/* Top Header Bar */
.top-bar {{
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10mm;
  background: #ffffff;
  border: 2px solid #18202c;
  border-radius: 14px;
  padding: 3.5mm 5.5mm;
  box-shadow: 0 3px 0 #18202c;
  position: relative;
  z-index: 4;
}}

.brand-group {{
  display: flex;
  align-items: center;
  gap: 3.5mm;
}}

.title-block h1 {{
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-weight: 800;
  font-size: 17pt;
  letter-spacing: -0.03em;
  line-height: 1.05;
  color: #141820;
}}

.title-block h1 span {{
  color: #1c8ce0;
}}

.title-block p {{
  font-size: 8.8pt;
  color: #545b68;
  margin-top: 1mm;
}}

.inventor-box {{
  display: flex;
  align-items: center;
  gap: 2.5mm;
  background: #eef7ff;
  border: 1.5px dashed #1c8ce0;
  border-radius: 10px;
  padding: 2.2mm 4mm;
  font-size: 8.5pt;
  font-weight: 600;
  color: #0e4a7b;
}}

.inventor-line {{
  display: inline-block;
  width: 46mm;
  border-bottom: 1.5px solid #1c8ce0;
  height: 4mm;
}}

/* Board-Game Winding Map Stage */
.map-stage {{
  position: relative;
  flex: 1;
  margin: 4mm 0 3.5mm;
}}

.trail-svg {{
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 1;
  pointer-events: none;
}}

.cards-grid {{
  position: relative;
  z-index: 2;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  grid-template-rows: repeat(2, 1fr);
  column-gap: 9mm;
  row-gap: 7.5mm;
  height: 100%;
  padding: 1.5mm 2mm;
}}

.station {{
  background: #ffffff;
  border: 2px solid #18202c;
  border-radius: 14px;
  box-shadow: 0 3.5px 0 #18202c;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  position: relative;
}}

.station-head {{
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 2.2mm 3.5mm;
  border-bottom: 1.5px solid #e6dfd1;
}}

.badge-num {{
  display: inline-flex;
  align-items: center;
  gap: 1.6mm;
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-weight: 800;
  font-size: 8.5pt;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  padding: 0.8mm 2.6mm;
  border-radius: 999px;
  color: #ffffff;
}}

.c1 {{ background: #1c8ce0; }}
.c2 {{ background: #e86144; }}
.c3 {{ background: #16a34a; }}
.c4 {{ background: #7c3aed; }}
.c5 {{ background: #d97706; }}
.c6 {{ background: #0f172a; }}

.check-pill {{
  font-size: 7.8pt;
  font-weight: 700;
  color: #545b68;
  display: inline-flex;
  align-items: center;
  gap: 1.4mm;
}}

.check-box {{
  width: 3.6mm;
  height: 3.6mm;
  border: 1.6px solid #18202c;
  border-radius: 3px;
  display: inline-block;
  background: #f8fafc;
}}

.station-art {{
  height: 31mm;
  background: #faf8f2;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.5mm 3mm;
}}

.station-art svg {{
  width: 100%;
  height: 100%;
}}

.station-body {{
  padding: 2.2mm 3.6mm 2.8mm;
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
}}

.station-body h2 {{
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-weight: 800;
  font-size: 10.2pt;
  line-height: 1.15;
  color: #141820;
  margin-bottom: 1mm;
}}

.station-body p {{
  font-size: 8.1pt;
  line-height: 1.32;
  color: #4b5260;
}}

/* Bottom Quick-Rules Strip */
.bottom-strip {{
  display: grid;
  grid-template-columns: 1.15fr 1fr 1fr 0.95fr;
  gap: 3.5mm;
  position: relative;
  z-index: 4;
}}

.rule-pill {{
  background: #ffffff;
  border: 1.6px solid #18202c;
  border-radius: 10px;
  padding: 2.2mm 3.4mm;
  display: flex;
  align-items: center;
  gap: 2.5mm;
}}

.rule-pill.accent {{
  background: #142438;
  color: #f6f2e8;
}}

.rule-dot {{
  width: 7mm;
  height: 7mm;
  border-radius: 999px;
  background: #e6f4ff;
  border: 1.5px solid #1c8ce0;
  color: #1c8ce0;
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-weight: 800;
  font-size: 8.5pt;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}}

.rule-pill.accent .rule-dot {{
  background: #6cc8ff;
  color: #0b141c;
  border-color: #6cc8ff;
}}

.rule-text strong {{
  display: block;
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 8.4pt;
  font-weight: 800;
  line-height: 1.1;
}}

.rule-text span {{
  display: block;
  font-size: 7.4pt;
  opacity: 0.8;
  margin-top: 0.4mm;
}}

/* PAGE 2: PIECE SORTING MAT + PROMPTS + CERTIFICATE */
.mat-section-title {{
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-weight: 800;
  font-size: 11.5pt;
  margin: 3.5mm 0 2.5mm;
  display: flex;
  align-items: center;
  justify-content: space-between;
}}

.mat-section-title small {{
  font-family: 'Inter', sans-serif;
  font-weight: 600;
  font-size: 8pt;
  color: #1c8ce0;
}}

.parts-mat {{
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 3.8mm;
  flex: 1;
}}

.part-pad {{
  background: #ffffff;
  border: 2px dashed #94a3b8;
  border-radius: 12px;
  padding: 3mm 3.4mm;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}}

.part-pad-top {{
  display: flex;
  align-items: center;
  justify-content: space-between;
}}

.part-tag {{
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-weight: 800;
  font-size: 7.6pt;
  color: #1c8ce0;
  background: #eaf5ff;
  padding: 0.7mm 2.2mm;
  border-radius: 999px;
}}

.part-pad h3 {{
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-weight: 800;
  font-size: 9.8pt;
  margin-top: 1.8mm;
}}

.part-pad p {{
  font-size: 7.8pt;
  line-height: 1.3;
  color: #545b68;
  margin-top: 0.8mm;
}}

.pad-zone {{
  margin-top: 2mm;
  height: 16mm;
  border-radius: 8px;
  background: #faf8f2;
  border: 1px solid #e2dac9;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 7.5pt;
  font-weight: 600;
  color: #8b8579;
}}

.p2-bottom {{
  display: grid;
  grid-template-columns: 1.15fr 0.85fr;
  gap: 5mm;
  margin-top: 4mm;
}}

.prompts-card {{
  background: #ffffff;
  border: 2px solid #18202c;
  border-radius: 14px;
  padding: 4mm 5mm;
  box-shadow: 0 3px 0 #18202c;
}}

.prompts-card h3 {{
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-weight: 800;
  font-size: 10.5pt;
  margin-bottom: 2.5mm;
}}

.prompt-chips {{
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2.4mm;
}}

.prompt-chip {{
  background: #f5f1e6;
  border: 1.4px solid #d5ccb8;
  border-radius: 9px;
  padding: 2mm 2.8mm;
  font-size: 8.2pt;
  font-weight: 600;
  color: #1e2430;
}}

.cert-card {{
  background: #142438;
  color: #f6f2e8;
  border: 2px solid #18202c;
  border-radius: 14px;
  padding: 4mm 5mm;
  box-shadow: 0 3px 0 #18202c;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}}

.cert-top {{
  display: flex;
  align-items: center;
  justify-content: space-between;
}}

.cert-card h3 {{
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-weight: 800;
  font-size: 11pt;
  color: #6cc8ff;
}}

.cert-card p {{
  font-size: 7.8pt;
  color: #cbd5e1;
  margin: 1mm 0 2.5mm;
}}

.cert-field {{
  display: flex;
  align-items: flex-end;
  gap: 2mm;
  font-size: 8.2pt;
  font-weight: 600;
  margin-top: 1.6mm;
}}

.cert-line {{
  flex: 1;
  border-bottom: 1.4px dashed #6cc8ff;
  height: 3.6mm;
}}
</style>
</head>
<body>

<!-- ==================== PAGE 1: BOARD-GAME ADVENTURE MAP ==================== -->
<section class="page">
  <header class="top-bar">
    <div class="brand-group">
      {BIPO_LOGO_SVG}
      <div class="title-block">
        <h1>¡MAPA DE AVENTURA <span>BIPO</span>!</h1>
        <p>Seguí el camino del 1 al 6 sobre la mesa y armá tu primer robot amigo paso a paso.</p>
      </div>
    </div>
    <div class="inventor-box">
      <span>★ Inventor:</span>
      <span class="inventor-line"></span>
    </div>
  </header>

  <main class="map-stage">
    <!-- Winding board-game dashed adventure trail connecting 1 -> 2 -> 3 -> 4 -> 5 -> 6 -->
    <svg class="trail-svg" viewBox="0 0 1000 500" preserveAspectRatio="none">
      <!-- Top horizontal trail 1 -> 2 -> 3 -->
      <path d="M 165 125 L 835 125 C 945 125, 945 375, 835 375 L 165 375"
            fill="none" stroke="#1c8ce0" stroke-width="8" stroke-linecap="round" stroke-dasharray="14 14" opacity="0.55"/>
      <!-- Directional arrows along trail -->
      <polygon points="338,125 324,117 324,133" fill="#1c8ce0"/>
      <polygon points="676,125 662,117 662,133" fill="#1c8ce0"/>
      <polygon points="662,375 676,367 676,383" fill="#e86144"/>
      <polygon points="324,375 338,367 338,383" fill="#e86144"/>
      <!-- Vertical trail connector & downward arrow from Paso 3 -> Paso 4 -->
      <line x1="835" y1="220" x2="835" y2="280" stroke="#f5a623" stroke-width="6" stroke-dasharray="7 7" stroke-linecap="round"/>
      <polygon points="835,274 826,258 844,258" fill="#f5a623"/>
    </svg>

    <!-- Board-game S-flow: Top Row 1 -> 2 -> 3, Bottom Row 6 <- 5 <- 4 (real winding game!) -->
    <div class="cards-grid">
      <article class="station">
        <div class="station-head">
          <span class="badge-num c1">★ SALIDA · PASO 1</span>
          <span class="check-pill"><span class="check-box"></span> ¡Hecho!</span>
        </div>
        <div class="station-art">{STEP_SVGS[1]}</div>
        <div class="station-body">
          <h2>Abrí tu caja sobre la mesa</h2>
          <p>Sacá todas las piecitas y apoyalas en el tablero del dorso para conocer a cada una.</p>
        </div>
      </article>

      <article class="station">
        <div class="station-head">
          <span class="badge-num c2">PASO 2</span>
          <span class="check-pill"><span class="check-box"></span> ¡Hecho!</span>
        </div>
        <div class="station-art">{STEP_SVGS[2]}</div>
        <div class="station-body">
          <h2>Despertá sus ojitos</h2>
          <p>Uní el cerebro con la pantallita usando los cables de colores. ¡Así va a poder mirarte!</p>
        </div>
      </article>

      <article class="station">
        <div class="station-head">
          <span class="badge-num c3">PASO 3</span>
          <span class="check-pill"><span class="check-box"></span> ¡Hecho!</span>
        </div>
        <div class="station-art">{STEP_SVGS[3]}</div>
        <div class="station-body">
          <h2>Sumá su oído y su voz</h2>
          <p>Conectá el micrófono chiquito y el parlante para que te escuche y pueda charlar con vos.</p>
        </div>
      </article>

      <!-- Bottom row flows right-to-left (4 -> 5 -> 6 META!) just like a real board game -->
      <article class="station">
        <div class="station-head">
          <span class="badge-num c6">🏆 ¡META! · PASO 6</span>
          <span class="check-pill"><span class="check-box"></span> ¡A jugar!</span>
        </div>
        <div class="station-art">{STEP_SVGS[6]}</div>
        <div class="station-body">
          <h2>¡Enchufalo y dale nombre!</h2>
          <p>Conectá el cable en el agujerito del costado, entrá a bipo.com.ar/center y ¡a hablar!</p>
        </div>
      </article>

      <article class="station">
        <div class="station-head">
          <span class="badge-num c5">PASO 5</span>
          <span class="check-pill"><span class="check-box"></span> ¡Hecho!</span>
        </div>
        <div class="station-art">{STEP_SVGS[5]}</div>
        <div class="station-body">
          <h2>Cerrá su casita de color</h2>
          <p>Acomodá cada pieza en su huequito y ajustá los 4 tornillitos con tu destornillador.</p>
        </div>
      </article>

      <article class="station">
        <div class="station-head">
          <span class="badge-num c4">PASO 4</span>
          <span class="check-pill"><span class="check-box"></span> ¡Hecho!</span>
        </div>
        <div class="station-art">{STEP_SVGS[4]}</div>
        <div class="station-body">
          <h2>Colocá el botón mágico</h2>
          <p>Deslizá el botón celeste en el costado derecho hasta sentir un suave ¡clic!</p>
        </div>
      </article>
    </div>
  </main>

  <footer class="bottom-strip">
    <div class="rule-pill">
      <span class="rule-dot">1×</span>
      <div class="rule-text">
        <strong>Un toque en el botón</strong>
        <span>Bipo te saluda o se pone a escuchar</span>
      </div>
    </div>
    <div class="rule-pill">
      <span class="rule-dot">●</span>
      <div class="rule-text">
        <strong>Mantené apretado</strong>
        <span>Hacé una pregunta o pedile un cuento</span>
      </div>
    </div>
    <div class="rule-pill">
      <span class="rule-dot">2×</span>
      <div class="rule-text">
        <strong>Doble toque rápido</strong>
        <span>Pone sus ojitos en modo descanso</span>
      </div>
    </div>
    <div class="rule-pill accent">
      <span class="rule-dot">★</span>
      <div class="rule-text">
        <strong>bipo.com.ar/center</strong>
        <span>Elegí su voz y su nombre · Industria AR</span>
      </div>
    </div>
  </footer>
</section>

<!-- ==================== PAGE 2: SORTING MAT + PROMPTS + INVENTOR CARD ==================== -->
<section class="page">
  <header class="top-bar">
    <div class="brand-group">
      {BIPO_LOGO_SVG}
      <div class="title-block">
        <h1>TABLERO DE PIECITAS <span>bipo.</span></h1>
        <p>Apoyá cada pieza real sobre su casillero antes de empezar: ¡así no se pierde nada!</p>
      </div>
    </div>
    <div class="inventor-box">
      <span>⏱ Tiempo de juego: ~45 min en familia</span>
    </div>
  </header>

  <div class="mat-section-title">
    <span>Tu mesa de inventor (8 lugares ordenados)</span>
    <small>Tildá cada casillero cuando tengas la pieza arriba</small>
  </div>

  <div class="parts-mat">
    <div class="part-pad">
      <div>
        <div class="part-pad-top"><span class="part-tag">01 · CEREBRO</span><span class="check-box"></span></div>
        <h3>El cerebro de Bipo</h3>
        <p>La plaquita que piensa tus preguntas y se conecta al Wi-Fi.</p>
      </div>
      <div class="pad-zone">Apoyá el cerebro acá</div>
    </div>

    <div class="part-pad">
      <div>
        <div class="part-pad-top"><span class="part-tag">02 · OJITOS</span><span class="check-box"></span></div>
        <h3>Pantallita de ojitos</h3>
        <p>Donde parpadea, sonríe y hace caras graciosas.</p>
      </div>
      <div class="pad-zone">Apoyá los ojitos acá</div>
    </div>

    <div class="part-pad">
      <div>
        <div class="part-pad-top"><span class="part-tag">03 · OÍDO</span><span class="check-box"></span></div>
        <h3>El oído chiquito</h3>
        <p>La piecita redonda con la que escucha tu voz.</p>
      </div>
      <div class="pad-zone">Apoyá el oído acá</div>
    </div>

    <div class="part-pad">
      <div>
        <div class="part-pad-top"><span class="part-tag">04 · VOZ</span><span class="check-box"></span></div>
        <h3>Potenciador + Parlante</h3>
        <p>Las dos piecitas que hacen sonar fuerte su voz.</p>
      </div>
      <div class="pad-zone">Apoyá su voz acá</div>
    </div>

    <div class="part-pad">
      <div>
        <div class="part-pad-top"><span class="part-tag">05 · CASITA</span><span class="check-box"></span></div>
        <h3>Carita y espalda</h3>
        <p>Las dos mitades suaves que protegen todo adentro.</p>
      </div>
      <div class="pad-zone">Apoyá su casita acá</div>
    </div>

    <div class="part-pad">
      <div>
        <div class="part-pad-top"><span class="part-tag">06 · BOTÓN</span><span class="check-box"></span></div>
        <h3>Botón mágico</h3>
        <p>La tecla celeste del costado + su botoncito interno.</p>
      </div>
      <div class="pad-zone">Apoyá el botón acá</div>
    </div>

    <div class="part-pad">
      <div>
        <div class="part-pad-top"><span class="part-tag">07 · CABLES</span><span class="check-box"></span></div>
        <h3>Cables de colores</h3>
        <p>Unen las piecitas sin soldar, más el cable trenzado.</p>
      </div>
      <div class="pad-zone">Apoyá los cables acá</div>
    </div>

    <div class="part-pad">
      <div>
        <div class="part-pad-top"><span class="part-tag">08 · TALLER</span><span class="check-box"></span></div>
        <h3>Destornillador + 4 tornillos</h3>
        <p>Tus herramientas para cerrar la casita al final.</p>
      </div>
      <div class="pad-zone">Apoyá los 4 tornillos acá</div>
    </div>
  </div>

  <div class="p2-bottom">
    <div class="prompts-card">
      <h3>💬 Primeras preguntas para probar apenas despierte Bipo</h3>
      <div class="prompt-chips">
        <div class="prompt-chip">«¿Por qué el cielo es celeste?»</div>
        <div class="prompt-chip">«Inventá un cuento corto con un dragón»</div>
        <div class="prompt-chip">«Ayudame a recordar la tabla del 7»</div>
        <div class="prompt-chip">«¿Cómo duermen los astronautas?»</div>
      </div>
    </div>

    <div class="cert-card">
      <div>
        <div class="cert-top">
          <h3>★ CARNET DE INVENTOR</h3>
          <span style="font-size: 7.5pt; color: #94a3b8; font-weight: 700;">BIPO ARGENTINA</span>
        </div>
        <p>¡Felicitaciones! Construiste tu primer robot amigo con tus propias manos.</p>
      </div>
      <div>
        <div class="cert-field"><span>Nombre de mi Bipo:</span><span class="cert-line"></span></div>
        <div class="cert-field"><span>Creado por:</span><span class="cert-line"></span></div>
        <div class="cert-field"><span>Fecha:</span><span class="cert-line"></span></div>
      </div>
    </div>
  </div>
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
        html_path = os.path.join(tmp, "bipo-mapa.html")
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
    fonts = sorted(set(x.decode("latin1").split("+")[-1] for x in re.findall(rb"/BaseFont\s*/([#A-Za-z0-9\-\+,\.]+)", raw)))
    print(f"PDF generated: {hw_pdf} ({os.path.getsize(hw_pdf)} bytes)")
    print(f"Page count: {pages} (expected: 2)")
    print(f"Embedded fonts: {fonts}")
    if pages != 2:
        raise SystemExit(f"ERROR: Expected 2 pages, got {pages}!")


if __name__ == "__main__":
    main()
