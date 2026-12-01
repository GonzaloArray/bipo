#!/usr/bin/env python3
"""
Generate watertight, slicer-ready binary STL meshes for Bipo v1.1 (68x58x30 mm)
using pure Python (zero external dependencies).

Parts generated:
  1. hardware/stl/bipo_front_shell.stl   — Front matte shell with ST7789 window,
     acoustic grille, recessed internal left USB-C ear-hole pocket, right single button slot.
  2. hardware/stl/bipo_rear_shell.stl    — Rear snap-fit backplate with ESP32-S3 standoffs
     and 35x25 mm speaker acoustic cradle ribs.
  3. hardware/stl/bipo_single_button.stl — Printable right-side tactile keycap + flange.
"""

from __future__ import annotations

import math
import os
import struct
from typing import List, Tuple

Vec3 = Tuple[float, float, float]
Tri = Tuple[Vec3, Vec3, Vec3]


def cross(a: Vec3, b: Vec3) -> Vec3:
    return (
        a[1] * b[2] - a[2] * b[1],
        a[2] * b[0] - a[0] * b[2],
        a[0] * b[1] - a[1] * b[0],
    )


def sub(a: Vec3, b: Vec3) -> Vec3:
    return (a[0] - b[0], a[1] - b[1], a[2] - b[2])


def normalize(v: Vec3) -> Vec3:
    l = math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2])
    return (v[0] / l, v[1] / l, v[2] / l) if l > 1e-9 else (0.0, 0.0, 1.0)


def write_binary_stl(path: str, tris: List[Tri], header_text: str) -> None:
    os.makedirs(os.path.dirname(path), exist_ok=True)
    header = header_text.encode("ascii", errors="ignore")[:80].ljust(80, b"\x00")
    with open(path, "wb") as f:
        f.write(header)
        f.write(struct.pack("<I", len(tris)))
        for a, b, c in tris:
            n = normalize(cross(sub(b, a), sub(c, a)))
            f.write(struct.pack("<12fH", *n, *a, *b, *c, 0))


def add_box(tris: List[Tri], x0: float, x1: float, y0: float, y1: float, z0: float, z1: float) -> None:
    """Append an axis-aligned watertight box with outward-facing triangles."""
    if x1 <= x0 or y1 <= y0 or z1 <= z0:
        return
    p000 = (x0, y0, z0)
    p100 = (x1, y0, z0)
    p110 = (x1, y1, z0)
    p010 = (x0, y1, z0)
    p001 = (x0, y0, z1)
    p101 = (x1, y0, z1)
    p111 = (x1, y1, z1)
    p011 = (x0, y1, z1)

    quads = [
        (p000, p010, p110, p100),  # -Z bottom
        (p001, p101, p111, p011),  # +Z top
        (p000, p100, p101, p001),  # -Y front
        (p010, p011, p111, p110),  # +Y back
        (p000, p001, p011, p010),  # -X left
        (p100, p110, p111, p101),  # +X right
    ]
    for a, b, c, d in quads:
        tris.append((a, b, c))
        tris.append((a, c, d))


def add_cylinder(tris: List[Tri], cx: float, cy: float, z0: float, z1: float, r: float, segs: int = 24) -> None:
    """Append a watertight Z-axis cylinder."""
    bot_c = (cx, cy, z0)
    top_c = (cx, cy, z1)
    pts_b = []
    pts_t = []
    for i in range(segs):
        ang = 2.0 * math.pi * i / segs
        x = cx + r * math.cos(ang)
        y = cy + r * math.sin(ang)
        pts_b.append((x, y, z0))
        pts_t.append((x, y, z1))
    for i in range(segs):
        j = (i + 1) % segs
        # bottom (-Z)
        tris.append((bot_c, pts_b[j], pts_b[i]))
        # top (+Z)
        tris.append((top_c, pts_t[i], pts_t[j]))
        # side
        tris.append((pts_b[i], pts_b[j], pts_t[j]))
        tris.append((pts_b[i], pts_t[j], pts_t[i]))


def add_pill_z(tris: List[Tri], cx: float, cy: float, z0: float, z1: float, w: float, h: float, segs: int = 20) -> None:
    """Append a vertical stadium/pill extrusion along Z (h >= w)."""
    r = w / 2.0
    straight = max(0.0, h - w)
    half_s = straight / 2.0
    ring: List[Tuple[float, float]] = []
    for i in range(segs // 2 + 1):
        ang = math.pi * i / (segs // 2)
        ring.append((cx + r * math.cos(ang), cy + half_s + r * math.sin(ang)))
    for i in range(segs // 2 + 1):
        ang = math.pi + math.pi * i / (segs // 2)
        ring.append((cx + r * math.cos(ang), cy - half_s + r * math.sin(ang)))

    bot_c = (cx, cy, z0)
    top_c = (cx, cy, z1)
    n = len(ring)
    for i in range(n):
        j = (i + 1) % n
        b0 = (ring[i][0], ring[i][1], z0)
        b1 = (ring[j][0], ring[j][1], z0)
        t0 = (ring[i][0], ring[i][1], z1)
        t1 = (ring[j][0], ring[j][1], z1)
        tris.append((bot_c, b1, b0))
        tris.append((top_c, t0, t1))
        tris.append((b0, b1, t1))
        tris.append((b0, t1, t0))


def build_front_shell() -> List[Tri]:
    """
    Front matte housing: 68 x 58 x 19 mm (prints face-down at Z=0, zero supports).
    - Front wall thickness: 2.4 mm with centered 24.6 x 24.6 mm ST7789 IPS window (Y=+4 mm)
    - Acoustic grille bar gap below display (Y=-18..-15 mm)
    - Left wall (-X=-34 mm): RECESSED internal USB-C ear-hole pocket (10.2 x 4.8 mm pass-through
      framed by an internal 2.4 mm reinforcement collar — completely flush with outer wall)
    - Right wall (+X=+34 mm): single tactile button aperture (16.6 x 8.6 mm)
    """
    tris: List[Tri] = []
    W, H, D, T = 68.0, 58.0, 19.0, 2.4
    hx, hy = W / 2.0, H / 2.0

    # Front faceplate around ST7789 window (x: -12.3..12.3, y: -8.3..16.3)
    wx0, wx1 = -12.3, 12.3
    wy0, wy1 = -8.3, 16.3
    # Top band above screen
    add_box(tris, -hx, hx, wy1, hy, 0.0, T)
    # Left & right cheeks beside screen
    add_box(tris, -hx, wx0, wy0, wy1, 0.0, T)
    add_box(tris, wx1, hx, wy0, wy1, 0.0, T)
    # Chin between screen and acoustic vents (y: -15.5..-8.3)
    add_box(tris, -hx, hx, -15.5, wy0, 0.0, T)
    # Acoustic vent ribs across y: -21.0..-15.5
    add_box(tris, -hx, -15.0, -21.0, -15.5, 0.0, T)
    add_box(tris, 15.0, hx, -21.0, -15.5, 0.0, T)
    for idx in range(7):
        rx = -15.0 + idx * 4.4
        add_box(tris, rx, rx + 2.2, -21.0, -15.5, 0.0, T)
    # Bottom chin below vents
    add_box(tris, -hx, hx, -hy, -21.0, 0.0, T)

    # Top wall (+Y) & Bottom wall (-Y)
    add_box(tris, -hx, hx, hy - T, hy, T, D)
    add_box(tris, -hx, hx, -hy, -hy + T, T, D)

    # LEFT WALL (-X) WITH RECESSED INTERNAL USB-C EAR-HOLE POCKET (y: -4.1..6.1, z: 7.8..12.6)
    uy0, uy1 = -4.1, 6.1
    uz0, uz1 = 7.8, 12.6
    # Outer left wall split cleanly around the recessed ear-hole aperture
    add_box(tris, -hx, -hx + T, -hy + T, uy0, T, D)
    add_box(tris, -hx, -hx + T, uy1, hy - T, T, D)
    add_box(tris, -hx, -hx + T, uy0, uy1, T, uz0)
    add_box(tris, -hx, -hx + T, uy0, uy1, uz1, D)
    # Internal recessed ear-hole pocket collar (projects inward +3.2 mm to frame & protect USB-C)
    collar_in = -hx + T + 3.2
    add_box(tris, -hx + T, collar_in, uy0 - 2.2, uy0, uz0 - 2.0, uz1 + 2.0)
    add_box(tris, -hx + T, collar_in, uy1, uy1 + 2.2, uz0 - 2.0, uz1 + 2.0)
    add_box(tris, -hx + T, collar_in, uy0, uy1, uz0 - 2.0, uz0)
    add_box(tris, -hx + T, collar_in, uy0, uy1, uz1, uz1 + 2.0)

    # RIGHT WALL (+X) WITH SINGLE TACTILE BUTTON SLOT (y: -7.3..9.3, z: 6.0..14.6)
    by0, by1 = -7.3, 9.3
    bz0, bz1 = 6.0, 14.6
    add_box(tris, hx - T, hx, -hy + T, by0, T, D)
    add_box(tris, hx - T, hx, by1, hy - T, T, D)
    add_box(tris, hx - T, hx, by0, by1, T, bz0)
    add_box(tris, hx - T, hx, by0, by1, bz1, D)

    # Internal display retention rails (ST7789 PCB sits cleanly behind window)
    add_box(tris, -16.8, -14.8, -14.5, 22.5, T, T + 3.2)
    add_box(tris, 14.8, 16.8, -14.5, 22.5, T, T + 3.2)

    return tris


def build_rear_shell() -> List[Tri]:
    """
    Rear matte backplate: 68 x 58 x 12 mm + 3 mm perimeter snap-fit mating tongue.
    Includes 4 ESP32-S3 DevKitC-1 N16R8 standoffs and 35x25 mm speaker cradle ribs.
    """
    tris: List[Tri] = []
    W, H, D, T = 68.0, 58.0, 12.0, 2.4
    TOL = 0.25
    hx, hy = W / 2.0, H / 2.0

    # Solid rear face
    add_box(tris, -hx, hx, -hy, hy, 0.0, T)

    # Perimeter outer walls
    add_box(tris, -hx, hx, hy - T, hy, T, D)
    add_box(tris, -hx, hx, -hy, -hy + T, T, D)
    add_box(tris, -hx, -hx + T, -hy + T, hy - T, T, D)
    add_box(tris, hx - T, hx, -hy + T, hy - T, T, D)

    # Perimeter snap-fit mating tongue (inset by T + TOL so it clicks inside front shell)
    ix = hx - T - TOL
    iy = hy - T - TOL
    lip_w = 1.4
    lip_h = 3.0
    add_box(tris, -ix, ix, iy - lip_w, iy, D, D + lip_h)
    add_box(tris, -ix, ix, -iy, -iy + lip_w, D, D + lip_h)
    add_box(tris, -ix, -ix + lip_w, -iy + lip_w, iy - lip_w, D, D + lip_h)
    add_box(tris, ix - lip_w, ix, -iy + lip_w, iy - lip_w, D, D + lip_h)

    # 4 ESP32-S3 N16R8 mounting standoffs (55 x 28 mm board footprint)
    for sx in (-24.0, 24.0):
        for sy in (-9.5, 13.5):
            add_cylinder(tris, sx, sy, T, T + 4.2, 2.7, segs=20)

    # Speaker acoustic cradle ribs (holds 35 x 25 mm 4ohm 3W speaker)
    add_box(tris, -19.5, -17.5, -24.0, -8.0, T, T + 5.2)
    add_box(tris, 17.5, 19.5, -24.0, -8.0, T, T + 5.2)

    return tris


def build_single_button() -> List[Tri]:
    """Single tactile side keycap (GPIO 0) with anti-fallout collar flange."""
    tris: List[Tri] = []
    # Internal anti-fallout flange (10.6 x 18.6 x 1.6 mm)
    add_pill_z(tris, 0.0, 0.0, 0.0, 1.6, 10.6, 18.6, segs=24)
    # Exterior rounded tactile pill button (8.0 x 16.0 x 4.0 mm)
    add_pill_z(tris, 0.0, 0.0, 1.6, 5.6, 8.0, 16.0, segs=24)
    return tris


def main() -> None:
    base = os.path.dirname(os.path.abspath(__file__))
    stl_dir = os.path.join(base, "stl")
    pub_dir = os.path.join(os.path.dirname(base), "public", "downloads")
    os.makedirs(stl_dir, exist_ok=True)
    os.makedirs(pub_dir, exist_ok=True)

    parts = [
        ("bipo_front_shell.stl", build_front_shell(), "Bipo v1.1 Front Shell 68x58x19mm Recessed USB-C"),
        ("bipo_rear_shell.stl", build_rear_shell(), "Bipo v1.1 Rear Shell 68x58x12mm Snap-Fit"),
        ("bipo_single_button.stl", build_single_button(), "Bipo v1.1 Single Side Button GPIO0"),
    ]

    for fname, tris, title in parts:
        p1 = os.path.join(stl_dir, fname)
        p2 = os.path.join(pub_dir, fname)
        write_binary_stl(p1, tris, title)
        write_binary_stl(p2, tris, title)
        print(f"Generated {fname}: {len(tris)} triangles ({os.path.getsize(p1)} bytes)")

    # Also copy OpenSCAD source to public/downloads for open editing
    scad_src = os.path.join(base, "bipo_enclosure.scad")
    scad_dst = os.path.join(pub_dir, "bipo_enclosure.scad")
    if os.path.exists(scad_src):
        with open(scad_src, "rb") as fsrc, open(scad_dst, "wb") as fdst:
            fdst.write(fsrc.read())
        print(f"Copied bipo_enclosure.scad to {scad_dst}")


if __name__ == "__main__":
    main()
