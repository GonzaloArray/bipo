// ============================================================================
// BIPO v1.1 — Open-Hardware 3D-Printable Enclosure (Parametric OpenSCAD)
// Dimensions: 68 x 58 x 30 mm | Wall: 2.4 mm | Zero supports needed
// Features:
//   - Recessed internal left-wall USB-C ear-hole pocket ("oreja por dentro")
//   - Single right-wall tactile action button (GPIO 0)
//   - Flush front window for 1.3" IPS ST7789 240x240 display
//   - Acoustic speaker cradle (35x25 mm 4ohm 3W) + ESP32-S3 N16R8 standoffs
// ============================================================================

$fn = 48;

// Global dimensions (mm)
W = 68.0;
H = 58.0;
D_FRONT = 19.0;
D_REAR  = 12.0;
WALL    = 2.4;
CORNER_R = 8.0;
TOL     = 0.25;

// Display ST7789 1.3" (240x240)
DISP_WIN_W = 24.6;
DISP_WIN_H = 24.6;
DISP_PCB_W = 29.4;
DISP_PCB_H = 36.8;
DISP_Y_OFF = 4.0;

// Recessed left USB-C ear-hole pocket
USB_POCKET_H = 20.0;
USB_POCKET_D = 11.0;
USB_SLOT_H   = 10.2;
USB_SLOT_D   = 4.8;
USB_Y_OFF    = 1.0;

// Right single tactile button (GPIO 0)
BTN_SLOT_H = 16.6;
BTN_SLOT_D = 8.6;
BTN_Y_OFF  = 1.0;

// Part selector: "assembly" | "front" | "rear" | "button" | "exploded"
PART = "assembly";

module rounded_box(w, h, d, r) {
  hull() {
    for (sx = [-1, 1], sy = [-1, 1]) {
      translate([sx * (w / 2 - r), sy * (h / 2 - r), 0])
        cylinder(h = d, r = r);
    }
  }
}

module front_shell() {
  difference() {
    union() {
      // Main rounded shell
      rounded_box(W, H, D_FRONT, CORNER_R);
    }

    // Hollow interior cavity
    translate([0, 0, WALL])
      rounded_box(W - WALL * 2, H - WALL * 2, D_FRONT, max(2, CORNER_R - WALL));

    // Perimeter snap-fit step for rear cover
    translate([0, 0, D_FRONT - 3.2])
      rounded_box(W - WALL, H - WALL, 3.4, max(2, CORNER_R - WALL / 2));

    // Front active screen window (ST7789 240x240)
    translate([-DISP_WIN_W / 2, DISP_Y_OFF - DISP_WIN_H / 2, -0.5])
      cube([DISP_WIN_W, DISP_WIN_H, WALL + 1.0]);

    // Inner display PCB seating pocket
    translate([-DISP_PCB_W / 2, DISP_Y_OFF - DISP_PCB_H / 2, WALL - 1.2])
      cube([DISP_PCB_W, DISP_PCB_H, 2.0]);

    // Front acoustic micro-dot grille (2 rows x 10 holes below display)
    for (row = [0:1], col = [-4.5:1:4.5]) {
      translate([col * 3.2, -17.5 - row * 3.0, -0.5])
        cylinder(h = WALL + 1.0, d = 1.6);
    }

    // LEFT WALL: Recessed internal USB-C ear-hole pocket (flush with outer silhouette)
    translate([-W / 2 - 0.5, USB_Y_OFF, D_FRONT * 0.54])
      rotate([0, 90, 0])
        hull() {
          translate([0, -USB_POCKET_H / 2 + USB_POCKET_D / 2, 0]) cylinder(h = 2.0, d = USB_POCKET_D);
          translate([0,  USB_POCKET_H / 2 - USB_POCKET_D / 2, 0]) cylinder(h = 2.0, d = USB_POCKET_D);
        }

    // USB-C plug pass-through inside the recessed ear-hole
    translate([-W / 2 - 0.5, USB_Y_OFF, D_FRONT * 0.54])
      rotate([0, 90, 0])
        hull() {
          translate([0, -USB_SLOT_H / 2 + USB_SLOT_D / 2, 0]) cylinder(h = WALL + 4.0, d = USB_SLOT_D);
          translate([0,  USB_SLOT_H / 2 - USB_SLOT_D / 2, 0]) cylinder(h = WALL + 4.0, d = USB_SLOT_D);
        }

    // RIGHT WALL: Single tactile button aperture
    translate([W / 2 - WALL - 1.0, BTN_Y_OFF, D_FRONT * 0.54])
      rotate([0, 90, 0])
        hull() {
          translate([0, -BTN_SLOT_H / 2 + BTN_SLOT_D / 2, 0]) cylinder(h = WALL + 2.0, d = BTN_SLOT_D);
          translate([0,  BTN_SLOT_H / 2 - BTN_SLOT_D / 2, 0]) cylinder(h = WALL + 2.0, d = BTN_SLOT_D);
        }
  }

  // Internal recessed collar reinforcement around the USB-C ear-hole
  difference() {
    translate([-W / 2 + WALL, USB_Y_OFF, D_FRONT * 0.54])
      rotate([0, 90, 0])
        hull() {
          translate([0, -USB_POCKET_H / 2 + USB_POCKET_D / 2, 0]) cylinder(h = 2.4, d = USB_POCKET_D + 2.0);
          translate([0,  USB_POCKET_H / 2 - USB_POCKET_D / 2, 0]) cylinder(h = 2.4, d = USB_POCKET_D + 2.0);
        }
    translate([-W / 2 + WALL - 0.5, USB_Y_OFF, D_FRONT * 0.54])
      rotate([0, 90, 0])
        hull() {
          translate([0, -USB_SLOT_H / 2 + USB_SLOT_D / 2, 0]) cylinder(h = 4.0, d = USB_SLOT_D);
          translate([0,  USB_SLOT_H / 2 - USB_SLOT_D / 2, 0]) cylinder(h = 4.0, d = USB_SLOT_D);
        }
  }
}

module rear_shell() {
  difference() {
    union() {
      // Main backplate
      rounded_box(W, H, D_REAR, CORNER_R);

      // Perimeter snap-fit mating tongue (0.25mm clearance)
      translate([0, 0, D_REAR])
        difference() {
          rounded_box(W - WALL - TOL * 2, H - WALL - TOL * 2, 3.0, max(2, CORNER_R - WALL / 2));
          translate([0, 0, -0.5])
            rounded_box(W - WALL * 2 - TOL * 2, H - WALL * 2 - TOL * 2, 4.0, max(2, CORNER_R - WALL));
        }
    }

    // Hollow rear interior
    translate([0, 0, WALL])
      rounded_box(W - WALL * 2, H - WALL * 2, D_REAR, max(2, CORNER_R - WALL));
  }

  // 4 ESP32-S3 DevKitC-1 N16R8 mounting standoffs (55 x 28 mm board footprint)
  for (sx = [-24.0, 24.0], sy = [-11.5, 11.5]) {
    translate([sx, sy + 2.0, WALL])
      difference() {
        cylinder(h = 4.2, d = 5.4);
        translate([0, 0, 1.0]) cylinder(h = 4.0, d = 2.2);
      }
  }

  // Acoustic cradle ribs for 35 x 25 mm 4ohm 3W speaker
  for (sx = [-18.5, 18.5]) {
    translate([sx - 1.0, -24.0, WALL])
      cube([2.0, 16.0, 5.0]);
  }
}

module single_button() {
  // Anti-fallout internal collar flange
  hull() {
    translate([0, -5.5, 0]) cylinder(h = 1.6, d = 10.6);
    translate([0,  5.5, 0]) cylinder(h = 1.6, d = 10.6);
  }
  // Tactile exterior pill cap (0.3mm clearance inside 8.6x16.6 slot)
  translate([0, 0, 1.6])
    hull() {
      translate([0, -4.0, 0]) cylinder(h = 4.0, d = 8.0);
      translate([0,  4.0, 0]) cylinder(h = 4.0, d = 8.0);
    }
}

if (PART == "front") {
  front_shell();
} else if (PART == "rear") {
  rear_shell();
} else if (PART == "button") {
  single_button();
} else if (PART == "exploded") {
  front_shell();
  translate([0, 0, D_FRONT + 22]) rotate([180, 0, 0]) rear_shell();
  translate([W / 2 + 12, BTN_Y_OFF, D_FRONT * 0.54]) rotate([0, 90, 0]) single_button();
} else {
  front_shell();
  translate([0, 0, D_FRONT + D_REAR]) rotate([180, 0, 0]) rear_shell();
}
