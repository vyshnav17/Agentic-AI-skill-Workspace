// Master 1950-frame (65.00s @ 30fps) timeline locked 1:1 to the aligned uploaded ElevenLabs VO + 64s BGM drop.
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

// 17 shots locked to uploaded VO sentence frames (0..1885) + Follow CTA (1885..1950):
// 7 hard cuts: 385, 620, 710, 925, 1091, 1574, 1648
// 7 directional blur whips: 145, 301, 476, 806, 1185, 1279, 1612
// 3 cross-dissolves: 1015, 1430, 1713
export const SHOTS: Shot[] = [
  { id: "s00_hook_saw",        a: 0,    b: 145,  light: "day",    dof: 13 }, // B1 s01_hook (0-143)
  { id: "s01_wide_plots",      a: 145,  b: 301,  light: "day",    dof: 0  }, // B2 s02_rival (150-299)
  { id: "s02_fence_smirk",     a: 301,  b: 385,  light: "day",    dof: 11 }, // B2 s03_laugh pt1
  { id: "s03_contractor_laugh",a: 385,  b: 476,  light: "day",    dof: 14 }, // Hard cut #1: "Eda anna, meen valarthanaano?"
  { id: "s04_ashari_build",    a: 476,  b: 620,  light: "day",    dof: 10 }, // B2 s04_ashari (479-618)
  { id: "s05_concrete_win",    a: 620,  b: 710,  light: "day",    dof: 0  }, // Hard cut #2: s05_win exterior
  { id: "s06_frost_window",    a: 710,  b: 806,  light: "day",    dof: 9  }, // Hard cut #3: Frosty window CU
  { id: "s07_crowd_clap",      a: 806,  b: 925,  light: "day",    dof: 0  }, // B2 s06_clap: Crowd clapping
  { id: "s08_ashari_mocked",   a: 925,  b: 1015, light: "day",    dof: 12 }, // Hard cut #4: "Paavam Ashariyude veedu"
  { id: "s09_april_heat",      a: 1015, b: 1091, light: "golden", dof: 14 }, // B3 s07_april (1018-1089)
  { id: "s10_car_analogy",     a: 1091, b: 1185, light: "golden", dof: 12 }, // Hard cut #5: s08_car pt1
  { id: "s11_xray_concrete",   a: 1185, b: 1279, light: "golden", dof: 0  }, // B3 s08_car pt2: Concrete slab oven
  { id: "s12_xray_nalukettu",  a: 1279, b: 1430, light: "golden", dof: 0  }, // B3 s09_chimney pt1: Nalukettu airflow
  { id: "s13_wide_comparison", a: 1430, b: 1574, light: "golden", dof: 0  }, // B3 s09_chimney pt2: Wide sweep
  { id: "s14_power_cut",       a: 1574, b: 1648, light: "storm",  dof: 13 }, // Hard cut #6: s10_powercut + BGM drop!
  { id: "s15_pressure_cooker", a: 1648, b: 1713, light: "storm",  dof: 10 }, // Hard cut #7: Purple rage boiling room
  { id: "s16_chaya_payoff",    a: 1713, b: 1950, light: "breeze", dof: 11 }, // B4 s11_payoff + Follow CTA (1885..1950)
];

export const XFADE: Array<{ a: number; b: number; from: number; to: number }> = [
  { a: 1008, b: 1022, from: 8,  to: 9  },
  { a: 1422, b: 1438, from: 12, to: 13 },
  { a: 1705, b: 1721, from: 15, to: 16 },
];

export type WhipWindow = { a: number; b: number; dx: number; dy: number; peakPx: number };
export const WHIPS: WhipWindow[] = [
  { a: 142,  b: 148,  dx: 0.25, dy: 0.96, peakPx: 52 },
  { a: 298,  b: 304,  dx: 1.0,  dy: 0.0,  peakPx: 48 },
  { a: 473,  b: 479,  dx: -1.0, dy: 0.0,  peakPx: 50 },
  { a: 803,  b: 809,  dx: 0.9,  dy: -0.2, peakPx: 46 },
  { a: 1182, b: 1188, dx: 1.0,  dy: 0.0,  peakPx: 52 },
  { a: 1276, b: 1282, dx: -1.0, dy: 0.0,  peakPx: 54 },
  { a: 1609, b: 1615, dx: 0.7,  dy: 0.7,  peakPx: 44 },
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
    { at: 1574, dur: 7, amp: 0.16, roll: 0.038 },
    { at: 1648, dur: 6, amp: 0.14, roll: 0.032 },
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
    case 0:
      base = {
        pos: [lerp(-7.1, -6.5, push), lerp(1.65, 2.05, push), lerp(2.5, 1.75, push)],
        look: [-6.5, 3.85, -0.5],
        fov: lerp(48, 42, push),
        roll: 0.073,
      };
      break;
    case 1:
      base = {
        pos: [lerp(-3.5, 3.5, t), lerp(8.5, 6.2, t), lerp(19.5, 15.8, t)],
        look: [lerp(-0.8, 1.8, t), 2.1, -0.2],
        fov: 46,
        roll: 0,
      };
      break;
    case 2:
      base = {
        pos: [lerp(-0.9, 0.4, push), lerp(1.85, 1.75, push), lerp(7.8, 6.6, push)],
        look: [3.8, 1.45, 4.8],
        fov: 42,
        roll: -0.02,
      };
      break;
    case 3:
      base = {
        pos: [lerp(3.6, 3.7, push), lerp(1.62, 1.58, push), lerp(7.4, 6.6, push)],
        look: [3.8, 1.52, 4.8],
        fov: lerp(38, 34, push),
        roll: 0.077,
      };
      break;
    case 4:
      base = {
        pos: [lerp(-9.5, -6.2, t), lerp(1.5, 1.7, t), lerp(6.6, 5.6, push)],
        look: [-6.8, 1.45, 1.8],
        fov: 42,
        roll: 0,
      };
      break;
    case 5:
      base = {
        pos: [lerp(9.8, 7.6, push), lerp(3.1, 2.5, push), lerp(13.2, 10.2, push)],
        look: [6.4, 2.05, 1.2],
        fov: 45,
        roll: 0,
      };
      break;
    case 6:
      base = {
        pos: [lerp(6.4, 6.5, push), 1.65, lerp(5.4, 4.4, push)],
        look: [6.4, 1.48, 0.4],
        fov: lerp(38, 34, push),
        roll: 0,
      };
      break;
    case 7:
      base = {
        pos: [lerp(1.6, 3.2, t), lerp(2.05, 1.85, t), lerp(10.8, 9.2, push)],
        look: [3.0, 1.4, 3.8],
        fov: 44,
        roll: 0,
      };
      break;
    case 8:
      base = {
        pos: [lerp(-4.6, -5.2, push), 1.68, lerp(5.4, 4.3, push)],
        look: [-6.4, 1.52, 1.8],
        fov: 39,
        roll: -0.055,
      };
      break;
    case 9:
      base = {
        pos: [lerp(-24.05, -23.95, push), lerp(1.65, 1.72, push), lerp(5.2, 4.3, push)],
        look: [-24.0, 1.62, 0.0],
        fov: 43,
        roll: 0.03,
      };
      break;
    case 10:
      base = {
        pos: [lerp(-31.8, -33.2, t), lerp(2.25, 1.9, t), lerp(5.8, 4.5, push)],
        look: [-36.0, 1.05, 0.0],
        fov: 42,
        roll: -0.068,
      };
      break;
    case 11:
      base = {
        pos: [lerp(5.8, 6.8, t), lerp(2.6, 2.25, t), lerp(11.4, 9.2, push)],
        look: [6.5, 2.0, 0.0],
        fov: 44,
        roll: 0,
      };
      break;
    case 12:
      base = {
        pos: [lerp(-5.6, -6.9, t), lerp(2.5, 2.35, t), lerp(11.2, 8.8, push)],
        look: [-6.5, 2.05, 0.0],
        fov: 43,
        roll: 0,
      };
      break;
    case 13:
      base = {
        pos: [lerp(-2.5, 2.5, t), lerp(6.2, 5.4, t), lerp(19.5, 17.0, push)],
        look: [0.0, 2.0, 0.0],
        fov: 46,
        roll: 0,
      };
      break;
    case 14:
      if (f < 1612) {
        const st = (f - 1574) / (1612 - 1574);
        base = {
          pos: [lerp(15.4, 14.9, st), lerp(3.4, 4.2, st), lerp(15.4, 13.8, st)],
          look: [14.5, 4.4, 11.5],
          fov: 42,
          roll: 0.075,
        };
      } else {
        const st = (f - 1612) / (1648 - 1612);
        base = {
          pos: [lerp(1.4, 2.0, st), lerp(2.55, 2.35, st), lerp(4.5, 3.3, st)],
          look: [3.1, 2.35, 0.2],
          fov: 38,
          roll: -0.07,
        };
      }
      break;
    case 15:
      base = {
        pos: [lerp(6.4, 6.45, push), lerp(1.7, 1.64, push), lerp(4.4, 3.35, push)],
        look: [6.4, 1.54, 0.4],
        fov: lerp(38, 34, push),
        roll: 0.078,
      };
      break;
    case 16:
    default:
      base = {
        pos: [lerp(-6.1, -5.75, push), lerp(1.52, 1.85, push), lerp(2.55, 2.95, push)],
        look: [-6.45, 1.25, 0.8],
        fov: lerp(40, 44, push),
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
