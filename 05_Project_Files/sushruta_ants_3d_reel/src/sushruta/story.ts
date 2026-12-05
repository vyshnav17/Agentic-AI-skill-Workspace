// Master 1950-frame (65.00s @ 30fps) timeline locked 1:1 to vo_timeline.json + Mixkit 595 BGM arc.
import * as THREE from "three";
import type { LightKey } from "./lights";

export const FPS = 30;
export const TOTAL = 1950;

export type Shot = {
  id: string;
  a: number;
  b: number;
  light: LightKey;
  dof: number;
};

// 16 shots locked to uploaded VO sentence frames (0..1879) + Follow CTA (1879..1950):
// 7 hard cuts: 128, 511, 633, 750, 1512, 1635, 1751
// 6 directional blur whips: 173, 355, 692, 817, 1224, 1512
// 2 cross-dissolves: 1039, 1675
export const SHOTS: Shot[] = [
  { id: "s00_hook_bite",    a: 0,    b: 128,  light: "day",    dof: 13 }, // B1: Brass tongs lower giant black ant onto coral seam
  { id: "s01_hook_snap",    a: 128,  b: 173,  light: "day",    dof: 12 }, // Hard cut #1: Body SNAPS off, head stays locked!
  { id: "s02_court_laugh",  a: 173,  b: 355,  light: "day",    dof: 0  }, // B2: Wide courtyard glide over laughing court physicians
  { id: "s03_no_tools",     a: 355,  b: 511,  light: "day",    dof: 11 }, // B2: Ancient hemp thread, bronze needle, 600 BCE slate
  { id: "s04_rival_taunt",  a: 511,  b: 633,  light: "day",    dof: 13 }, // Hard cut #2: Rival points & scoffs in front of King
  { id: "s05_taunt_cu",     a: 633,  b: 692,  light: "day",    dof: 14 }, // Hard cut #3: Dutch CU on mocking Rival face
  { id: "s06_rival_win",    a: 692,  b: 750,  light: "day",    dof: 10 }, // B2: Rival sews coral tube fast with thick thread
  { id: "s07_crowd_clap",   a: 750,  b: 817,  light: "day",    dof: 0  }, // Hard cut #4: King & court applaud Rival
  { id: "s08_sushruta_row", a: 817,  b: 960,  light: "day",    dof: 11 }, // B2: Sushruta calmly lifts ants from painted clay jar
  { id: "s09_ant_row_cu",   a: 960,  b: 1039, light: "day",    dof: 13 }, // B2: Macro track along 4 locked ant heads in a row
  { id: "s10_wet_leaf",     a: 1039, b: 1224, light: "day",    dof: 12 }, // B3: Wet banana leaf analogy — thread saws & rips!
  { id: "s11_xray_latch",   a: 1224, b: 1355, light: "xray",   dof: 10 }, // B3: Deep indigo 3D X-Ray macro of mandible catch lock!
  { id: "s12_xray_atp",     a: 1355, b: 1512, light: "xray",   dof: 12 }, // B3: Orbit X-Ray head as ATP orbs drain -> still locked!
  { id: "s13_pressure_rip", a: 1512, b: 1675, light: "storm",  dof: 12 }, // Hard cut #5 (1512) + #6 (1635): Thread rips -> purple rage!
  { id: "s14_patient_ok",   a: 1675, b: 1751, light: "breeze", dof: 10 }, // B4: Golden morning courtyard, patient healthy + Sushruta
  { id: "s15_stapler_end",  a: 1751, b: 1950, light: "breeze", dof: 11 }, // Hard cut #7: Ant head & Modern Surgical Stapler + Follow CTA
];

export const XFADE: Array<{ a: number; b: number; from: number; to: number }> = [
  { a: 1031, b: 1047, from: 9,  to: 10 },
  { a: 1667, b: 1683, from: 13, to: 14 },
];

export type WhipWindow = { a: number; b: number; dx: number; dy: number; peakPx: number };
export const WHIPS: WhipWindow[] = [
  { a: 170,  b: 176,  dx: 0.9,  dy: 0.35, peakPx: 52 },
  { a: 352,  b: 358,  dx: 1.0,  dy: 0.0,  peakPx: 48 },
  { a: 689,  b: 695,  dx: -1.0, dy: 0.0,  peakPx: 48 },
  { a: 814,  b: 820,  dx: -0.9, dy: 0.25, peakPx: 50 },
  { a: 1221, b: 1227, dx: 1.0,  dy: 0.0,  peakPx: 54 },
  { a: 1509, b: 1515, dx: -0.8, dy: 0.6,  peakPx: 50 },
];

export function whipAt(f: number): { dx: number; dy: number; px: number } {
  for (const w of WHIPS) {
    if (f >= w.a && f <= w.b) {
      const t = (f - w.a) / Math.max(1, w.b - w.a);
      const bell = Math.sin(t * Math.PI);
      return { dx: w.dx, dy: w.dy, px: w.peakPx * bell * bell };
    }
  }
  return { dx: 1, dy: 0, px: 0 };
}

export function layersAt(f: number): Array<{ id: number; alpha: number }> {
  for (const x of XFADE) {
    if (f >= x.a && f < x.b) {
      const t = (f - x.a) / (x.b - x.a);
      return [{ id: x.from, alpha: 1 - t }, { id: x.to, alpha: t }];
    }
  }
  const idx = SHOTS.findIndex((s) => f >= s.a && f < s.b);
  return [{ id: idx >= 0 ? idx : SHOTS.length - 1, alpha: 1 }];
}

export function dofAt(f: number): number {
  const s = SHOTS.find((sh) => f >= sh.a && f < sh.b) ?? SHOTS[SHOTS.length - 1];
  return s.dof;
}

const smootherstep = (t: number) => {
  const c = Math.max(0, Math.min(1, t));
  return c * c * c * (c * (c * 6 - 15) + 10);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function impactShake(f: number): { dx: number; dy: number; droll: number } {
  const kicks = [
    { at: 132,  dur: 6, amp: 0.11, roll: 0.025 }, // Ant body snap
    { at: 1310, dur: 6, amp: 0.10, roll: 0.022 }, // Mechanical latch click
    { at: 1625, dur: 7, amp: 0.17, roll: 0.042 }, // Thread rip disaster!
    { at: 1858, dur: 5, amp: 0.08, roll: 0.018 }, // Surgical stapler snap
  ];
  let dx = 0, dy = 0, droll = 0;
  for (const k of kicks) {
    const dt = f - k.at;
    if (dt >= 0 && dt < k.dur) {
      const decay = 1 - dt / k.dur;
      const sign = dt % 2 === 0 ? 1 : -1;
      dx += sign * k.amp * decay;
      dy += -sign * k.amp * 0.65 * decay;
      droll += sign * k.roll * decay;
    }
  }
  return { dx, dy, droll };
}

export type CamState = { pos: [number, number, number]; look: [number, number, number]; fov: number; roll: number };

export function cameraAt(id: number, f: number): CamState {
  const s = SHOTS[id] ?? SHOTS[0];
  const rawT = (f - s.a) / Math.max(1, s.b - s.a);
  const t = smootherstep(rawT);
  const push = rawT;
  const shake = impactShake(f);

  let base: CamState;
  switch (id) {
    case 0: // Hook Bite: macro push-in on Table A coral seam & ant jaws
      base = {
        pos: [lerp(-3.55, -3.95, push), lerp(2.15, 1.88, push), lerp(4.05, 3.35, push)],
        look: [-4.2, 1.24, 1.5],
        fov: lerp(44, 38, push),
        roll: 0.045,
      };
      break;
    case 1: // Hook Snap: tight close-up as thorax snaps off
      base = {
        pos: [lerp(-4.05, -4.18, push), lerp(1.75, 1.66, push), lerp(3.15, 2.75, push)],
        look: [-4.2, 1.26, 1.5],
        fov: lerp(38, 34, push),
        roll: -0.055,
      };
      break;
    case 2: // Wide Royal Courtyard laugh
      base = {
        pos: [lerp(-2.8, 2.8, t), lerp(7.2, 5.2, t), lerp(15.5, 11.8, t)],
        look: [0.0, 1.8, -1.8],
        fov: 46,
        roll: 0,
      };
      break;
    case 3: // Workbench B tools + 600 BCE slate
      base = {
        pos: [lerp(2.9, 3.6, t), lerp(2.35, 1.98, t), lerp(5.3, 4.35, push)],
        look: [4.2, 1.24, 1.5],
        fov: 44,
        roll: 0.02,
      };
      break;
    case 4: // Rival Taunt 2-shot in front of King
      base = {
        pos: [lerp(1.3, 1.6, push), lerp(2.1, 1.95, push), lerp(6.8, 5.6, push)],
        look: [1.9, 1.32, 0.2],
        fov: 41,
        roll: -0.03,
      };
      break;
    case 5: // Rival Taunt Extreme CU (Dutch roll — framed above Y=67% caption!)
      base = {
        pos: [lerp(2.45, 2.55, push), lerp(1.68, 1.62, push), lerp(4.15, 3.55, push)],
        look: [2.7, 1.18, 0.2],
        fov: lerp(38, 34, push),
        roll: 0.072,
      };
      break;
    case 6: // Rival Fast Sew on Workbench B
      base = {
        pos: [lerp(4.9, 4.35, t), lerp(2.15, 1.85, t), lerp(4.8, 3.85, push)],
        look: [4.2, 1.24, 1.5],
        fov: 42,
        roll: -0.025,
      };
      break;
    case 7: // King & Court Clapping
      base = {
        pos: [lerp(-1.2, 1.2, t), lerp(2.5, 2.15, t), lerp(6.5, 5.1, push)],
        look: [0.0, 1.65, -4.4],
        fov: 44,
        roll: 0,
      };
      break;
    case 8: // Sushruta calmly lifting ants from clay jar
      base = {
        pos: [lerp(-5.8, -4.7, t), lerp(2.1, 1.8, t), lerp(5.4, 4.1, push)],
        look: [-4.2, 1.32, 1.4],
        fov: 42,
        roll: 0,
      };
      break;
    case 9: // Macro track along 4 locked ant heads in a row
      base = {
        pos: [lerp(-4.85, -3.65, t), lerp(1.62, 1.55, t), lerp(3.05, 2.75, push)],
        look: [lerp(-4.65, -3.75, t), 1.24, 1.5],
        fov: 35,
        roll: 0.025,
      };
      break;
    case 10: // Zone 2 (x = -26): Wet Banana Leaf vs Thread Rip Analogy
      base = {
        pos: [lerp(-25.3, -26.2, t), lerp(2.15, 1.85, t), lerp(4.8, 3.65, push)],
        look: [-26.0, 1.6, 0.0],
        fov: 41,
        roll: -0.04,
      };
      break;
    case 11: // Zone 3 (x = +28): Deep Indigo X-Ray Ant Head Latch
      base = {
        pos: [lerp(28.0, 28.4, t), lerp(2.05, 1.82, t), lerp(5.4, 3.9, push)],
        look: [28.0, 1.72, 0.0],
        fov: 40,
        roll: 0.03,
      };
      break;
    case 12: // Zone 3 (x = +28): Orbit X-Ray Head as ATP drains
      base = {
        pos: [lerp(29.8, 26.4, t), lerp(2.35, 1.95, t), lerp(4.6, 4.3, push)],
        look: [28.0, 1.72, 0.0],
        fov: 42,
        roll: 0,
      };
      break;
    case 13: // Beat 4: Pressure Rip Disaster (1512..1635 tube swells & rips; 1635..1675 Rival Purple Rage above caption!)
      if (f < 1635) {
        const st = (f - 1512) / (1635 - 1512);
        base = {
          pos: [lerp(4.45, 4.22, st), lerp(1.88, 1.68, st), lerp(3.85, 3.15, st)],
          look: [4.2, 1.24, 1.5],
          fov: lerp(42, 37, st),
          roll: -0.068,
        };
      } else {
        const st = (f - 1635) / (1675 - 1635);
        base = {
          pos: [lerp(2.65, 2.7, st), lerp(1.66, 1.60, st), lerp(3.75, 3.05, st)],
          look: [2.7, 1.15, 0.2],
          fov: lerp(38, 34, st),
          roll: 0.072,
        };
      }
      break;
    case 14: // Golden Morning Courtyard: Patient healthy & Sushruta serene
      base = {
        pos: [lerp(-2.2, -1.3, t), lerp(1.9, 1.75, t), lerp(6.2, 4.8, push)],
        look: [-1.8, 1.22, 0.2],
        fov: 42,
        roll: 0,
      };
      break;
    case 15: // Zone 4 (x = 0, z = 18): Ant Head -> Modern Surgical Stapler Pedestal + Follow CTA
    default:
      base = {
        pos: [lerp(-0.5, 0.15, t), lerp(2.25, 2.05, t), lerp(23.5, 22.6, push)],
        look: [0.0, 1.08, 18.0],
        fov: lerp(44, 46, push),
        roll: 0,
      };
      break;
  }

  return {
    pos: [base.pos[0] + shake.dx, base.pos[1] + shake.dy, base.pos[2]],
    look: base.look,
    fov: base.fov,
    roll: base.roll + shake.droll,
  };
}

export const tmpVec = new THREE.Vector3();
