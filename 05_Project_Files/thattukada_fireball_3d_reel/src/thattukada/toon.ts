// 2D Bean-Head Kerala Thattukada Cast + 60fps Audio-Driven Mouth-Sync & Street Cat Gag.
// Preserves @RicksClips3000 spec: h/w=0.94 bean head, #F5F3EE face, dot eyes 0.26W apart,
// 13+ expressions (incl. purple_rage & soot-charred shock), #1B1620 ink, stick limbs, and Kerala costumes.
export const INK = "#1B1620";
export const FACE_WHITE = "#F5F3EE";
export const PURPLE_RAGE = "#6B21A8";
export const SOOT_FACE = "#4D454E";
const WHITE = "#FFFFFF";
const MOUTH = "#5A1E28";
const TONGUE = "#E86E78";

type C3 = [number, number, number];
const SH_SKIN: C3 = [0.94, 0.89, 0.90];
const SH_CLOTH: C3 = [0.64, 0.66, 0.74];

export type Expr =
  | "neutral"
  | "smug"
  | "squint"
  | "shock"
  | "teeth"
  | "purple_rage"
  | "laugh"
  | "stern"
  | "calm_closed"
  | "whistle"
  | "nervous"
  | "grin"
  | "pained"
  | "charred";

export type RoleStyle = "unni" | "shaji" | "crowd1" | "crowd2" | "crowd3" | "crowd4";
export type PropKind =
  | null
  | "tawa"
  | "chaya_pour"
  | "chaya_cup"
  | "water_bottle"
  | "blue_bucket"
  | "closed_board"
  | "thorthu_wave"
  | "pazhampori"
  | "cloth_wipe";

export type Outfit = {
  role: RoleStyle;
  shirt: string;
  bottom: string;
  bottomType: "mundu" | "lungi" | "pants" | "saree";
  kasavu?: string;
  thorthu?: string;
  goldChain?: boolean;
  shoes: string;
  hair?: string;
  hairStyle?: "short" | "bun" | "spiky";
  moustache?: string;
  shadesOnHead?: boolean;
  stout?: boolean;
};

export const OUTFITS: Record<RoleStyle, Outfit> = {
  unni: {
    role: "unni",
    shirt: "#F5F1E6",
    bottom: "#F8F5EC",
    bottomType: "mundu",
    kasavu: "#1F6E43",
    thorthu: "#EFE5D2",
    shoes: "#4A3222",
    hair: "#241E26",
    hairStyle: "short",
    moustache: "#241E26",
  },
  shaji: {
    role: "shaji",
    shirt: "#DF582B",
    bottom: "#E5B82E",
    bottomType: "lungi",
    goldChain: true,
    shadesOnHead: true,
    shoes: "#1B1620",
    hair: "#1E1924",
    hairStyle: "spiky",
    moustache: "#241E26",
    stout: true,
  },
  crowd1: {
    role: "crowd1",
    shirt: "#2A72A5",
    bottom: "#2C5E4F",
    bottomType: "lungi",
    shoes: "#3E2A1E",
    hair: "#1E1924",
    hairStyle: "short",
    moustache: "#241E26",
  },
  crowd2: {
    role: "crowd2",
    shirt: "#B83B4B",
    bottom: "#F4EFE2",
    bottomType: "saree",
    kasavu: "#E5AF32",
    shoes: "#4A3222",
    hair: "#1A161E",
    hairStyle: "bun",
  },
  crowd3: {
    role: "crowd3",
    shirt: "#5A8F49",
    bottom: "#2D3340",
    bottomType: "pants",
    shoes: "#1B1620",
    hair: "#1E1924",
    hairStyle: "short",
  },
  crowd4: {
    role: "crowd4",
    shirt: "#D98A26",
    bottom: "#7A3B2E",
    bottomType: "lungi",
    shoes: "#38261B",
    hair: "#2B242D",
    hairStyle: "short",
    moustache: "#38303A",
    stout: true,
  },
};

type P2 = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));

function mul(c: string, m: C3) {
  const n = parseInt(c.slice(1), 16);
  const ch = (v: number, k: number) => Math.min(255, Math.round(v * k)).toString(16).padStart(2, "0");
  return `#${ch((n >> 16) & 255, m[0])}${ch((n >> 8) & 255, m[1])}${ch(n & 255, m[2])}`;
}
function shade(c: string, k: number) {
  return mul(c, [k, k, k]);
}
function rnd(seed: number, k: number) {
  const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
}
function rotPts(pts: P2[], a: number, cx: number, cy: number): P2[] {
  const c = Math.cos(a), s = Math.sin(a);
  return pts.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]);
}
function rotAbout(q: P2, a: number, c: P2): P2 {
  return rotPts([q], a, c[0], c[1])[0];
}
function curve(a: P2, k: P2, b: P2, n = 10): P2[] {
  const c: P2 = [2 * k[0] - (a[0] + b[0]) / 2, 2 * k[1] - (a[1] + b[1]) / 2];
  const out: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    out.push([s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]]);
  }
  return out;
}
function ellPts(cx: number, cy: number, rx: number, ry: number, a0 = 0, a1 = 360, rot = 0, n = 44): P2[] {
  const r = rad(rot), pts: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const a = rad(a0 + ((a1 - a0) * i) / n), x = rx * Math.cos(a), y = ry * Math.sin(a);
    pts.push([cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)]);
  }
  return pts;
}

export class Pen {
  readonly g: CanvasRenderingContext2D;
  rot: [number, number, number, number?, number?] | null = null;
  constructor(g: CanvasRenderingContext2D) {
    this.g = g;
    g.lineCap = "round";
    g.lineJoin = "round";
  }
  private P(x: number, y: number): P2 {
    if (!this.rot) return [x, y];
    const [a, cx, cy, dx = 0, dy = 0] = this.rot, c = Math.cos(a), s = Math.sin(a);
    return [cx + dx + (x - cx) * c - (y - cy) * s, cy + dy + (x - cx) * s + (y - cy) * c];
  }
  private path(pts: P2[], close: boolean) {
    const g = this.g;
    g.beginPath();
    pts.forEach(([x0, y0], i) => {
      const [x, y] = this.P(x0, y0);
      if (i) g.lineTo(x, y);
      else g.moveTo(x, y);
    });
    if (close) g.closePath();
  }
  stroke(pts: P2[], w = 3, col = INK) {
    this.path(pts, false);
    this.g.strokeStyle = col;
    this.g.lineWidth = w;
    this.g.stroke();
  }
  dot(x: number, y: number, r: number, col = INK) {
    const [px, py] = this.P(x, y);
    this.g.beginPath();
    this.g.arc(px, py, r, 0, Math.PI * 2);
    this.g.fillStyle = col;
    this.g.fill();
  }
  poly(pts: P2[], fill: string | null, w = 3, col = INK) {
    this.path(pts, true);
    if (fill) { this.g.fillStyle = fill; this.g.fill(); }
    if (w) { this.g.strokeStyle = col; this.g.lineWidth = w; this.g.stroke(); }
  }
  ell(cx: number, cy: number, rx: number, ry: number, fill: string | null, w = 3, a0 = 0, a1 = 360, rot = 0) {
    const p = ellPts(cx, cy, rx, ry, a0, a1, rot);
    const full = Math.abs(a1 - a0) >= 359.5;
    this.path(p, full);
    if (fill) { this.g.fillStyle = fill; this.g.fill(); }
    if (w) { this.g.strokeStyle = INK; this.g.lineWidth = w; this.g.stroke(); }
  }
  arc(cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, w = 3, col = INK, rot = 0) {
    this.stroke(ellPts(cx, cy, rx, ry, a0, a1, rot, 24), w, col);
  }
  clip(pts: P2[], draw: () => void) {
    this.g.save();
    this.path(pts, true);
    this.g.clip();
    draw();
    this.g.restore();
  }
  gradFill(pts: P2[], base: string, shadow: string, light: number) {
    const dx = Math.cos(light), dy = Math.sin(light);
    let lo = 1e9, hi = -1e9, cx = 0, cy = 0;
    for (const [x, y] of pts) {
      const d = x * dx + y * dy;
      if (d < lo) lo = d;
      if (d > hi) hi = d;
      cx += x / pts.length;
      cy += y / pts.length;
    }
    const dc = cx * dx + cy * dy;
    const [ax, ay] = this.P(cx + dx * (hi - dc), cy + dy * (hi - dc));
    const [bx, by] = this.P(cx + dx * (lo - dc), cy + dy * (lo - dc));
    const gr = this.g.createLinearGradient(ax, ay, bx, by);
    gr.addColorStop(0, base);
    gr.addColorStop(0.55, base);
    gr.addColorStop(1, shadow);
    this.path(pts, true);
    this.g.fillStyle = gr;
    this.g.fill();
  }
  shadedFill(pts: P2[], base: string, shadow: string, light: number, _a: number, flat = 0.62) {
    const dx = Math.cos(light), dy = Math.sin(light);
    let lo = 1e9, hi = -1e9, cx = 0, cy = 0;
    for (const [x, y] of pts) {
      const d = x * dx + y * dy;
      if (d < lo) lo = d;
      if (d > hi) hi = d;
      cx += x / pts.length;
      cy += y / pts.length;
    }
    const dc = cx * dx + cy * dy;
    const [ax, ay] = this.P(cx + dx * (hi - dc), cy + dy * (hi - dc));
    const [bx, by] = this.P(cx + dx * (lo - dc), cy + dy * (lo - dc));
    const gr = this.g.createLinearGradient(ax, ay, bx, by);
    gr.addColorStop(0, base);
    gr.addColorStop(flat, base);
    gr.addColorStop(1, shadow);
    this.path(pts, true);
    this.g.fillStyle = gr;
    this.g.fill();
  }
  inkRing(pts: P2[], w0: number, thick: number, k = 0.42, col = INK) {
    const n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const out: P2[] = [], inn: P2[] = [];
    pts.forEach((q, i) => {
      const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
      let nx = b[1] - a[1], ny = a[0] - b[0];
      const l = Math.hypot(nx, ny) || 1;
      nx /= l; ny /= l;
      const h = 0.5 * w0 * (1 + k * Math.cos(Math.atan2(q[1] - cy, q[0] - cx) - thick));
      out.push([q[0] + nx * h, q[1] + ny * h]);
      inn.push([q[0] - nx * h, q[1] - ny * h]);
    });
    const trace = (r: P2[]) => {
      r.forEach(([x0, y0], i) => {
        const [x, y] = this.P(x0, y0);
        if (i) this.g.lineTo(x, y);
        else this.g.moveTo(x, y);
      });
      this.g.closePath();
    };
    this.g.beginPath();
    trace(out);
    trace(inn.reverse());
    this.g.fillStyle = col;
    this.g.fill("evenodd");
  }
  band(pts: P2[], fill: string, w: number, rim: number, cap: CanvasLineCap = "butt") {
    this.g.lineCap = cap;
    this.path(pts, false);
    this.g.strokeStyle = INK;
    this.g.lineWidth = w + 2 * rim;
    this.g.stroke();
    this.path(pts, false);
    this.g.strokeStyle = fill;
    this.g.lineWidth = w;
    this.g.stroke();
    this.g.lineCap = "round";
  }
}

function taper(p: Pen, a: P2, b: P2, wa: number, wb: number, col = INK) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  p.poly(
    [
      [a[0] + (nx * wa) / 2, a[1] + (ny * wa) / 2],
      [b[0] + (nx * wb) / 2, b[1] + (ny * wb) / 2],
      [b[0] - (nx * wb) / 2, b[1] - (ny * wb) / 2],
      [a[0] - (nx * wa) / 2, a[1] - (ny * wa) / 2],
    ],
    col,
    0
  );
  p.dot(a[0], a[1], wa / 2, col);
  p.dot(b[0], b[1], wb / 2, col);
}

type Blob = { a: number; b: number; nTop: number; nBot: number; egg: number; asym: number; rot: number; noise: number; seed: number };

function blobPts(cx: number, cy: number, B: Blob, n = 72): P2[] {
  const ph = [rnd(B.seed, 11), rnd(B.seed, 12), rnd(B.seed, 13)].map((v) => v * Math.PI * 2);
  const pts: P2[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), e = 2 / (s < 0 ? B.nTop : B.nBot);
    let X = Math.sign(c) * Math.abs(c) ** e;
    const Y = Math.sign(s) * Math.abs(s) ** e;
    X *= (1 + B.egg * Y) * (1 + B.asym * Math.sign(X));
    const r = 1 + B.noise * (Math.cos(2 * t + ph[0]) + 0.7 * Math.cos(3 * t + ph[1]) + 0.5 * Math.cos(4 * t + ph[2]));
    const x = B.a * X * r, y = B.b * Y * r;
    pts.push([cx + x * Math.cos(B.rot) - y * Math.sin(B.rot), cy + x * Math.sin(B.rot) + y * Math.cos(B.rot)]);
  }
  return pts;
}

function headBlob(seed: number, a = 118, facing = 0): Blob {
  return {
    a,
    b: a * 0.94,
    nTop: 1.78,
    nBot: 2.28,
    egg: -0.11,
    asym: 0.06 * facing,
    rot: rad(4 * (rnd(seed, 7) - 0.5)),
    noise: 0.007,
    seed,
  };
}

type EyeK = "dot" | "lid" | "squint" | "happy" | "dash" | "squeeze" | "shock";
type MouthK = "dash" | "frown" | "smirk" | "smile" | "grin" | "laugh" | "o" | "O" | "wave" | "teeth";

const FACE: Record<Expr, { eye: [EyeK, EyeK]; brow: [number, number]; mouth: MouthK }> = {
  neutral: { eye: ["dot", "dot"], brow: [0, -1], mouth: "dash" },
  smug: { eye: ["lid", "lid"], brow: [-2, 1], mouth: "smirk" },
  squint: { eye: ["squint", "squint"], brow: [3, -1], mouth: "dash" },
  shock: { eye: ["shock", "shock"], brow: [-7, -6], mouth: "O" },
  teeth: { eye: ["squint", "squint"], brow: [4, -3], mouth: "teeth" },
  purple_rage: { eye: ["shock", "shock"], brow: [6, -5], mouth: "teeth" },
  laugh: { eye: ["squeeze", "squeeze"], brow: [-4, -4], mouth: "laugh" },
  stern: { eye: ["lid", "lid"], brow: [4, -2], mouth: "frown" },
  calm_closed: { eye: ["happy", "happy"], brow: [-1, -1], mouth: "smile" },
  whistle: { eye: ["dash", "dash"], brow: [-2, -4], mouth: "o" },
  nervous: { eye: ["dot", "dot"], brow: [-3, 2], mouth: "wave" },
  grin: { eye: ["happy", "happy"], brow: [-3, -3], mouth: "grin" },
  pained: { eye: ["squeeze", "lid"], brow: [-3, 3], mouth: "teeth" },
  charred: { eye: ["shock", "shock"], brow: [-8, -7], mouth: "O" },
};

function drawEye(p: Pen, kind: EyeK, x: number, ey: number, u: number, side: number, look: number) {
  const lx = x + look * 3 * u, lw = 3.8 * u;
  switch (kind) {
    case "dot":
      p.ell(lx, ey, 4.4 * u, 5.8 * u, INK, 0);
      break;
    case "lid":
      p.ell(lx, ey - u, 7.2 * u, 6 * u, INK, 0, 0, 180);
      p.stroke([[x - 9 * u, ey - u], [x + 9 * u, ey - u]], lw);
      break;
    case "squint":
      p.stroke([[x - 8 * u, ey - 2 * u], [x + 8 * u, ey + u]], lw);
      p.ell(lx, ey + 2 * u, 3.8 * u, 3.2 * u, INK, 0);
      break;
    case "happy":
      p.arc(x, ey + 3 * u, 8 * u, 6 * u, 200, 340, lw);
      break;
    case "dash":
      p.stroke([[x - 8.5 * u, ey], [x + 8.5 * u, ey]], lw);
      break;
    case "squeeze":
      p.stroke([[x + 6 * u * side, ey - 5 * u], [x - 6 * u * side, ey], [x + 6 * u * side, ey + 5 * u]], lw);
      break;
    case "shock":
      p.ell(x, ey, 11 * u, 11 * u, WHITE, 2.8 * u);
      p.dot(lx - side * 1.2 * u, ey + 1.2 * u, 3.3 * u);
      break;
  }
}

function drawDMouth(p: Pen, mx: number, y: number, rx: number, ry: number, u: number, tongue = false) {
  p.ell(mx, y, rx, ry, MOUTH, 0, 0, 180);
  p.clip([[mx - rx, y], [mx + rx, y], [mx + rx, y + 3.4 * u], [mx - rx, y + 3.4 * u]], () => {
    p.ell(mx, y, rx, ry, WHITE, 0, 0, 180);
  });
  if (tongue) p.ell(mx + 2 * u, y + 0.62 * ry, 0.42 * rx, 0.28 * ry, TONGUE, 0);
  p.ell(mx, y, rx, ry, null, 3 * u, 0, 180);
}

function drawMouth(p: Pen, kind: MouthK, mx: number, my: number, u: number, mouthOpen = 0) {
  const mw = 4.1 * u;
  // Smooth continuous 60fps audio-driven mouth-sync (no discrete threshold snapping)
  if (mouthOpen > 0.06) {
    const h = clamp(mouthOpen, 0.06, 1.0);
    const rx = (7.2 + h * 4.8) * u;
    const ry = (2.4 + h * 10.6) * u;
    p.ell(mx, my + h * 1.4 * u, rx, ry, MOUTH, 2.8 * u);
    if (h > 0.25) {
      p.clip([[mx - rx, my - ry * 0.4], [mx + rx, my - ry * 0.4], [mx + rx, my + 2.8 * u], [mx - rx, my + 2.8 * u]], () => {
        p.ell(mx, my + h * 1.4 * u, rx, ry, WHITE, 0);
      });
    }
    if (h > 0.42) {
      p.ell(mx + 1.2 * u, my + h * 4.8 * u, rx * 0.45, ry * 0.34, TONGUE, 0);
    }
    p.ell(mx, my + h * 1.4 * u, rx, ry, null, 2.8 * u);
    return;
  }

  switch (kind) {
    case "dash":
      p.stroke([[mx - 6 * u, my], [mx + 6 * u, my - 0.8 * u]], mw);
      break;
    case "frown":
      p.arc(mx, my + 3.5 * u, 7 * u, 3.8 * u, 200, 340, mw);
      break;
    case "smirk":
      p.arc(mx + u, my - 3 * u, 8 * u, 4.2 * u, 10, 150, mw);
      break;
    case "smile":
      p.arc(mx, my - 3 * u, 8.5 * u, 4.5 * u, 20, 160, mw);
      break;
    case "grin":
      drawDMouth(p, mx, my - u, 12.5 * u, 8 * u, u);
      break;
    case "laugh":
      drawDMouth(p, mx, my, 16 * u, 11.5 * u, u, true);
      break;
    case "o":
      p.ell(mx + 3 * u, my, 3.8 * u, 4.4 * u, MOUTH, 2.8 * u);
      break;
    case "O":
      p.ell(mx, my + 2 * u, 9.2 * u, 11.2 * u, MOUTH, 3.2 * u);
      break;
    case "wave": {
      const s: P2[] = [];
      for (let i = 0; i <= 12; i++) s.push([mx - 9 * u + i * 1.5 * u, my + 1.8 * u * Math.sin(i * 1.3)]);
      p.stroke(s, 3.2 * u);
      break;
    }
    case "teeth":
      p.poly(
        [[mx - 13 * u, my - 4.5 * u], [mx + 13 * u, my - 4.5 * u], [mx + 12 * u, my + 4.5 * u], [mx - 12 * u, my + 4.5 * u]],
        WHITE,
        3.2 * u
      );
      for (const j of [-1, 0, 1]) p.stroke([[mx + j * 6.5 * u, my - 4.5 * u], [mx + j * 6.5 * u, my + 4.5 * u]], 1.6 * u);
      break;
  }
}

export type DrawPoseOpts = {
  expr: Expr;
  phase?: number;
  mode?: "stand" | "walk" | "sit" | "point" | "clap" | "wave" | "toss" | "bite";
  blink?: boolean;
  look?: number;
  facing?: -1 | 0 | 1;
  leanDeg?: number;
  headTiltDeg?: number;
  prop?: PropKind;
  mouthOpen?: number;
  seed?: number;
  f?: number;
};

export function drawCharacterCanvas(outfit: Outfit, opts: DrawPoseOpts, targetCanvas?: HTMLCanvasElement): HTMLCanvasElement {
  const canvas = targetCanvas ?? document.createElement("canvas");
  if (canvas.width !== 600 || canvas.height !== 1000) {
    canvas.width = 600;
    canvas.height = 1000;
  }
  const g = canvas.getContext("2d")!;
  g.clearRect(0, 0, 600, 1000);

  const p = new Pen(g);
  const {
    expr,
    phase = 0,
    mode = "stand",
    blink = false,
    look = 0,
    facing = 0,
    leanDeg = 0,
    headTiltDeg = 0,
    prop = null,
    mouthOpen = 0,
    seed = 1,
    f = 0,
  } = opts;

  const two = Math.PI * 2;
  const light = rad(-120);
  const thick = Math.atan2(-Math.sin(light) + 0.8, -Math.cos(light));

  const H = headBlob(seed, 118, facing);
  const W = 2 * H.a;
  const HH = 2 * H.b;
  const u = W / 100;
  const sole = 975;
  const torsoH = 1.1 * HH;
  const legH = 1.4 * HH;
  const tall = (1 + 1.1 + 1.4) * HH;

  // Fluid 60fps spring bob
  const bob =
    mode === "walk"
      ? 0.032 * tall * Math.cos(2 * two * phase)
      : mode === "clap"
        ? 0.015 * tall * Math.abs(Math.sin(f * 0.18))
        : mouthOpen > 0.1
          ? 0.008 * tall * Math.sin(f * 0.28) * mouthOpen
          : 0;
  const torsoBot = mode === "sit" ? sole - 0.38 * HH : sole - legH + bob;
  const chin = torsoBot - torsoH;
  const hc = chin - H.b;
  const hipY = torsoBot - 0.12 * HH;
  const ow = 5.2 * u;

  // 1. Stick Legs
  p.rot = null;
  const legW = 5.8 * u;
  const footW = 7.8 * u;
  if (mode === "sit") {
    for (const side of [-1, 1]) {
      const h: P2 = [300 + side * 16 * u, hipY];
      const k: P2 = [300 + side * 34 * u, hipY + 0.25 * HH];
      const ft: P2 = [300 + side * 38 * u, sole - 6 * u];
      p.stroke(curve(h, k, ft), legW, INK);
      p.stroke([ft, [ft[0] + side * 13 * u, ft[1] - 2 * u]], footW, outfit.shoes);
    }
  } else {
    const lift = mode === "walk" ? 45 : 0;
    for (const [side, ph] of [[-1, 0], [1, 0.5]] as const) {
      const up = Math.max(0, Math.sin(two * (phase + ph))) * lift;
      const hx = 300 + side * 15 * u;
      const fx = 300 + side * 21 * u;
      const fy = sole - 4 * u - up;
      const kx = (hx + fx) / 2 + side * (2 * u + up * 0.14);
      const ky = (hipY + fy) / 2 - up * 0.06;
      p.stroke(curve([hx, hipY], [kx, ky], [fx, fy]), legW, INK);
      p.stroke([[fx - side * 3 * u, fy], [fx + side * 13 * u, fy]], footW, outfit.shoes);
    }
  }

  // 2. Upper Body + Fluid Cloth Sway
  const sway = mode === "walk" ? 2.4 * Math.sin(two * phase) : Math.sin(f * 0.04 + seed) * 0.7;
  const A = leanDeg + sway;
  p.rot = A ? [rad(A), 300, hipY] : null;

  const T: Blob = {
    a: (outfit.stout ? 0.45 : 0.39) * W,
    b: 0.5 * (torsoBot - (chin - 0.2 * HH)),
    nTop: 2.2,
    nBot: 2.6,
    egg: outfit.stout ? 0.17 : 0.12,
    asym: 0.04 * facing,
    rot: 0,
    noise: 0.005,
    seed: seed + 7,
  };
  const tcx = 300 + 3 * u * facing;
  const tcy = torsoBot - T.b;
  const tp = blobPts(tcx, tcy, T);

  const sh = (side: number): P2 => [tcx + side * 0.88 * T.a, chin + 0.14 * HH];
  const sw = mode === "walk" ? Math.sin(two * phase) : 0;
  const talkGest = mouthOpen > 0.12 ? Math.sin(f * 0.22 + seed) * 10 * u * mouthOpen : 0;
  const hangArm = (side: number, fwd: number): [P2, P2, P2] => {
    const S = sh(side);
    const ex = tcx + side * (1.14 * T.a + 5 * u);
    const hx = ex + side * 3 * u - side * 6 * u * Math.max(0, fwd);
    return [S, [ex, S[1] + 0.46 * HH], [hx, chin + 1.02 * HH - Math.abs(fwd) * 9 * u - (side > 0 ? talkGest : 0)]];
  };

  const arms: [P2, P2, P2][] = [];
  if (mode === "point") {
    arms.push(hangArm(-1, 0));
    const S = sh(1);
    arms.push([S, [S[0] + 22 * u, S[1] - 6 * u], [S[0] + 44 * u, S[1] - 14 * u]]);
  } else if (mode === "wave") {
    arms.push(hangArm(-1, 0));
    const S = sh(1);
    const wv = Math.sin(f * 0.22) * 18 * u;
    arms.push([S, [S[0] + 18 * u, S[1] - 20 * u], [S[0] + 26 * u + wv, S[1] - 46 * u]]);
  } else if (mode === "toss") {
    arms.push(hangArm(-1, 0));
    const S = sh(1);
    arms.push([S, [S[0] + 26 * u, S[1] - 14 * u], [S[0] + 42 * u, S[1] - 32 * u]]);
  } else if (mode === "bite") {
    arms.push(hangArm(-1, 0));
    const S = sh(1);
    arms.push([S, [S[0] + 24 * u, S[1] + 10 * u], [300 + 28 * u, hc + 26 * u]]);
  } else if (mode === "clap") {
    const cl = Math.abs(Math.sin(f * 0.28));
    for (const side of [-1, 1]) {
      const S = sh(side);
      arms.push([S, [S[0] + side * 14 * u, S[1] + 18 * u], [tcx + side * (4 + 14 * cl) * u, S[1] + 10 * u]]);
    }
  } else if (prop === "chaya_pour") {
    const pour = Math.sin(f * 0.09) * 16 * u;
    const S1 = sh(-1), S2 = sh(1);
    arms.push([S1, [S1[0] - 12 * u, S1[1] + 12 * u], [tcx - 20 * u, S1[1] - 12 * u + pour * 0.4]]);
    arms.push([S2, [S2[0] + 14 * u, S2[1] + 24 * u], [tcx + 22 * u, S2[1] + 30 * u - pour * 0.4]]);
  } else if (prop === "tawa" || prop === "closed_board" || prop === "blue_bucket") {
    const S1 = sh(-1), S2 = sh(1);
    arms.push([S1, [S1[0] - 6 * u, S1[1] + 20 * u], [tcx + 12 * u, S1[1] + 18 * u]]);
    arms.push([S2, [S2[0] + 16 * u, S2[1] + 16 * u], [tcx + 28 * u, S2[1] + 16 * u]]);
  } else {
    arms.push(hangArm(-1, -sw), hangArm(1, sw));
  }

  for (const a of arms) {
    p.stroke(curve(a[0], a[1], a[2]), 5.4 * u, INK);
    p.dot(a[2][0], a[2][1], 5.6 * u, INK);
  }

  // Torso & Costume
  const shirtCol = expr === "charred" ? shade(outfit.shirt, 0.45) : outfit.shirt;
  p.gradFill(tp, shirtCol, mul(shirtCol, SH_CLOTH), light);
  p.clip(tp, () => {
    if (outfit.bottomType === "mundu" || outfit.bottomType === "lungi" || outfit.bottomType === "saree") {
      const wrapY = torsoBot - 0.36 * HH;
      const botFill = expr === "charred" ? shade(outfit.bottom, 0.45) : outfit.bottom;
      p.poly([[tcx - 1.3 * T.a, wrapY], [tcx + 1.3 * T.a, wrapY], [tcx + 1.3 * T.a, torsoBot + 20], [tcx - 1.3 * T.a, torsoBot + 20]], botFill, 0);
      p.stroke([[tcx - 1.2 * T.a, wrapY], [tcx + 1.2 * T.a, wrapY]], 3.2 * u, INK);
      if (outfit.kasavu) {
        p.poly([[tcx - 1.3 * T.a, torsoBot - 0.08 * HH], [tcx + 1.3 * T.a, torsoBot - 0.08 * HH], [tcx + 1.3 * T.a, torsoBot + 5], [tcx - 1.3 * T.a, torsoBot + 5]], outfit.kasavu, 0);
      }
      if (outfit.bottomType === "lungi") {
        for (let sx = -3; sx <= 3; sx++) {
          p.stroke([[tcx + sx * 10 * u, wrapY], [tcx + sx * 10 * u, torsoBot + 10]], 1.8 * u, shade(botFill, 0.72));
        }
      }
    }
    if (outfit.thorthu) {
      p.band([[tcx - 0.55 * T.a, chin - 0.08 * HH], [tcx - 0.2 * T.a, torsoBot - 0.25 * HH]], outfit.thorthu, 11 * u, 2.2 * u);
      p.stroke([[tcx - 0.36 * T.a, torsoBot - 0.3 * HH], [tcx - 0.06 * T.a, torsoBot - 0.3 * HH]], 2.8 * u, "#C4332B");
    }
    if (outfit.goldChain) {
      p.arc(tcx, chin + 4 * u, 16 * u, 16 * u, 20, 160, 4.4 * u, "#FFD147");
    }
  });
  p.inkRing(tp, ow, thick);

  // Held Props in hand
  const [hx, hy] = arms[1][2];
  if (prop === "chaya_pour") {
    const [lx, ly] = arms[0][2];
    // Upper steel tumbler pouring parabolic meter-chaya ribbon to lower tumbler!
    p.poly([[lx - 7 * u, ly - 12 * u], [lx + 7 * u, ly - 12 * u], [lx + 5 * u, ly + 8 * u], [lx - 5 * u, ly + 8 * u]], "#CFD6DE", 2.4 * u);
    p.poly([[hx - 7 * u, hy - 12 * u], [hx + 7 * u, hy - 12 * u], [hx + 5 * u, hy + 8 * u], [hx - 5 * u, hy + 8 * u]], "#CFD6DE", 2.4 * u);
    p.stroke(curve([lx + 4 * u, ly - 4 * u], [(lx + hx) * 0.5 + 8 * u, (ly + hy) * 0.5], [hx, hy - 8 * u]), 4.2 * u, "#D48844");
    p.stroke(curve([lx + 4 * u, ly - 4 * u], [(lx + hx) * 0.5 + 8 * u, (ly + hy) * 0.5], [hx, hy - 8 * u]), 1.6 * u, "#FFF3D4");
  } else if (prop === "chaya_cup") {
    p.poly([[hx - 7 * u, hy - 16 * u], [hx + 7 * u, hy - 16 * u], [hx + 5 * u, hy + 4 * u], [hx - 5 * u, hy + 4 * u]], "#D48844", 2.4 * u);
  } else if (prop === "tawa") {
    p.ell(hx + 8 * u, hy, 26 * u, 6.5 * u, "#3E434D", 2.6 * u);
    p.stroke([[hx - 24 * u, hy], [hx - 4 * u, hy]], 4.5 * u, INK);
  } else if (prop === "water_bottle") {
    p.poly([[hx - 6 * u, hy - 20 * u], [hx + 6 * u, hy - 20 * u], [hx + 6 * u, hy + 6 * u], [hx - 6 * u, hy + 6 * u]], "#72D0FF", 2.4 * u);
    p.poly([[hx - 3 * u, hy - 25 * u], [hx + 3 * u, hy - 25 * u], [hx + 3 * u, hy - 20 * u], [hx - 3 * u, hy - 20 * u]], "#2563EB", 2 * u);
  } else if (prop === "blue_bucket") {
    p.poly([[hx - 18 * u, hy - 8 * u], [hx + 18 * u, hy - 8 * u], [hx + 14 * u, hy + 26 * u], [hx - 14 * u, hy + 26 * u]], "#2176D2", 2.8 * u);
    p.arc(hx, hy - 8 * u, 16 * u, 10 * u, 190, 350, 2.8 * u, INK);
  } else if (prop === "closed_board") {
    p.poly([[hx - 32 * u, hy - 20 * u], [hx + 32 * u, hy - 20 * u], [hx + 32 * u, hy + 16 * u], [hx - 32 * u, hy + 16 * u]], "#F5E7C6", 3.0 * u);
    p.poly([[hx - 28 * u, hy - 14 * u], [hx + 28 * u, hy - 14 * u], [hx + 28 * u, hy + 10 * u], [hx - 28 * u, hy + 10 * u]], "#C62828", 0);
    g.save();
    const [tx, ty] = [hx, hy + 2 * u];
    g.fillStyle = "#FFFFFF";
    g.font = `900 ${Math.round(13 * u)}px Arial, sans-serif`;
    g.textAlign = "center";
    g.fillText("CLOSED", tx, ty);
    g.restore();
  } else if (prop === "thorthu_wave") {
    const wv = Math.sin(f * 0.25) * 10 * u;
    p.poly([[hx, hy], [hx + 28 * u, hy - 12 * u + wv], [hx + 34 * u, hy + 8 * u + wv], [hx + 4 * u, hy + 16 * u]], "#FAF6EE", 2.6 * u);
    p.stroke([[hx + 20 * u, hy - 4 * u + wv], [hx + 25 * u, hy + 10 * u + wv]], 3 * u, "#D63A32");
  } else if (prop === "pazhampori") {
    p.ell(hx + 2 * u, hy - 4 * u, 18 * u, 9 * u, "#F2B632", 2.8 * u, 0, 360, -20);
  } else if (prop === "cloth_wipe") {
    p.poly([[hx - 10 * u, hy - 4 * u], [hx + 12 * u, hy - 6 * u], [hx + 14 * u, hy + 10 * u], [hx - 8 * u, hy + 12 * u]], "#EFE5D2", 2.4 * u);
  }

  // 3. Bean Head
  const Ah = A + headTiltDeg;
  const [cpx, cpy] = rotAbout([300, chin], rad(A), [300, hipY]);
  p.rot = Ah ? [rad(Ah), 300, chin, cpx - 300, cpy - chin] : null;

  const faceBg = expr === "purple_rage" ? PURPLE_RAGE : expr === "charred" ? SOOT_FACE : FACE_WHITE;
  const faceShade = expr === "purple_rage" ? "#471273" : expr === "charred" ? "#332C34" : mul(FACE_WHITE, SH_SKIN);
  const hp = blobPts(300, hc, H);
  p.shadedFill(hp, faceBg, faceShade, light, H.a);
  p.inkRing(hp, ow, thick);

  // Hair cap
  if (outfit.hair) {
    const crown = hc - H.b;
    const cut = crown + 0.34 * HH;
    const arc = hp.filter(([, y]) => y < cut);
    if (arc.length >= 3) {
      p.shadedFill(arc, outfit.hair, shade(outfit.hair, 0.72), light, H.a, 0.35);
      p.poly(arc, null, ow * 0.85);
    }
    if (outfit.hairStyle === "bun") {
      p.ell(300 - 42 * u * (facing || 1), hc - 20 * u, 16 * u, 16 * u, outfit.hair, ow * 0.75);
    }
    if (expr === "charred") {
      // Comic frizzy scorched hair spikes + smoke wisp
      for (const sx of [-28, -10, 12, 30]) {
        p.stroke([[300 + sx * u, crown + 6 * u], [300 + sx * 1.3 * u, crown - 18 * u]], 3.6 * u, INK);
      }
      const sm = Math.sin(f * 0.14) * 6 * u;
      p.ell(300 + sm, crown - 34 * u, 14 * u, 9 * u, "#D4D2D8", 2.2 * u);
      p.ell(300 - sm, crown - 52 * u, 18 * u, 11 * u, "#E2E0E6", 2.0 * u);
    }
  }

  // Sunglasses perched on Shaji's forehead!
  if (outfit.shadesOnHead && expr !== "charred") {
    const sy = hc - 28 * u;
    const fx = 300 + 6 * u * facing;
    for (const s of [-1, 1]) {
      p.poly([[fx + s * 13 * u - 10 * u, sy - 6 * u], [fx + s * 13 * u + 10 * u, sy - 6 * u], [fx + s * 13 * u + 8 * u, sy + 5 * u], [fx + s * 13 * u - 8 * u, sy + 5 * u]], "#181822", 2.2 * u);
    }
  }

  if (expr === "purple_rage") {
    for (const s of [-1, 1]) {
      const sx = 300 + s * (H.a + 14 * u);
      const sy = hc - 10 * u;
      p.ell(sx + s * 14 * u, sy - 8 * u, 14 * u, 10 * u, "#FFFFFF", 2.4 * u);
      p.ell(sx + s * 32 * u, sy - 18 * u, 18 * u, 13 * u, "#FFFFFF", 2.4 * u);
    }
  }

  // Eyes + Brows
  const F = FACE[expr];
  const fx = 300 + 6 * u * facing;
  const ex = 13 * u;
  const ey = hc;
  for (const side of [-1, 1]) {
    const x = fx + side * ex;
    const k: EyeK = blink && F.eye[0] !== "happy" && F.eye[0] !== "squeeze" && F.eye[0] !== "shock" ? "dash" : F.eye[side > 0 ? 1 : 0];
    drawEye(p, k, x, ey, u, side, look);
    const [dI, dO] = F.brow;
    const by = ey - 19 * u;
    if (k === "shock") p.arc(x, by - 5 * u, 9 * u, 3 * u, 200, 340, 4 * u);
    else taper(p, [x - side * 8.5 * u, by + dI * u], [x + side * 8.5 * u, by + dO * u], 5 * u, 2.5 * u);
  }

  const mx = 300 + 7 * u * facing;
  const my = hc + 20 * u;
  drawMouth(p, F.mouth, mx, my, u, mouthOpen);

  if (outfit.moustache) {
    for (const s of [-1, 1]) {
      taper(p, [mx + s * 1.5 * u, hc + 12 * u], [mx + s * 16 * u, hc + 15 * u], 4.8 * u, 1.8 * u, outfit.moustache);
    }
  }
  if (expr === "nervous" || expr === "purple_rage") {
    p.ell(300 + 38 * u * (facing || 1), hc - 22 * u, 3.5 * u, 6 * u, "#8FD4FF", 2 * u);
  }

  p.rot = null;
  return canvas;
}

/** Tiny background Kerala street cat on the laterite wall — calm until fireball puffs its tail! */
export function drawStreetCatCanvas(shocked: boolean): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const g = c.getContext("2d")!;
  const p = new Pen(g);

  // Tail
  if (shocked) {
    p.stroke([[95, 195], [52, 130], [58, 72]], 18, "#E89B42");
    p.stroke([[95, 195], [52, 130], [58, 72]], 5, INK);
  } else {
    p.stroke(curve([92, 205], [50, 190], [64, 150]), 10, "#E89B42");
  }
  // Body & Head
  p.ell(128, 175, 42, 46, "#E89B42", 7);
  p.ell(138, 112, 34, 30, "#E89B42", 7);
  // Ears
  p.poly([[112, 92], [116, 62], [132, 84]], "#E89B42", 6);
  p.poly([[144, 84], [160, 62], [164, 92]], "#E89B42", 6);
  // Eyes
  if (shocked) {
    p.ell(128, 110, 9, 9, WHITE, 3);
    p.ell(150, 110, 9, 9, WHITE, 3);
    p.dot(128, 110, 3.5, INK);
    p.dot(150, 110, 3.5, INK);
    p.ell(139, 127, 6, 8, MOUTH, 3);
  } else {
    p.arc(128, 112, 6, 4, 200, 340, 4);
    p.arc(150, 112, 6, 4, 200, 340, 4);
    p.dot(139, 122, 3.5, "#D96B78");
  }
  return c;
}
