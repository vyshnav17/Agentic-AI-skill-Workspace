// Midnight Kochi Street Lighting Presets (matching Why_They_Put_Tires_on_a_Train.mp4 cobalt night + warm tungsten warmth).
// Shadow floor P5 >= 31/255 via indigo/violet fill (#333353 / #1A2274); NEVER #000000 shadows.
type C3 = [number, number, number];

export type LightKey = "day" | "golden" | "storm" | "breeze";

export type LightPreset = {
  az: number;
  el: number;
  lit: C3;
  shade: C3;
  lift: C3;
  lambert: number;
  sideK: number;
  term: number;
  charTint: C3;
  charShade: number;
  charGrad: number;
  bodyGrad: number;
  sideTint: C3;
  blob: C3;
  actorShadow: boolean;
  top: string;
  hor: string;
  fog: string;
  fogNear: number;
  fogFar: number;
  sunCol: string;
  sunI: number;
  sky: string;
  ground: string;
  hemiI: number;
  bounce: C3;
  sat: number;
};

const NIGHT_BASE: LightPreset = {
  az: 58,
  el: 34,
  lit: [1.46, 1.24, 0.96],      // Warm golden tungsten street/stall light
  shade: [0.22, 0.24, 0.50],    // Deep cobalt-indigo shadows
  lift: [0.06, 0.07, 0.19],     // P5 >= 32/255 indigo shadow floor
  lambert: 0.36,
  sideK: 0.84,
  term: 0.16,
  charTint: [1.0, 0.94, 0.86],
  charShade: 0.86,
  charGrad: 0.09,
  bodyGrad: 0.22,
  sideTint: [0.80, 0.84, 1.0],
  blob: [0.54, 0.56, 0.80],
  actorShadow: true,
  top: "#141D5C",
  hor: "#384282",
  fog: "#2B346E",
  fogNear: 22,
  fogFar: 180,
  sunCol: "#FFE0AC",
  sunI: 2.7,
  sky: "#4C5898",
  ground: "#4A3C54",
  hemiI: 0.62,
  bounce: [0.03, 0.02, 0.01],
  sat: 1.12,
};

export const LIGHTS: Record<LightKey, LightPreset> = {
  day: { ...NIGHT_BASE },
  storm: { ...NIGHT_BASE },
  golden: {
    ...NIGHT_BASE,
    az: 24,
    el: 22,
    lit: [1.75, 1.15, 0.58],    // Intense fireball / X-ray thermal glow
    shade: [0.24, 0.20, 0.48],
    lift: [0.07, 0.06, 0.18],
    sunCol: "#FFC078",
    sunI: 3.6,
    top: "#191E5A",
    hor: "#5A3C6A",
    fog: "#44325E",
    sat: 1.18,
  },
  breeze: {
    ...NIGHT_BASE,
    lit: [1.38, 1.24, 1.04],    // Settled calm midnight lantern glow
    shade: [0.24, 0.26, 0.50],
    lift: [0.06, 0.07, 0.19],
    sunCol: "#FFE6BA",
    sunI: 2.5,
    sat: 1.08,
  },
};
