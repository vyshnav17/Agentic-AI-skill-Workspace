// Timeline, camera rig, DOF, and crossfades for Muzhappilangad Drive-In Beach (77.79s = 2334 frames @ 30fps).
import * as THREE from "three";

export const FPS = 30;
export const TOTAL = 2334;
export const FLASH_AT = 128; // 4.27s: white flash from dry-sand sink to 100km/h wet-sand cruise

export type LightKey = "day" | "golden";
export type Shot = { id: string; a: number; b: number; light: LightKey; dof: number };

export const SHOTS: Shot[] = [
  { id: "s0_sink",     a: 0,    b: 128,  light: "day",    dof: 12 }, // 0.00-4.27s: Car stuck in dry sand
  { id: "s1_whip",     a: 128,  b: 261,  light: "day",    dof: 8  }, // 4.27-8.71s: 100 km/h on wet 4km beach
  { id: "s2_wide",     a: 261,  b: 434,  light: "day",    dof: 4  }, // 8.71-14.46s: Muzhappilangad arch & palms
  { id: "s3_chettan",  a: 434,  b: 759,  light: "day",    dof: 13 }, // 14.46-25.30s: Local Chettan panic + JCB
  { id: "s4_wheel",    a: 759,  b: 1150, light: "day",    dof: 10 }, // 25.30-38.32s: Tire gliding beside waves
  { id: "s5_physics",  a: 1150, b: 2058, light: "day",    dof: 6  }, // 38.32-68.59s: Sand cutaway + capillary + rock barrier
  { id: "s6_sunset",   a: 2058, b: 2334, light: "golden", dof: 4  }, // 68.59-77.79s: Golden sunset aerial pullback
];

export const XFADE: Array<{ a: number; b: number; from: number; to: number }> = [
  { a: 430, b: 436, from: 2, to: 3 },
  { a: 1146, b: 1152, from: 4, to: 5 },
  { a: 2052, b: 2060, from: 5, to: 6 },
];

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

const ease = (t: number) => {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export type CamState = { pos: [number, number, number]; look: [number, number, number]; fov: number; roll: number };

export function cameraAt(id: number, f: number): CamState {
  const s = SHOTS[id] ?? SHOTS[0];
  const t = ease((f - s.a) / Math.max(1, s.b - s.a));
  const drift = Math.sin(f * 0.04) * 0.12;

  switch (id) {
    case 0: // Dry sand sink: slow push-in toward stuck car & driver
      return {
        pos: [lerp(-7.5, -5.8, t), lerp(2.1, 1.7, t) + drift * 0.3, lerp(11.0, 8.2, t)],
        look: [-6.5, 1.1, 2.0],
        fov: 42,
        roll: 0,
      };
    case 1: { // 100 km/h wet-sand cruise: dynamic tracking along shoreline
      const carZ = lerp(-28, 12, t);
      return {
        pos: [lerp(4.2, 3.4, t), lerp(1.6, 1.35, t), carZ + 6.5],
        look: [0.5, 1.1, carZ - 2.0],
        fov: 48,
        roll: -0.02,
      };
    }
    case 2: // Wide Muzhappilangad arch + palm coastline
      return {
        pos: [lerp(14.0, 9.0, t), lerp(6.5, 4.2, t), lerp(22.0, 14.0, t)],
        look: [0.0, 2.0, -4.0],
        fov: 46,
        roll: 0,
      };
    case 3: // Local Chettan panic close-up
      return {
        pos: [lerp(-3.2, -2.5, t), lerp(2.05, 1.95, t), lerp(8.4, 6.8, t)],
        look: [-3.4, 1.85, 3.2],
        fov: 38,
        roll: Math.sin(f * 0.35) * (f > 560 && f < 740 ? 0.015 : 0),
      };
    case 4: { // Low wheel tracking shot beside waves
      const carZ = lerp(-18, 26, t);
      return {
        pos: [3.2, 0.95 + drift * 0.2, carZ + 3.8],
        look: [0.2, 0.75, carZ],
        fov: 44,
        roll: 0.015,
      };
    }
    case 5: { // Underground physics cutaway -> pulls up to rock barrier at f1850
      if (f < 1850) {
        const subT = ease((f - 1150) / (1850 - 1150));
        return {
          pos: [lerp(-0.4, 0.4, subT), -3.2 + drift * 0.15, lerp(8.2, 7.0, subT)],
          look: [0, -3.2, 0],
          fov: 40,
          roll: 0,
        };
      }
      const upT = ease((f - 1850) / (2058 - 1850));
      return {
        pos: [lerp(2.0, 12.0, upT), lerp(2.5, 7.5, upT), lerp(10.0, 18.0, upT)],
        look: [10.0, 0.5, -6.0],
        fov: 46,
        roll: 0,
      };
    }
    case 6: // Golden sunset aerial pullback along 4km natural highway
    default: {
      const carZ = lerp(-5, -38, t);
      return {
        pos: [lerp(3.5, 11.0, t), lerp(2.2, 9.5, t), carZ + lerp(9.0, 22.0, t)],
        look: [0.5, 1.4, carZ - 10.0],
        fov: 46,
        roll: 0,
      };
    }
  }
}

export function carPositionAt(f: number): { x: number; y: number; z: number; tilt: number; speed: number } {
  if (f < 128) {
    // Stuck in dry sand (x = -6.5)
    const wobble = Math.sin(f * 0.6) * 0.02;
    return { x: -6.5, y: -0.25, z: 2.0, tilt: 0.14 + wobble, speed: 0.5 };
  }
  if (f < 261) {
    const t = (f - 128) / (261 - 128);
    return { x: 0.5, y: 0.0, z: lerp(-28, 12, t), tilt: 0, speed: 1.8 };
  }
  if (f < 759) {
    const t = (f - 261) / (759 - 261);
    return { x: 0.5, y: 0.0, z: lerp(-18, 6, t), tilt: 0, speed: 0.6 };
  }
  if (f < 1150) {
    const t = (f - 759) / (1150 - 759);
    return { x: 0.5, y: 0.0, z: lerp(-18, 26, t), tilt: 0, speed: 2.2 };
  }
  if (f >= 2058) {
    const t = (f - 2058) / (TOTAL - 2058);
    return { x: 0.5, y: 0.0, z: lerp(-5, -38, t), tilt: 0, speed: 1.4 };
  }
  return { x: 0.5, y: 0.0, z: 0, tilt: 0, speed: 0 };
}

export const tmpVec = new THREE.Vector3();
