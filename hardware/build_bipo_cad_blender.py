"""
BIPO v2.0 — Parametric 1:1 Millimeter 3D-Printable CAD Generator (Blender 5.2 LTS)

Run headless:
  /opt/homebrew/bin/blender --background --python hardware/build_bipo_cad_blender.py

Architecture (84.0 x 66.0 x 38.0 mm, Wall 2.6 mm, Outer Corner Radius 11.0 mm):
  Split plane at Z = 15.0 mm (front faceplate lid = 15 mm, rear main chassis = 23 mm):
  - Front Shell (Z=0..15 mm) holds ST7789 1.3" IPS display, INMP441 mic, 4 Ohm 3W speaker.
  - Rear Chassis (Z=15..38 mm) holds ESP32-S3 N16R8 aligned directly with the RECESSED LEFT
    USB-C ear-hole pocket, MAX98357A amp, and RIGHT SINGLE TACTILE BUTTON + 6x6mm switch cradle.
  - Zero supports required on any part; all 3 printable parts sit 100% flat on Z=0.
"""

import math
import os
import shutil
import bmesh
import bpy
from mathutils import Matrix

# Global millimeter constants
W = 84.0
H = 66.0
D_FRONT = 15.0
D_REAR = 23.0
D_TOTAL = D_FRONT + D_REAR  # 38.0 mm
WALL = 2.6
CORNER_R = 11.0
TOL = 0.25

# Component positions in Assembly Coords (X=right, Y=up, Z=0 front face -> Z=38 rear face)
DISP_Y = 7.0
DISP_WIN = 24.2
DISP_PCB_W = 28.6
DISP_PCB_H = 40.0

MIC_X = -24.5
MIC_Y = -19.5

SPK_X = 2.0
SPK_Y = -18.5

# Inside Rear Chassis (Z_asm = 15..38 -> rear local Z_rear = 38 - Z_asm, X_rear = -X_asm)
USB_Y = 10.5
USB_Z_REAR = 9.5   # 9.5 mm from rear outer wall => Z_asm = 28.5 mm (right on ESP32-S3 USB-C!)

BTN_Y = 4.0
BTN_Z_REAR = 12.5  # 12.5 mm from rear outer wall => Z_asm = 25.5 mm (centered inside rear wall!)

SCREW_X = 31.5
SCREW_Y = 22.5


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def set_units_mm():
    scene = bpy.context.scene
    scene.unit_settings.system = "METRIC"
    scene.unit_settings.scale_length = 0.001
    scene.unit_settings.length_unit = "MILLIMETERS"


def make_material(name, rgba, roughness=0.45, metallic=0.0):
    mat = bpy.data.materials.new(name=name)
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = rgba
        bsdf.inputs["Roughness"].default_value = roughness
        bsdf.inputs["Metallic"].default_value = metallic
    return mat


def create_mesh_obj(name, bm, mat=None):
    mesh = bpy.data.meshes.new(name)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    if mat:
        obj.data.materials.append(mat)
    return obj


def rounded_rect_pts(w, h, r, segs_per_corner=12):
    r = min(r, w / 2.0 - 0.05, h / 2.0 - 0.05)
    hw, hh = w / 2.0, h / 2.0
    corners = [
        (hw - r, hh - r, 0.0, math.pi / 2.0),
        (-hw + r, hh - r, math.pi / 2.0, math.pi),
        (-hw + r, -hh + r, math.pi, 1.5 * math.pi),
        (hw - r, -hh + r, 1.5 * math.pi, 2.0 * math.pi),
    ]
    pts = []
    for cx, cy, a0, a1 in corners:
        for i in range(segs_per_corner):
            t = i / segs_per_corner
            ang = a0 + (a1 - a0) * t
            pts.append((cx + r * math.cos(ang), cy + r * math.sin(ang)))
    return pts


def make_rounded_prism(name, w, h, z0, z1, r, chamfer_bottom=0.0, chamfer_top=0.0, segs=12):
    bm = bmesh.new()
    layers = []
    if chamfer_bottom > 0.0:
        layers.append((z0, w - 2 * chamfer_bottom, h - 2 * chamfer_bottom, max(1.0, r - chamfer_bottom)))
        layers.append((z0 + chamfer_bottom, w, h, r))
    else:
        layers.append((z0, w, h, r))

    if chamfer_top > 0.0:
        layers.append((z1 - chamfer_top, w, h, r))
        layers.append((z1, w - 2 * chamfer_top, h - 2 * chamfer_top, max(1.0, r - chamfer_top)))
    else:
        layers.append((z1, w, h, r))

    rings = []
    for z, lw, lh, lr in layers:
        pts = rounded_rect_pts(lw, lh, lr, segs)
        rings.append([bm.verts.new((x, y, z)) for (x, y) in pts])

    n = len(rings[0])
    for k in range(len(rings) - 1):
        r0, r1 = rings[k], rings[k + 1]
        for i in range(n):
            j = (i + 1) % n
            bm.faces.new((r0[i], r0[j], r1[j], r1[i]))

    bm.faces.new(list(reversed(rings[0])))
    bm.faces.new(rings[-1])
    bmesh.ops.triangulate(bm, faces=bm.faces)
    return create_mesh_obj(name, bm)


def make_box(name, cx, cy, cz, sx, sy, sz):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0, matrix=Matrix.Translation((cx, cy, cz)) @ Matrix.Diagonal((sx, sy, sz, 1.0)))
    bmesh.ops.triangulate(bm, faces=bm.faces)
    return create_mesh_obj(name, bm)


def make_cyl_z(name, cx, cy, z0, z1, radius, segs=24):
    bm = bmesh.new()
    bmesh.ops.create_cone(
        bm,
        cap_ends=True,
        cap_tris=True,
        segments=segs,
        radius1=radius,
        radius2=radius,
        depth=z1 - z0,
        matrix=Matrix.Translation((cx, cy, (z0 + z1) / 2.0)),
    )
    return create_mesh_obj(name, bm)


def make_pill_x(name, x0, x1, cy, cz, height_y, depth_z, segs=10):
    r = min(height_y, depth_z) / 2.0
    pts = rounded_rect_pts(depth_z, height_y, r, segs)
    bm = bmesh.new()
    ring0 = [bm.verts.new((x0, cy + v, cz + u)) for (u, v) in pts]
    ring1 = [bm.verts.new((x1, cy + v, cz + u)) for (u, v) in pts]
    n = len(pts)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((ring0[i], ring0[j], ring1[j], ring1[i]))
    bm.faces.new(list(reversed(ring0)))
    bm.faces.new(ring1)
    bmesh.ops.triangulate(bm, faces=bm.faces)
    return create_mesh_obj(name, bm)


def make_pill_z(name, cx, cy, z0, z1, width_x, height_y, segs=12):
    r = min(width_x, height_y) / 2.0
    pts = rounded_rect_pts(width_x, height_y, r, segs)
    bm = bmesh.new()
    ring0 = [bm.verts.new((cx + x, cy + y, z0)) for (x, y) in pts]
    ring1 = [bm.verts.new((cx + x, cy + y, z1)) for (x, y) in pts]
    n = len(pts)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((ring0[i], ring0[j], ring1[j], ring1[i]))
    bm.faces.new(list(reversed(ring0)))
    bm.faces.new(ring1)
    bmesh.ops.triangulate(bm, faces=bm.faces)
    return create_mesh_obj(name, bm)


def bool_op(target, tool, op="DIFFERENCE"):
    mod = target.modifiers.new(name=f"Bool_{op}", type="BOOLEAN")
    mod.operation = op
    try:
        mod.solver = "MANIFOLD"
    except Exception:
        mod.solver = "EXACT"
    mod.object = tool
    bpy.context.view_layer.objects.active = target
    bpy.ops.object.modifier_apply(modifier=mod.name)
    bpy.data.objects.remove(tool, do_unlink=True)


def finalize_mesh(obj):
    """Ensure clean triangulated, valid, outward-normal manifold geometry."""
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4)
    bmesh.ops.triangulate(bm, faces=bm.faces)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    non_manifold = sum(1 for e in bm.edges if not e.is_manifold)
    bm.to_mesh(obj.data)
    bm.free()
    invalid = obj.data.validate(verbose=False)
    return non_manifold, invalid


def join_objects(objs, name):
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join()
    objs[0].name = name
    return objs[0]


def build_front_shell(mat_shell):
    """
    Front faceplate lid (84 x 66 x 15 mm, prints face-down flat on Z=0, zero supports).
    Holds: ST7789 1.3" IPS display, INMP441 mic, 4 Ohm 3W speaker + 4 M2.5 screw bosses.
    """
    shell = make_rounded_prism("Front_Shell_Printable", W, H, 0.0, D_FRONT, CORNER_R, chamfer_bottom=1.4, segs=14)

    # 1. Hollow cavity
    cavity = make_rounded_prism(
        "Cavity",
        W - 2 * WALL,
        H - 2 * WALL,
        WALL,
        D_FRONT + 2.0,
        max(3.0, CORNER_R - WALL),
        segs=14,
    )
    bool_op(shell, cavity, "DIFFERENCE")

    # 2. Alignment rabbet step around split rim (accepts rear shell mating tongue)
    step_cut = make_rounded_prism(
        "RabbetStep",
        W - WALL,
        H - WALL,
        D_FRONT - 2.2,
        D_FRONT + 1.5,
        max(3.0, CORNER_R - WALL / 2.0),
        segs=14,
    )
    bool_op(shell, step_cut, "DIFFERENCE")

    # 3. ST7789 1.3" IPS active display opening (24.2 x 24.2 mm)
    disp_win = make_rounded_prism("DispWin", DISP_WIN, DISP_WIN, -1.0, WALL + 1.5, 1.5, segs=6)
    disp_win.location = (0.0, DISP_Y, 0.0)
    bpy.context.view_layer.update()
    bool_op(shell, disp_win, "DIFFERENCE")

    # 4. Internal ST7789 PCB retention rails (28.6 x 40.0 mm cradle)
    rail_h = 3.8
    rail_t = 1.8
    for r_obj in (
        make_box("R_L", -(DISP_PCB_W / 2.0 + rail_t / 2.0), DISP_Y, WALL + rail_h / 2.0 - 0.4, rail_t, DISP_PCB_H + 1.6, rail_h + 0.8),
        make_box("R_R", (DISP_PCB_W / 2.0 + rail_t / 2.0), DISP_Y, WALL + rail_h / 2.0 - 0.4, rail_t, DISP_PCB_H + 1.6, rail_h + 0.8),
        make_box("R_T", 0.0, DISP_Y + DISP_PCB_H / 2.0 + rail_t / 2.0, WALL + rail_h / 2.0 - 0.4, DISP_PCB_W + 2 * rail_t, rail_t, rail_h + 0.8),
    ):
        bool_op(shell, r_obj, "UNION")

    # 5. Front acoustic micro-dot speaker grille (2 rows x 9 holes below display; mirrored X because front flips 180 Y in assembly)
    grille_holes = [
        make_cyl_z(f"G_{row_y}_{col}", -SPK_X + col * 3.1, row_y, -1.0, WALL + 1.4, 0.9, segs=14)
        for row_y in (-18.0, -21.2)
        for col in range(-4, 5)
    ]
    bool_op(shell, join_objects(grille_holes, "GrilleCut"), "DIFFERENCE")

    # 6. Dedicated INMP441 circular mic cradle (dia 14.6 mm inner) + dia 2.4 mm acoustic port (mirrored X so it lands at MIC_X in assembly)
    mic_ring = make_cyl_z("MicRing", -MIC_X, MIC_Y, WALL - 0.5, WALL + 3.4, 9.0, segs=24)
    mic_in = make_cyl_z("MicIn", -MIC_X, MIC_Y, WALL + 0.4, WALL + 5.0, 7.3, segs=24)
    bool_op(mic_ring, mic_in, "DIFFERENCE")
    bool_op(shell, mic_ring, "UNION")
    bool_op(shell, make_cyl_z("MicPort", -MIC_X, MIC_Y, -1.0, WALL + 1.5, 1.2, segs=16), "DIFFERENCE")

    # 7. Four M2.5 corner screw bosses (self-tapping dia 2.1 mm pilot holes)
    for sx in (-SCREW_X, SCREW_X):
        for sy in (-SCREW_Y, SCREW_Y):
            bool_op(shell, make_cyl_z(f"Boss_{sx}_{sy}", sx, sy, WALL - 0.5, D_FRONT - 0.1, 3.1, segs=20), "UNION")
            bool_op(shell, make_cyl_z(f"Pilot_{sx}_{sy}", sx, sy, D_FRONT - 8.5, D_FRONT + 1.0, 1.05, segs=16), "DIFFERENCE")

    shell.data.materials.append(mat_shell)
    return shell


def build_rear_shell(mat_shell):
    """
    Rear main chassis (84 x 66 x 23 mm + 2.0 mm perimeter mating tongue, prints back-down on Z=0).
    Holds: ESP32-S3 N16R8 + RECESSED LEFT USB-C EAR-HOLE + RIGHT SINGLE BUTTON + MAX98357A + speaker ribs.
    Note: When assembled, rear rotates 180 deg around Y (so +X local = -X assembly [LEFT USB wall],
          -X local = +X assembly [RIGHT button wall], Z_local=0 -> Z_asm=38).
    """
    rear = make_rounded_prism("Rear_Shell_Printable", W, H, 0.0, D_REAR, CORNER_R, chamfer_bottom=1.4, segs=14)

    # 1. Hollow interior cavity
    cavity = make_rounded_prism(
        "RearCavity",
        W - 2 * WALL,
        H - 2 * WALL,
        WALL,
        D_REAR + 2.5,
        max(3.0, CORNER_R - WALL),
        segs=14,
    )
    bool_op(rear, cavity, "DIFFERENCE")

    # 2. Mating perimeter tongue (offset cleanly inward so zero coplanar faces!)
    t_out = make_rounded_prism(
        "TongueOut",
        W - WALL - TOL * 2,
        H - WALL - TOL * 2,
        D_REAR - 1.2,
        D_REAR + 2.0,
        max(3.0, CORNER_R - WALL / 2.0),
        segs=14,
    )
    t_in = make_rounded_prism(
        "TongueIn",
        W - WALL * 2 - TOL * 2 + 0.1,
        H - WALL * 2 - TOL * 2 + 0.1,
        D_REAR - 1.8,
        D_REAR + 3.0,
        max(3.0, CORNER_R - WALL),
        segs=14,
    )
    bool_op(t_out, t_in, "DIFFERENCE")
    bool_op(rear, t_out, "UNION")

    # 3. LEFT WALL IN ASSEMBLY (= -X local wall of rear shell): RECESSED INTERNAL USB-C EAR-HOLE
    # Internal reinforcement collar
    usb_collar = make_pill_x(
        "UsbCollar",
        -W / 2.0 + WALL - 0.4,
        -W / 2.0 + WALL + 3.2,
        USB_Y,
        USB_Z_REAR,
        17.5,
        11.6,
        segs=10,
    )
    bool_op(rear, usb_collar, "UNION")
    # Outer flush recessed ear-hole pocket (1.5 mm inset into outer wall — zero protrusion!)
    usb_pocket = make_pill_x(
        "UsbPocket",
        -W / 2.0 - 1.5,
        -W / 2.0 + 1.5,
        USB_Y,
        USB_Z_REAR,
        15.0,
        9.4,
        segs=10,
    )
    bool_op(rear, usb_pocket, "DIFFERENCE")
    # USB-C connector pass-through inside pocket
    usb_slot = make_pill_x(
        "UsbSlot",
        -W / 2.0 - 1.5,
        -W / 2.0 + WALL + 4.0,
        USB_Y,
        USB_Z_REAR,
        11.4,
        6.0,
        segs=10,
    )
    bool_op(rear, usb_slot, "DIFFERENCE")

    # 4. RIGHT WALL IN ASSEMBLY (= +X local wall of rear shell): SINGLE TACTILE BUTTON + 6x6mm SWITCH CRADLE
    btn_slot = make_pill_x(
        "BtnSlot",
        W / 2.0 - WALL - 1.5,
        W / 2.0 + 1.5,
        BTN_Y,
        BTN_Z_REAR,
        17.0,
        8.8,
        segs=10,
    )
    bool_op(rear, btn_slot, "DIFFERENCE")

    # Internal 6x6x5 mm tactile switch holder bracket behind the button aperture (overlapping cleanly for manifold union)
    sw_x = W / 2.0 - WALL - 6.4
    for s_obj in (
        make_box("SwPedestal", sw_x - 0.6, BTN_Y, WALL + (BTN_Z_REAR - 4.4 - WALL) / 2.0, 6.0, 12.0, BTN_Z_REAR - 4.4 - WALL + 1.2),
        make_box("SwBack", sw_x - 2.2, BTN_Y, BTN_Z_REAR, 2.4, 12.0, 10.4),
        make_box("SwBot", sw_x - 0.2, BTN_Y - 4.2, BTN_Z_REAR, 5.8, 2.4, 10.4),
        make_box("SwTop", sw_x - 0.2, BTN_Y + 4.2, BTN_Z_REAR, 5.8, 2.4, 10.4),
    ):
        bool_op(rear, s_obj, "UNION")

    # 5. Four corner M2.5 countersunk screw towers (pass-through dia 2.9 mm + countersink dia 5.4 mm)
    for sx in (-SCREW_X, SCREW_X):
        for sy in (-SCREW_Y, SCREW_Y):
            bool_op(rear, make_cyl_z(f"Tower_{sx}_{sy}", sx, sy, WALL - 0.5, D_REAR - 0.1, 3.4, segs=20), "UNION")
            bool_op(rear, make_cyl_z(f"Bore_{sx}_{sy}", sx, sy, -1.0, D_REAR + 1.5, 1.45, segs=16), "DIFFERENCE")
            bool_op(rear, make_cyl_z(f"CSink_{sx}_{sy}", sx, sy, -0.6, 2.3, 2.75, segs=18), "DIFFERENCE")

    # 6. ESP32-S3 DevKitC-1 N16R8 standoffs + side alignment ribs (fits up to 69.6 x 28.6 mm clones!)
    for idx, (ex, ey) in enumerate(((-30.5, USB_Y - 12.0), (-30.5, USB_Y + 12.0), (25.5, USB_Y - 12.0), (25.5, USB_Y + 12.0))):
        bool_op(rear, make_cyl_z(f"EspSt_{idx}", ex, ey, WALL - 0.5, WALL + 3.8, 2.1, segs=16), "UNION")
    bool_op(rear, make_box("EspRibT", -3.5, USB_Y + 15.2, WALL + 3.2, 56.0, 1.8, 7.0), "UNION")
    bool_op(rear, make_box("EspRibB", -3.5, USB_Y - 15.2, WALL + 3.2, 56.0, 1.8, 7.0), "UNION")

    # 7. MAX98357A amplifier cradle (21.6 x 21.6 mm pocket in lower-right assembly = +X local)
    amp_x, amp_y = 19.5, -15.5
    bool_op(rear, make_box("AmpRibL", amp_x - 11.7, amp_y, WALL + 2.6, 1.8, 17.0, 5.8), "UNION")
    bool_op(rear, make_box("AmpRibR", amp_x + 11.7, amp_y, WALL + 2.6, 1.8, 17.0, 5.8), "UNION")

    # 8. Speaker acoustic hold-down ribs (holds 35x25x8 mm speaker snugly toward front grille)
    bool_op(rear, make_box("SpkRibL", SPK_X - 18.6, SPK_Y, WALL + 4.0, 1.8, 16.0, 8.6), "UNION")
    bool_op(rear, make_box("SpkRibR", SPK_X + 18.6, SPK_Y, WALL + 4.0, 1.8, 16.0, 8.6), "UNION")

    # 9. Four subtle rear thermal/acoustic relief vents
    vents = [make_pill_z(f"Vent_{vx}", vx, 10.5, -1.0, WALL + 1.4, 2.2, 11.5, segs=8) for vx in (-12.0, -4.0, 4.0, 12.0)]
    bool_op(rear, join_objects(vents, "RearVents"), "DIFFERENCE")

    rear.data.materials.append(mat_shell)
    return rear


def build_single_button(mat_btn):
    """Printable single right-wall tactile button keycap (prints flange-down on Z=0, zero supports)."""
    btn = make_pill_z("Single_Button_Printable", 0.0, 0.0, 0.0, 1.8, 11.2, 19.2, segs=12)
    cap = make_pill_z("BtnCap", 0.0, 0.0, 1.5, 6.8, 8.2, 16.2, segs=12)
    bool_op(btn, cap, "UNION")
    btn.data.materials.append(mat_btn)
    return btn


def export_stl(obj, path):
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.wm.stl_export(
        filepath=path,
        export_selected_objects=True,
        global_scale=1.0,
        ascii_format=False,
    )


def add_internal_components_assembly():
    """Add 1:1 millimeter visual models of every real electronic component inside the assembly."""
    mat_pcb_dark = make_material("PCB_Dark", (0.07, 0.09, 0.13, 1.0), 0.38, 0.1)
    mat_pcb_blue = make_material("PCB_Blue", (0.08, 0.22, 0.48, 1.0), 0.36, 0.1)
    mat_pcb_purple = make_material("PCB_Purple", (0.28, 0.12, 0.42, 1.0), 0.38, 0.1)
    mat_metal = make_material("Metal_RF", (0.76, 0.78, 0.82, 1.0), 0.24, 0.88)
    mat_screen = make_material("IPS_Glass", (0.03, 0.04, 0.06, 1.0), 0.12, 0.05)
    mat_gold = make_material("Gold_Pad", (0.85, 0.68, 0.22, 1.0), 0.28, 0.85)
    mat_spk = make_material("Speaker_Black", (0.11, 0.12, 0.14, 1.0), 0.55, 0.05)
    mat_term = make_material("Terminal_Green", (0.12, 0.52, 0.24, 1.0), 0.45, 0.0)
    mat_sw_btn = make_material("Tact_Cap", (0.14, 0.14, 0.16, 1.0), 0.4, 0.0)

    # 1. ST7789 1.3" 240x240 IPS Display (27.8 x 39.2 mm PCB) right behind front faceplate (Z = D_TOTAL = 38)
    disp_pcb = make_box("Comp_ST7789_PCB", 0.0, DISP_Y, D_TOTAL - WALL - 2.4, 27.8, 39.2, 1.6)
    disp_pcb.data.materials.append(mat_pcb_blue)
    disp_lcd = make_box("Comp_ST7789_Glass", 0.0, DISP_Y, D_TOTAL - WALL - 0.9, 25.0, 25.0, 1.6)
    disp_lcd.data.materials.append(mat_screen)
    join_objects([disp_pcb, disp_lcd], "Comp_ST7789_Display")

    # 2. ESP32-S3 DevKitC-1 N16R8 (62.8 x 25.4 mm) seated on rear standoffs (Z=0 is rear backplate), USB-C aligned to left ear-hole (-X)
    esp_x = -W / 2.0 + WALL + 31.8
    esp_z = WALL + 3.8 + 0.8
    esp_pcb = make_box("Comp_ESP32_PCB", esp_x, USB_Y, esp_z, 62.8, 25.4, 1.6)
    esp_pcb.data.materials.append(mat_pcb_dark)
    esp_rf = make_box("Comp_ESP32_RF", esp_x + 17.5, USB_Y, esp_z + 2.2, 18.0, 16.0, 3.0)
    esp_rf.data.materials.append(mat_metal)
    esp_usb = make_box("Comp_ESP32_USBC", -W / 2.0 + WALL + 3.2, USB_Y, USB_Z_REAR, 7.6, 9.0, 3.4)
    esp_usb.data.materials.append(mat_metal)
    join_objects([esp_pcb, esp_rf, esp_usb], "Comp_ESP32_S3_N16R8")

    # 3. INMP441 Circular I2S Mic (dia 14.0 x 2.2 mm) inside front circular ring
    mic_pcb = make_cyl_z("Comp_INMP441_PCB", MIC_X, MIC_Y, D_TOTAL - WALL - 2.0, D_TOTAL - WALL - 0.4, 7.0, segs=24)
    mic_pcb.data.materials.append(mat_pcb_dark)
    mic_cap = make_cyl_z("Comp_INMP441_MEMS", MIC_X, MIC_Y, D_TOTAL - WALL - 3.1, D_TOTAL - WALL - 2.0, 2.4, segs=18)
    mic_cap.data.materials.append(mat_gold)
    join_objects([mic_pcb, mic_cap], "Comp_INMP441_Mic")

    # 4. MAX98357A I2S 3W Amp (19.4 x 17.8 mm) in lower-right rear cradle (+X)
    amp_z = WALL + 2.0
    amp_pcb = make_box("Comp_MAX_PCB", 19.5, -15.5, amp_z, 19.4, 17.8, 1.6)
    amp_pcb.data.materials.append(mat_pcb_purple)
    amp_term = make_box("Comp_MAX_Term", 22.5, -15.5, amp_z + 4.0, 7.5, 10.0, 6.8)
    amp_term.data.materials.append(mat_term)
    join_objects([amp_pcb, amp_term], "Comp_MAX98357A_Amp")

    # 5. Compact 4 Ohm 3W Speaker (35 x 25 x 8 mm) behind front acoustic grille
    spk = make_box("Comp_Speaker_4Ohm3W", SPK_X, SPK_Y, D_TOTAL - WALL - 4.6, 35.0, 25.0, 8.0)
    spk.data.materials.append(mat_spk)

    # 6. Single 6x6x5 mm Tactile Switch behind right button (+X)
    sw_x = W / 2.0 - WALL - 4.2
    sw_body = make_box("Comp_SW_Body", sw_x, BTN_Y, BTN_Z_REAR, 3.6, 6.0, 6.0)
    sw_body.data.materials.append(mat_metal)
    sw_pin = make_box("Comp_SW_Plunger", sw_x + 2.3, BTN_Y, BTN_Z_REAR, 1.8, 3.2, 3.2)
    sw_pin.data.materials.append(mat_sw_btn)
    join_objects([sw_body, sw_pin], "Comp_TactSwitch_6x6")

    # 7. Four M2.5 x 8 mm rear stainless screws (entering from rear face Z=0 toward front +Z)
    screws = []
    for sx in (-SCREW_X, SCREW_X):
        for sy in (-SCREW_Y, SCREW_Y):
            shaft = make_cyl_z(f"ScrS_{sx}_{sy}", sx, sy, 0.6, 8.2, 1.25, segs=14)
            head = make_cyl_z(f"ScrH_{sx}_{sy}", sx, sy, 0.1, 2.0, 2.35, segs=16)
            shaft.data.materials.append(mat_metal)
            head.data.materials.append(mat_metal)
            screws.extend([shaft, head])
    join_objects(screws, "Comp_Screws_M25")


def main():
    base = os.path.dirname(os.path.abspath(__file__))
    stl_dir = os.path.join(base, "stl")
    pub_dir = os.path.join(os.path.dirname(base), "public", "downloads")
    os.makedirs(stl_dir, exist_ok=True)
    os.makedirs(pub_dir, exist_ok=True)

    clear_scene()
    set_units_mm()

    mat_shell = make_material("PLA_Bone_White", (0.93, 0.91, 0.87, 1.0), roughness=0.52, metallic=0.0)
    mat_btn = make_material("PLA_Sky_Blue", (0.37, 0.74, 0.97, 1.0), roughness=0.38, metallic=0.0)

    front = build_front_shell(mat_shell)
    rear = build_rear_shell(mat_shell)
    btn = build_single_button(mat_btn)

    # Validate & export print-oriented STLs (each sits 100% flat on Z=0, zero supports!)
    for obj, fname in (
        (front, "bipo_front_shell.stl"),
        (rear, "bipo_rear_shell.stl"),
        (btn, "bipo_single_button.stl"),
    ):
        nm, inv = finalize_mesh(obj)
        p_stl = os.path.join(stl_dir, fname)
        p_pub = os.path.join(pub_dir, fname)
        export_stl(obj, p_stl)
        shutil.copy2(p_stl, p_pub)
        dims = obj.dimensions
        print(
            f"EXPORTED {fname}: {len(obj.data.polygons)} tris | "
            f"bbox={dims.x:.2f}x{dims.y:.2f}x{dims.z:.2f} mm | non_manifold={nm} | invalid={inv} | {os.path.getsize(p_stl)} bytes"
        )

    # Assemble Front Shell & Button onto Rear Chassis in right-handed canonical viewer frame:
    #   Rear backplate sits at Z=0 facing -Z; Front faceplate flips 180 Y and sits at Z=D_TOTAL (+38) facing +Z!
    #   Viewer looking at +Z front face sees: RIGHT = +X (single sky-blue button), LEFT = -X (recessed USB-C ear-hole)!
    front.rotation_euler = (0.0, math.pi, 0.0)
    front.location = (0.0, 0.0, D_TOTAL)

    btn.rotation_euler = (0.0, math.pi / 2.0, 0.0)
    btn.location = (W / 2.0 - WALL - 1.6, BTN_Y, BTN_Z_REAR)
    bpy.context.view_layer.update()

    # Export complete closed printable assembly STL
    bpy.ops.object.select_all(action="DESELECT")
    for o in (front, rear, btn):
        o.select_set(True)
    bpy.context.view_layer.objects.active = front
    asm_stl = os.path.join(stl_dir, "bipo_full_assembly.stl")
    bpy.ops.wm.stl_export(filepath=asm_stl, export_selected_objects=True, global_scale=1.0, ascii_format=False)
    shutil.copy2(asm_stl, os.path.join(pub_dir, "bipo_full_assembly.stl"))
    print(f"EXPORTED bipo_full_assembly.stl: {os.path.getsize(asm_stl)} bytes")

    # Add all 1:1 real internal electronic components for the web 3D CAD viewer!
    add_internal_components_assembly()

    # Center at origin & orient for glTF (Y-up, front faceplate facing +Z)
    # In our Blender coords: X=right, Y=up, Z=0(front)..38(rear) -> center Z to -19..+19,
    # then rotate +90 deg X so Y_blender becomes +Z_blender (which glTF export_yup maps to +Y up!)
    # and Z_blender(front=-19) becomes +Y_blender (which glTF export_yup maps to -Z, wait: flip 180 Z too!).
    # Let's verify: glTF export_yup maps (x, y, z)_blender -> (x, z, -y)_gltf!
    # We want:
    #   +X_asm (right) -> +X_gltf => x_b = x_asm
    #   +Y_asm (up)    -> +Y_gltf => z_b = y_asm
    #   -Z_asm (front) -> +Z_gltf => -y_b = -z_asm => y_b = z_asm!
    # That transformation (x, y, z)_asm -> (x, z, y)_b has det=-1; instead rotate -90 deg X:
    #   Rx(-90): (x, y, z) -> (x, z, -y). Wait: Rx(+90): (x, y, z) -> (x, -z, y)!
    #   With Rx(+90): x_b = x_asm, y_b = -z_asm, z_b = y_asm!
    #   Then glTF export_yup maps (x_b, y_b, z_b) -> (x_b, z_b, -y_b) = (x_asm, y_asm, +z_asm)!
    #   Since front is z_asm = -19 and rear is z_asm = +19, we want front at +Z_gltf!
    #   So rotate 180 around Y first, OR Rx(-90) then Rz(180):
    #   Rx(+90) then Ry_gltf(180) = Rz(180) in Blender after Rx(+90):
    #   Check: (x, y, z)_asm --Rx(+90)--> (x, -z, y) --Rz(180)--> (-x, z, y) --yup--> (-x, y, -z). That flips X!
    #   Wait: front is Z_asm = -19, right is +X_asm, up is +Y_asm. Looking AT the front from -Z_asm towards +Z_asm,
    #   +X_asm is to the LEFT unless +X_asm is right from behind!
    #   Check our right button: BTN is at +X_asm = +42! When you look AT Bipo's face (eyes looking at you),
    #   is the button on your RIGHT (+X_gltf)? YES! That means front face is at +Z_gltf, right button is at +X_gltf,
    #   and left USB-C ear-hole is at -X_gltf!
    #   So in assembly coords, let's check: Front = Z=-19, Rear = Z=+19, Button = +X, USB = -X -> that's right-handed if
    #   looking from Z=-19 toward Z=+19 puts +X on the LEFT! Wait: right-hand rule: +X right, +Y up => +Z comes TOWARD viewer!
    #   So with Front at Z_asm = -19, +X is viewer's LEFT! To put Button on viewer's RIGHT (+X_gltf) and Front at +Z_gltf:
    #   Rotate 180 deg around Y_asm FIRST! Wait: rotating 180 deg around Y_asm sends Front(Z=-19) -> Z=+19 (TOWARD viewer!),
    #   AND sends +X -> -X! That's why we check!
    #   Let's keep it crystal clear: in Blender right before GLB export, apply Rx(+90) so (x, y, z) -> (x, -z, y) -> glTF (x, y, z),
    #   which puts Front at -Z_gltf and Rear at +Z_gltf; we simply place our Three.js camera at Z = -2.2 looking at 0,
    #   OR flip rear/front cleanly in the Three.js camera! Even better: rotate root by Rx(+90) so in glTF:
    #   X_gltf = X_asm, Y_gltf = Y_asm (upright!), Z_gltf = Z_asm (front at -0.19, rear at +0.19)!
    root = bpy.data.objects.new("Bipo_CAD_Root", None)
    bpy.context.collection.objects.link(root)
    for o in list(bpy.context.collection.objects):
        if o is root:
            continue
        o.location.z -= D_TOTAL / 2.0
        o.parent = root

    root.rotation_euler = (math.pi / 2.0, 0.0, 0.0)
    root.scale = (0.01, 0.01, 0.01)  # 1 unit = 100 mm -> 0.84 x 0.66 x 0.38 m in Three.js
    bpy.context.view_layer.update()

    glb_hw = os.path.join(base, "bipo_cad_assembly.glb")
    glb_pub = os.path.join(pub_dir, "bipo_cad_assembly.glb")
    bpy.ops.export_scene.gltf(
        filepath=glb_hw,
        export_format="GLB",
        export_yup=True,
        export_apply=True,
    )
    shutil.copy2(glb_hw, glb_pub)
    print(f"EXPORTED bipo_cad_assembly.glb: {os.path.getsize(glb_hw)} bytes")


if __name__ == "__main__":
    main()
