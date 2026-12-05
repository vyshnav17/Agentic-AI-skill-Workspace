// Light presets for Sushruta Ant-Suture Reel:
// day (warm sandstone courtyard) -> xray (deep cobalt-indigo Beat 3 cutaway) -> storm (tense rip disaster) -> breeze (golden vindication).
// Shadow floor P5 = 31-50/255 via cool violet/indigo shadow fill (#333353 / #392B4C / #1A2274); NEVER #000000 shadows.
type C3 = [number, number, number];

export type LightKey = "day" | "xray" | "storm" | "breeze";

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

export const LIGHTS: Record<LightKey, LightPreset> = {
  day: {
    az: 68,
    el: 44,
    lit: [1.56, 1.44, 1.24], // Warm sandstone/torch key (#FFE4B8 feel)
    shade: [0.34, 0.31, 0.49], // Cool violet-slate shade
    lift: [0.07, 0.06, 0.15], // P5 floor >= 34 (#392B4C)
    lambert: 0.36,
    sideK: 0.84,
    term: 0.2,
    charTint: [1.0, 0.95, 0.92],
    charShade: 0.86,
    charGrad: 0.08,
    bodyGrad: 0.22,
    sideTint: [0.88, 0.86, 0.96],
    blob: [0.58, 0.54, 0.64],
    actorShadow: true,
    top: "#3D73BA",
    hor: "#E8C59B",
    fog: "#DEC2AC",
    fogNear: 34,
    fogFar: 260,
    sunCol: "#FFE4B8",
    sunI: 3.0,
    sky: "#DCE8F7",
    ground: "#B4845E",
    hemiI: 0.56,
    bounce: [0.03, 0.015, 0.0],
    sat: 1.12,
  },
  xray: {
    az: 38,
    el: 32,
    lit: [1.22, 1.42, 1.58], // Crisp cool lab key so cyan/amber X-ray pops
    shade: [0.26, 0.30, 0.62], // Deep cobalt #26307E
    lift: [0.10, 0.12, 0.28], // Keep P5 >= 35 in indigo (never #000)
    lambert: 0.34,
    sideK: 0.86,
    term: 0.16,
    charTint: [0.90, 0.95, 1.05],
    charShade: 0.86,
    charGrad: 0.09,
    bodyGrad: 0.22,
    sideTint: [0.78, 0.86, 1.0],
    blob: [0.52, 0.58, 0.84],
    actorShadow: true,
    top: "#1A2274",
    hor: "#353485",
    fog: "#262B6E",
    fogNear: 28,
    fogFar: 200,
    sunCol: "#BFE8FF",
    sunI: 2.6,
    sky: "#353485",
    ground: "#22265E",
    hemiI: 0.52,
    bounce: [0.0, 0.04, 0.08],
    sat: 1.16,
  },
  storm: {
    az: 45,
    el: 24,
    lit: [1.18, 0.94, 0.84], // Tense amber-red chamber key
    shade: [0.20, 0.20, 0.50], // Cool indigo-plum #392B4C
    lift: [0.06, 0.06, 0.20], // Keep P5 >= 33
    lambert: 0.38,
    sideK: 0.80,
    term: 0.15,
    charTint: [0.95, 0.92, 1.0],
    charShade: 0.84,
    charGrad: 0.11,
    bodyGrad: 0.24,
    sideTint: [0.76, 0.78, 1.0],
    blob: [0.55, 0.56, 0.80],
    actorShadow: true,
    top: "#1E1F5E",
    hor: "#5C4775",
    fog: "#4B3B6B",
    fogNear: 24,
    fogFar: 200,
    sunCol: "#FFD0A6",
    sunI: 2.4,
    sky: "#5E5080",
    ground: "#392B4C",
    hemiI: 0.48,
    bounce: [0.02, 0.01, 0.05],
    sat: 1.1,
  },
  breeze: {
    az: 22,
    el: 15,
    lit: [1.54, 1.28, 0.88], // Warm golden morning vindication
    shade: [0.24, 0.27, 0.48], // Cool violet shadow
    lift: [0.07, 0.08, 0.16],
    lambert: 0.34,
    sideK: 0.86,
    term: 0.16,
    charTint: [1.0, 0.95, 0.88],
    charShade: 0.88,
    charGrad: 0.08,
    bodyGrad: 0.2,
    sideTint: [0.86, 0.90, 1.0],
    blob: [0.65, 0.68, 0.82],
    actorShadow: true,
    top: "#476A9E",
    hor: "#F6D794",
    fog: "#DFC4A6",
    fogNear: 34,
    fogFar: 280,
    sunCol: "#F6D794",
    sunI: 3.5,
    sky: "#C5D4E8",
    ground: "#9B785A",
    hemiI: 0.58,
    bounce: [0.04, 0.03, 0.02],
    sat: 1.1,
  },
};
