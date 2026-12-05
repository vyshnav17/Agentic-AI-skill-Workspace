// Light presets for Nalukettu Physics: day -> golden (April blazing heat) -> storm (Indigo power-cut shock) -> breeze (cool shaded payoff).
// Shadow floor P5 = 31-50/255 via cool violet/indigo shadow fill (#333353 / #392B4C / #1A2274); NEVER #000000 shadows.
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

export const LIGHTS: Record<LightKey, LightPreset> = {
  day: {
    az: 72,
    el: 48,
    lit: [1.56, 1.46, 1.28], // Warm #FFE4B8 key feel
    shade: [0.34, 0.32, 0.48], // Cool violet-slate shade
    lift: [0.06, 0.06, 0.14], // Shadow floor #333353 / #392B4C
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
    top: "#3E7FD2",
    hor: "#B8D0EC",
    fog: "#B8D0EC",
    fogNear: 28,
    fogFar: 280,
    sunCol: "#FFE4B8",
    sunI: 2.9,
    sky: "#DCEOFF".replace("O", "C"),
    ground: "#B48D6D",
    hemiI: 0.55,
    bounce: [0.02, 0.01, 0.0],
    sat: 1.1,
  },
  golden: {
    az: 14,
    el: 14,
    lit: [1.62, 0.96, 0.44], // Blazing April heat key
    shade: [0.24, 0.20, 0.42], // Deep plum-violet #392B4C
    lift: [0.07, 0.05, 0.16],
    lambert: 0.35,
    sideK: 0.82,
    term: 0.12,
    charTint: [1.0, 0.85, 0.68],
    charShade: 0.86,
    charGrad: 0.1,
    bodyGrad: 0.24,
    sideTint: [0.82, 0.76, 0.95],
    blob: [0.68, 0.62, 0.84],
    actorShadow: true,
    top: "#7A4C88",
    hor: "#F6D794",
    fog: "#F2B87E",
    fogNear: 38,
    fogFar: 320,
    sunCol: "#FFB36B",
    sunI: 4.5,
    sky: "#F6D794",
    ground: "#9A6C52",
    hemiI: 0.5,
    bounce: [0.05, 0.02, 0.0],
    sat: 1.15,
  },
  storm: {
    az: 45,
    el: 26,
    lit: [1.08, 0.92, 0.86], // Dimmed tense key
    shade: [0.16, 0.20, 0.52], // Deep indigo #1A2274 / #353485
    lift: [0.05, 0.06, 0.20], // Keep P5 >= 32 (never crushed black)
    lambert: 0.38,
    sideK: 0.80,
    term: 0.15,
    charTint: [0.92, 0.92, 1.02],
    charShade: 0.84,
    charGrad: 0.11,
    bodyGrad: 0.24,
    sideTint: [0.76, 0.80, 1.0],
    blob: [0.55, 0.58, 0.82],
    actorShadow: true,
    top: "#1A2274",
    hor: "#5A5A9A",
    fog: "#484884",
    fogNear: 24,
    fogFar: 220,
    sunCol: "#FFD2A8",
    sunI: 2.2,
    sky: "#6C658D",
    ground: "#392B4C",
    hemiI: 0.48,
    bounce: [0.0, 0.02, 0.06],
    sat: 1.08,
  },
  breeze: {
    az: 24,
    el: 12,
    lit: [1.48, 1.24, 0.88], // Warm golden evening dapple
    shade: [0.24, 0.28, 0.48], // Cool indigo breeze shade
    lift: [0.06, 0.08, 0.16],
    lambert: 0.34,
    sideK: 0.86,
    term: 0.16,
    charTint: [1.0, 0.94, 0.88],
    charShade: 0.88,
    charGrad: 0.08,
    bodyGrad: 0.2,
    sideTint: [0.85, 0.90, 1.0],
    blob: [0.65, 0.68, 0.82],
    actorShadow: true,
    top: "#4B6D9E",
    hor: "#F6D794",
    fog: "#D8BEAA",
    fogNear: 34,
    fogFar: 300,
    sunCol: "#F6D794",
    sunI: 3.4,
    sky: "#C5D4E8",
    ground: "#8A6D5C",
    hemiI: 0.58,
    bounce: [0.03, 0.04, 0.05],
    sat: 1.08,
  },
};
