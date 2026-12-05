// Master 6,660-frame (111.00s @ 60fps) Single-One-Shot Camera Spline & Beat Timeline.
// Locked 1:1 to vo_timeline.json (45 speech islands + 60fps mouth-open envelope + speaker windows).
import * as THREE from "three";
import voTimeline from "../../audio/vo_timeline.json";
import type { LightKey } from "./lights";

export const FPS = 60;
export const TOTAL = voTimeline.total_frames; // 6660 frames (111.00s)

export const tmpVec = new THREE.Vector3();

const smootherstep = (t: number) => {
  const c = Math.max(0, Math.min(1, t));
  return c * c * c * (c * (c * 6 - 15) + 10);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** 60fps mouth-open value (0..1) for a named speaker from the actual uploaded voice envelope. */
export function mouthForSpeaker(speaker: "unni" | "shaji" | "crowd", f: number): number {
  const wins = (voTimeline.speaker_windows as Record<string, number[][]>)[speaker] ?? [];
  for (const [a, b] of wins) {
    if (f >= a && f <= b) {
      const env = (voTimeline.mouth_envelope as number[])[Math.min(f, voTimeline.mouth_envelope.length - 1)] ?? 0.5;
      // Add natural syllable flutter at 60fps
      const osc = 0.72 + 0.28 * Math.sin(f * 0.42);
      return Math.max(0.16, Math.min(1.0, env * osc));
    }
  }
  return 0;
}

export type WhipWindow = { a: number; b: number; dx: number; dy: number; peakPx: number };

// Directional motion-blur whips synced to foreground occlusion passes & rapid look-backs (12-20f @ 60fps)
export const WHIPS: WhipWindow[] = [
  { a: 868,  b: 886,  dx: 1.0,  dy: 0.0,  peakPx: 54 }, // 14.6s: Wipe #1 past wooden stall post
  { a: 1908, b: 1924, dx: -1.0, dy: 0.0,  peakPx: 52 }, // 31.9s: Wipe #2 past hanging bananas
  { a: 2188, b: 2206, dx: 0.85, dy: -0.5, peakPx: 44 }, // 36.6s: Crane up to wide street
  { a: 2978, b: 2996, dx: 1.0,  dy: 0.0,  peakPx: 52 }, // 49.7s: Wipe #3 past steel rack frame
  { a: 4248, b: 4266, dx: 0.3,  dy: 0.95, peakPx: 48 }, // 71.0s: Dive into pan X-ray
  { a: 4936, b: 4952, dx: 1.0,  dy: 0.0,  peakPx: 56 }, // 82.4s: Whip to 1.5s Pressure Cooker
  { a: 5036, b: 5054, dx: -1.0, dy: 0.0,  peakPx: 56 }, // 84.1s: Whip back into 1,700x steam X-ray
  { a: 5618, b: 5636, dx: 1.0,  dy: 0.0,  peakPx: 52 }, // 93.7s: Whip right to panicking Shaji
  { a: 6358, b: 6376, dx: -1.0, dy: 0.0,  peakPx: 50 }, // 106.1s: Final whip left to chill Unni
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

export function lightAt(f: number): LightKey {
  if (f >= 4255 && f < 5412) return "golden"; // X-ray thermal glow
  if (f >= 6045 && f < 6366) return "golden"; // 20ft Fireball HDR blast
  if (f >= 6366) return "breeze";              // Calm midnight payoff
  return "storm";                              // Midnight cobalt-indigo + warm tungsten
}

export function dofAt(f: number): number {
  if (f < 165) return 13;                      // CU flaming pan + tawa
  if (f < 875) return 12;                      // Unni & Shaji dialogue CU
  if (f < 1120) return 0;                      // Wide street crowd panic (sharp)
  if (f < 1915) return 10;                     // Challenge + water bottle toss
  if (f < 2195) return 12;                     // Gas knob off + counter wipe
  if (f < 2450) return 0;                      // Overhead street crane wide (sharp)
  if (f < 2690) return 8;                      // Shaji crowd cheer
  if (f < 2985) return 11;                     // Unni meter chaya pour
  if (f < 3890) return 12;                     // CLOSED board + thorthu wave
  if (f < 4255) return 7;                      // Orbit around Shaji's unattended flame
  if (f < 5625) return 12;                     // X-ray pan + Pressure cooker + Tawa O2 seal
  if (f < 6045) return 10;                     // Shaji yelling + dumping bucket
  if (f < 6366) return 0;                      // 20ft Fireball wide destruction (sharp)
  return 13;                                   // Final chill pazhampori bite CU
}

function impactShake(f: number): { dx: number; dy: number; droll: number } {
  const kicks = [
    { at: 142,  dur: 10, amp: 0.06, roll: 0.015 }, // Tawa slam onto pan
    { at: 6048, dur: 22, amp: 0.24, roll: 0.055 }, // 20ft Fireball detonation!
  ];
  let dx = 0, dy = 0, droll = 0;
  for (const k of kicks) {
    const dt = f - k.at;
    if (dt >= 0 && dt < k.dur) {
      const decay = 1 - dt / k.dur;
      const sign = Math.floor(dt / 2) % 2 === 0 ? 1 : -1;
      dx += sign * k.amp * decay;
      dy += -sign * k.amp * 0.65 * decay;
      droll += sign * k.roll * decay;
    }
  }
  return { dx, dy, droll };
}

export type CamKey = {
  f: number;
  pos: [number, number, number];
  look: [number, number, number];
  fov: number;
  roll: number;
  ease?: boolean;
};

// Continuous one-shot camera spline across the single unified Kochi roadside set!
const CAM_KEYS: CamKey[] = [
  { f: 0,    pos: [-4.25, 1.56, 2.30], look: [-4.35, 1.24, -0.25], fov: 46, roll: 0.04, ease: false }, // Hook: Unni + blazing pan
  { f: 160,  pos: [-4.35, 1.62, 2.95], look: [-4.35, 1.26, -0.25], fov: 44, roll: 0.02, ease: true },  // Tawa slammed on
  { f: 310,  pos: [-4.05, 1.56, 3.28], look: [-4.10, 1.28, -0.05], fov: 46, roll: 0.0,  ease: true },  // 2-shot Unni speaks
  { f: 455,  pos: [-3.85, 1.54, 3.25], look: [-3.95, 1.28, 0.05],  fov: 45, roll: -0.02,ease: false }, // Shaji looks & laughs
  { f: 860,  pos: [-3.55, 1.56, 3.15], look: [-3.60, 1.30, 0.15],  fov: 42, roll: 0.04, ease: true },  // Shaji taunt CU
  // Wipe #1 past wooden pillar (X=-2.05, Z=3.35) -> wide street panic
  { f: 905,  pos: [-0.40, 2.15, 7.80], look: [-0.20, 1.25, 1.20],  fov: 48, roll: 0.0,  ease: true },
  { f: 1120, pos: [0.35,  1.95, 7.10], look: [-0.10, 1.20, 1.10],  fov: 46, roll: 0.0,  ease: false },
  // Glide back to Unni vs Shaji + water bottle toss
  { f: 1220, pos: [-3.80, 1.64, 3.28], look: [-3.95, 1.32, 0.10],  fov: 48, roll: 0.0,  ease: true },
  { f: 1640, pos: [-3.85, 1.62, 3.25], look: [-3.95, 1.32, 0.10],  fov: 47, roll: 0.02, ease: false },
  { f: 1900, pos: [-3.80, 1.60, 3.20], look: [-3.85, 1.34, 0.15],  fov: 45, roll: 0.05, ease: true },
  // Wipe #2 past hanging banana bunch -> Unni gas off & counter wipe
  { f: 1945, pos: [-4.40, 1.56, 2.85], look: [-4.45, 1.32, -0.15], fov: 42, roll: -0.03,ease: true },
  { f: 2180, pos: [-4.35, 1.52, 2.45], look: [-4.45, 1.32, -0.15], fov: 40, roll: 0.0,  ease: false },
  // Crane HIGH over both stalls -> swoop into Shaji Star Fast Food & cheering crowd
  { f: 2300, pos: [0.00,  6.20, 15.6], look: [0.00,  1.50, -0.20], fov: 54, roll: 0.0,  ease: true },
  { f: 2470, pos: [3.85,  2.10, 6.20], look: [3.95,  1.58, 0.25],  fov: 46, roll: 0.0,  ease: true },
  { f: 2685, pos: [3.70,  1.92, 5.55], look: [3.85,  1.62, 0.35],  fov: 45, roll: 0.03, ease: false },
  // Track left across empty street to Unni pouring meter chaya
  { f: 2770, pos: [-4.35, 1.66, 3.35], look: [-4.45, 1.46, 0.05],  fov: 44, roll: 0.0,  ease: true },
  { f: 2970, pos: [-4.40, 1.60, 2.95], look: [-4.45, 1.46, 0.05],  fov: 42, roll: -0.02,ease: false },
  // Wipe #3 past steel rack (X=-3.98, Z=3.40) -> Shaji shoves CLOSED board & waves thorthu at Unni
  { f: 3015, pos: [-3.35, 1.56, 3.85], look: [-3.65, 1.28, 0.15],  fov: 44, roll: 0.02, ease: true },
  { f: 3420, pos: [-3.35, 1.54, 3.55], look: [-3.60, 1.28, 0.20],  fov: 43, roll: 0.04, ease: false },
  { f: 3885, pos: [-3.40, 1.58, 3.75], look: [-3.65, 1.28, 0.15],  fov: 43, roll: -0.02,ease: true },
  // Orbit right around Shaji's back -> reveal his unattended pan catching huge fire (keeps Z=3.65 clear of wipePost!)
  { f: 4020, pos: [0.40,  1.95, 3.65], look: [3.65,  1.45, 0.0],   fov: 45, roll: 0.0,  ease: true },
  { f: 4240, pos: [4.15,  1.86, 4.10], look: [3.90,  1.46, -0.25], fov: 44, roll: 0.03, ease: false },
  // Dive straight into Shaji's pan X-ray cutaway (Oil 0.92 vs Water 1.0 -> 300C -> steam)
  { f: 4280, pos: [4.20,  1.48, 1.78], look: [4.20,  1.26, -0.45], fov: 42, roll: 0.0,  ease: true },
  { f: 4930, pos: [4.20,  1.44, 1.62], look: [4.20,  1.26, -0.45], fov: 39, roll: 0.0,  ease: false },
  // 1.5s Whip right to Pressure Cooker analogy on shelf
  { f: 4956, pos: [6.75,  1.56, 1.90], look: [6.75,  1.32, -0.45], fov: 40, roll: 0.05, ease: true },
  { f: 5032, pos: [6.75,  1.52, 1.72], look: [6.75,  1.32, -0.45], fov: 37, roll: -0.04,ease: false },
  // Whip back into 1,700x steam explosion & O2 mist inside Shaji's pan
  { f: 5060, pos: [4.20,  1.48, 1.76], look: [4.20,  1.28, -0.45], fov: 42, roll: 0.0,  ease: true },
  { f: 5405, pos: [4.20,  1.52, 1.88], look: [4.20,  1.30, -0.45], fov: 43, roll: 0.0,  ease: false },
  // Smooth continuous glide across to Unni's tawa sealing Oxygen out
  { f: 5460, pos: [-4.15, 1.48, 1.82], look: [-4.15, 1.26, -0.45], fov: 42, roll: 0.0,  ease: true },
  { f: 5615, pos: [-4.15, 1.44, 1.66], look: [-4.15, 1.26, -0.45], fov: 40, roll: 0.0,  ease: false },
  // Whip right to panicking Shaji ("Maaru! Njan kaanichu tharaam!") + blue bucket dump
  { f: 5645, pos: [3.85,  1.72, 3.85], look: [3.95,  1.48, 0.05],  fov: 44, roll: 0.05, ease: true },
  { f: 5890, pos: [3.95,  1.68, 3.65], look: [4.00,  1.45, -0.05], fov: 43, roll: 0.06, ease: false },
  { f: 6042, pos: [4.05,  1.80, 4.25], look: [4.10,  1.45, -0.25], fov: 46, roll: 0.02, ease: true },
  // 20ft HDR Fireball + Cat puff -> Pull wide -> Soot-black Shaji shock CU
  { f: 6105, pos: [2.35,  2.45, 8.70], look: [3.40,  1.85, -0.35], fov: 52, roll: -0.04,ease: true },
  { f: 6250, pos: [3.75,  1.62, 3.45], look: [3.80,  1.30, 0.25],  fov: 40, roll: 0.0,  ease: true },
  { f: 6355, pos: [3.80,  1.58, 3.05], look: [3.80,  1.32, 0.25],  fov: 38, roll: 0.0,  ease: false },
  // Final whip left to chill Unni lifting tawa & biting pazhampori ("Ithaanu samaadhaanam.") + Follow My Page end card!
  { f: 6385, pos: [-4.45, 1.54, 2.85], look: [-4.50, 1.24, 0.05],  fov: 42, roll: 0.0,  ease: true },
  { f: 6610, pos: [-4.45, 1.50, 2.48], look: [-4.50, 1.26, 0.05],  fov: 38, roll: 0.0,  ease: true },
  { f: 6780, pos: [-4.45, 1.68, 3.15], look: [-4.50, 1.32, 0.05],  fov: 41, roll: 0.0,  ease: false },
];

export type CamState = { pos: [number, number, number]; look: [number, number, number]; fov: number; roll: number };

const catmull = (p0: number, p1: number, p2: number, p3: number, t: number) => {
  const t2 = t * t;
  const t3 = t2 * t;
  return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
};

export function cameraAt(f: number): CamState {
  const cf = Math.max(0, Math.min(TOTAL, f));
  let i = 0;
  while (i < CAM_KEYS.length - 2 && cf >= CAM_KEYS[i + 1].f) i++;
  const k0 = CAM_KEYS[Math.max(0, i - 1)];
  const k1 = CAM_KEYS[i];
  const k2 = CAM_KEYS[i + 1];
  const k3 = CAM_KEYS[Math.min(CAM_KEYS.length - 1, i + 2)];
  const rawT = (cf - k1.f) / Math.max(1, k2.f - k1.f);
  const t = k1.ease ? smootherstep(rawT) : rawT;
  const shake = impactShake(cf);

  // Use smooth Catmull-Rom spline for continuous steadicam flow on non-whip moves; direct eased lerp on fast whips!
  const isWhipSpan = (k2.f - k1.f) <= 45;
  const interp = (a0: number, a1: number, a2: number, a3: number) =>
    isWhipSpan ? lerp(a1, a2, t) : catmull(a0, a1, a2, a3, rawT);

  return {
    pos: [
      interp(k0.pos[0], k1.pos[0], k2.pos[0], k3.pos[0]) + shake.dx,
      interp(k0.pos[1], k1.pos[1], k2.pos[1], k3.pos[1]) + shake.dy,
      interp(k0.pos[2], k1.pos[2], k2.pos[2], k3.pos[2]),
    ],
    look: [
      interp(k0.look[0], k1.look[0], k2.look[0], k3.look[0]),
      interp(k0.look[1], k1.look[1], k2.look[1], k3.look[1]),
      interp(k0.look[2], k1.look[2], k2.look[2], k3.look[2]),
    ],
    fov: lerp(k1.fov, k2.fov, t),
    roll: lerp(k1.roll, k2.roll, t) + shake.droll,
  };
}
