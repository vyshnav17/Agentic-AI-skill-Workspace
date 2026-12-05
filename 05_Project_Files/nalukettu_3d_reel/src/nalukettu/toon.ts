// 2D Bean-Head Kerala Cast & Diegetic 2D Gags on 600x1000 design canvas (soles at y = 975).
// Matches @RicksClips3000: h/w=0.94 bean head, off-white #F5F3EE face (no blush), dot eyes 0.26W apart,
// 13 swappable expressions (incl. purple_rage with cartoon ear steam), thick #1B1620 ink outline, stick limbs,
// and Kerala costume details (mundu + kasavu border, thorthu, lungi, kurta, modern contractor polo & shades).
export const INK = "#1B1620";
export const FACE_WHITE = "#F5F3EE";
export const PURPLE_RAGE = "#6B21A8";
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
  | "pained";

export type RoleStyle = "ashari" | "contractor" | "villager1" | "villager2" | "villager3" | "villager4" | "villager5";
export type PropKind = null | "saw" | "stone" | "drink" | "chaya";

export type Outfit = {
  role: RoleStyle;
  shirt: string;
  bottom: string;
  bottomType: "mundu" | "lungi" | "pants" | "saree";
  kasavu?: string;
  thorthu?: string;
  shoes: string;
  hair?: string;
  hairStyle?: "short" | "bald_fringe" | "bun" | "cap";
  moustache?: string;
  shades?: boolean;
  stout?: boolean;
};

export const OUTFITS: Record<RoleStyle, Outfit> = {
  ashari: {
    role: "ashari",
    shirt: "#F5F1E6",
    bottom: "#F8F5EC",
    bottomType: "mundu",
    kasavu: "#E2A62B",
    thorthu: "#EFE5D2",
    shoes: "#4A3222",
    hair: "#241E26",
    hairStyle: "short",
    moustache: "#241E26",
  },
  contractor: {
    role: "contractor",
    shirt: "#1D4E89",
    bottom: "#232936",
    bottomType: "pants",
    shoes: "#16161C",
    hair: "#1E1924",
    hairStyle: "short",
    moustache: "#2A2128",
    shades: true,
    stout: true,
  },
  villager1: {
    role: "villager1",
    shirt: "#D97724",
    bottom: "#2C5E4F",
    bottomType: "lungi",
    shoes: "#3E2A1E",
    hair: "#1E1924",
    hairStyle: "short",
    moustache: "#241E26",
  },
  villager2: {
    role: "villager2",
    shirt: "#B83B4B",
    bottom: "#F4EFE2",
    bottomType: "saree",
    kasavu: "#E5AF32",
    shoes: "#4A3222",
    hair: "#1A161E",
    hairStyle: "bun",
  },
  villager3: {
    role: "villager3",
    shirt: "#3A7CA5",
    bottom: "#7A3B2E",
    bottomType: "lungi",
    shoes: "#38261B",
    hair: "#2B242D",
    hairStyle: "bald_fringe",
    moustache: "#38303A",
    stout: true,
  },
  villager4: {
    role: "villager4",
    shirt: "#5A8F49",
    bottom: "#2D3340",
    bottomType: "pants",
    shoes: "#1B1620",
    hair: "#1E1924",
    hairStyle: "short",
  },
  villager5: {
    role: "villager5",
    shirt: "#C94C6A",
    bottom: "#F2E2BA",
    bottomType: "saree",
    kasavu: "#C94C6A",
    shoes: "#4A3222",
    hair: "#1A161E",
    hairStyle: "bun",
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
    const a = rad(a0 + ((a1 - a0) * i) / n);
    const x = rx * Math.cos(a), y = ry * Math.sin(a);
    pts.push([cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)]);
  }
  return pts;
}

class Pen {
  g: CanvasRenderingContext2D;
  ol = 12;
  rot: number[] | null = null;
  constructor(g: CanvasRenderingContext2D) {
    this.g = g;
  }
  P(x: number, y: number): P2 {
    if (!this.rot) return [x, y];
    const [a, cx, cy, dx = 0, dy = 0] = this.rot;
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s + dx, cy + (x - cx) * s + (y - cy) * c + dy];
  }
  path(pts: P2[], close: boolean) {
    const g = this.g;
    g.beginPath();
    pts.forEach((p, i) => {
      const [x, y] = this.P(p[0], p[1]);
      if (i) g.lineTo(x, y);
      else g.moveTo(x, y);
    });
    if (close) g.closePath();
  }
  poly(pts: P2[], fill: string | null, ol?: number) {
    const g = this.g, w = ol ?? this.ol;
    this.path(pts, true);
    if (fill) {
      g.fillStyle = fill;
      g.fill();
    }
    if (w) {
      g.lineWidth = w;
      g.strokeStyle = INK;
      g.lineJoin = "round";
      g.stroke();
    }
  }
  ell(cx: number, cy: number, rx: number, ry: number, fill: string | null, ol?: number, a0 = 0, a1 = 360, rot = 0) {
    this.poly(ellPts(cx, cy, rx, ry, a0, a1, rot), fill, ol);
  }
  stroke(pts: P2[], w: number, fill = INK) {
    const g = this.g;
    g.lineCap = "round";
    g.lineJoin = "round";
    this.path(pts, false);
    g.strokeStyle = fill;
    g.lineWidth = w;
    g.stroke();
  }
  arc(cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, w: number, fill = INK) {
    const pts: P2[] = [];
    for (let i = 0; i <= 24; i++) {
      pts.push([cx + rx * Math.cos(rad(a0 + ((a1 - a0) * i) / 24)), cy + ry * Math.sin(rad(a0 + ((a1 - a0) * i) / 24))]);
    }
    this.stroke(pts, w, fill);
  }
  dot(cx: number, cy: number, r: number, fill = INK) {
    const [x, y] = this.P(cx, cy);
    this.g.beginPath();
    this.g.arc(x, y, r, 0, Math.PI * 2);
    this.g.fillStyle = fill;
    this.g.fill();
  }
  clip(pts: P2[], fn: () => void) {
    const g = this.g;
    g.save();
    this.path(pts, true);
    g.clip();
    fn();
    g.restore();
  }
  shadedFill(pts: P2[], base: string, shadow: string, light: number, R: number, shift = 0.45, r0 = 1.05, r1 = 1.25) {
    const g = this.g, n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const [gx, gy] = this.P(cx + Math.cos(light) * shift * R, cy + Math.sin(light) * shift * R);
    const gr = g.createRadialGradient(gx, gy, 0, gx, gy, r1 * R);
    gr.addColorStop(0, base);
    gr.addColorStop(r0 / r1, base);
    gr.addColorStop(1, shadow);
    this.path(pts, true);
    g.fillStyle = gr;
    g.fill();
  }
  gradFill(pts: P2[], base: string, shadow: string, light: number, flat = 0.22) {
    const g = this.g, dx = Math.cos(light), dy = Math.sin(light), n = pts.length;
    let cx = 0, cy = 0, lo = Infinity, hi = -Infinity;
    for (const [x, y] of pts) {
      cx += x / n; cy += y / n;
      const d = x * dx + y * dy;
      lo = Math.min(lo, d); hi = Math.max(hi, d);
    }
    const dc = cx * dx + cy * dy;
    const [ax, ay] = this.P(cx + dx * (hi - dc), cy + dy * (hi - dc));
    const [bx, by] = this.P(cx + dx * (lo - dc), cy + dy * (lo - dc));
    const gr = g.createLinearGradient(ax, ay, bx, by);
    gr.addColorStop(0, base);
    gr.addColorStop(flat, base);
    gr.addColorStop(1, shadow);
    this.path(pts, true);
    g.fillStyle = gr;
    g.fill();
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
    const g = this.g;
    const trace = (r: P2[]) => {
      r.forEach(([x0, y0], i) => {
        const [x, y] = this.P(x0, y0);
        if (i) g.lineTo(x, y);
        else g.moveTo(x, y);
      });
      g.closePath();
    };
    g.beginPath();
    trace(out);
    trace(inn.reverse());
    g.fillStyle = col;
    g.fill("evenodd");
  }
  band(pts: P2[], fill: string, w: number, rim: number, cap: CanvasLineCap = "butt") {
    const g = this.g;
    g.lineCap = cap;
    g.lineJoin = "round";
    this.path(pts, false);
    g.strokeStyle = INK;
    g.lineWidth = w + 2 * rim;
    g.stroke();
    this.path(pts, false);
    g.strokeStyle = fill;
    g.lineWidth = w;
    g.stroke();
    g.lineCap = "round";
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

// Strict h/w = 0.94 bean head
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

type EyeK = "dot" | "lid" | "squint" | "happy" | "dash" | "squeeze" | "shock" | "shockHalf";
type MouthK = "dash" | "frown" | "smirk" | "smile" | "smileWide" | "grin" | "laugh" | "o" | "O" | "wave" | "teeth";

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
};

function drawEye(p: Pen, kind: EyeK, x: number, ey: number, u: number, side: number, look: number, faceBg: string) {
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
    case "shockHalf":
      p.ell(x, ey, 11 * u, 11 * u, WHITE, 2.8 * u);
      p.dot(lx - side * 1.2 * u, ey + 1.2 * u, 3.3 * u);
      if (kind === "shockHalf") {
        p.ell(x, ey, 11 * u, 11 * u, faceBg, 0, 180, 360);
        p.stroke([[x - 11 * u, ey], [x + 11 * u, ey]], 2.8 * u);
      }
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

function drawMouth(p: Pen, kind: MouthK, mx: number, my: number, u: number) {
  const mw = 4.1 * u;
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
    case "smileWide":
      p.arc(mx, my - 4 * u, 11.5 * u, 6 * u, 15, 165, mw);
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
  mode?: "stand" | "walk" | "sit" | "point" | "saw" | "clap";
  blink?: boolean;
  look?: number;
  facing?: -1 | 0 | 1;
  leanDeg?: number;
  headTiltDeg?: number;
  prop?: PropKind;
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
    seed = 1,
    f = 0,
  } = opts;

  const two = Math.PI * 2;
  const light = rad(-120);
  const thick = Math.atan2(-Math.sin(light) + 0.8, -Math.cos(light));

  // ~3.5 head-heights tall! Head H = 222px (2*111), total = ~775px -> soles at y = 975
  const H = headBlob(seed, 118, facing);
  const W = 2 * H.a;
  const HH = 2 * H.b;
  const u = W / 100;
  const sole = 975;
  const torsoH = 1.1 * HH;
  const legH = 1.4 * HH;
  const tall = (1 + 1.1 + 1.4) * HH;

  // 3-7% walk bob
  const bob = mode === "walk" ? 0.032 * tall * Math.cos(2 * two * phase) : mode === "clap" ? 0.014 * tall * Math.abs(Math.sin(f * 0.35)) : 0;
  const torsoBot = mode === "sit" ? sole - 0.38 * HH : sole - legH + bob;
  const chin = torsoBot - torsoH;
  const hc = chin - H.b;
  const hipY = torsoBot - 0.12 * HH;
  const ow = 5.2 * u;

  // ---- 1. Thin Black Stick Legs ----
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

  // ---- 2. Upper Body (lean 1-7 deg + walk sway) ----
  const sway = mode === "walk" ? 2.2 * Math.sin(two * phase) : 0;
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

  // Arm helper
  const sh = (side: number): P2 => [tcx + side * 0.88 * T.a, chin + 0.14 * HH];
  const sw = mode === "walk" ? Math.sin(two * phase) : 0;
  const hangArm = (side: number, fwd: number): [P2, P2, P2] => {
    const S = sh(side);
    const ex = tcx + side * (1.14 * T.a + 5 * u);
    const hx = ex + side * 3 * u - side * 6 * u * Math.max(0, fwd);
    return [S, [ex, S[1] + 0.46 * HH], [hx, chin + 1.02 * HH - Math.abs(fwd) * 9 * u]];
  };

  const arms: [P2, P2, P2][] = [];
  if (mode === "point") {
    arms.push(hangArm(-1, 0));
    const S = sh(1);
    arms.push([S, [S[0] + 22 * u, S[1] - 6 * u], [S[0] + 44 * u, S[1] - 14 * u]]);
  } else if (mode === "saw") {
    const thrust = Math.sin(f * 0.45) * 16 * u;
    const S1 = sh(-1), S2 = sh(1);
    arms.push([S1, [S1[0] - 8 * u, S1[1] + 22 * u], [tcx + 28 * u + thrust, S1[1] + 34 * u]]);
    arms.push([S2, [S2[0] + 10 * u, S2[1] + 20 * u], [tcx + 34 * u + thrust, S2[1] + 34 * u]]);
  } else if (mode === "clap") {
    const cl = Math.abs(Math.sin(f * 0.55));
    for (const side of [-1, 1]) {
      const S = sh(side);
      arms.push([S, [S[0] + side * 14 * u, S[1] + 18 * u], [tcx + side * (4 + 14 * cl) * u, S[1] + 10 * u]]);
    }
  } else if (prop === "chaya") {
    arms.push(hangArm(-1, 0));
    const S = sh(1);
    arms.push([S, [S[0] + 18 * u, S[1] + 26 * u], [tcx + 16 * u, S[1] + 14 * u]]);
  } else if (prop === "drink") {
    arms.push(hangArm(-1, 0));
    const S = sh(1);
    arms.push([S, [S[0] + 18 * u, S[1] + 26 * u], [tcx + 18 * u, S[1] + 12 * u]]);
  } else {
    arms.push(hangArm(-1, -sw), hangArm(1, sw));
  }

  for (const a of arms) {
    p.stroke(curve(a[0], a[1], a[2]), 5.4 * u, INK);
    p.dot(a[2][0], a[2][1], 5.6 * u, INK);
  }

  // Torso & Kerala Costume Details
  p.gradFill(tp, outfit.shirt, mul(outfit.shirt, SH_CLOTH), light);
  p.clip(tp, () => {
    if (outfit.bottomType === "mundu" || outfit.bottomType === "lungi" || outfit.bottomType === "saree") {
      const wrapY = torsoBot - 0.36 * HH;
      const botFill = outfit.bottom;
      p.poly([[tcx - 1.3 * T.a, wrapY], [tcx + 1.3 * T.a, wrapY], [tcx + 1.3 * T.a, torsoBot + 20], [tcx - 1.3 * T.a, torsoBot + 20]], botFill, 0);
      p.stroke([[tcx - 1.2 * T.a, wrapY], [tcx + 1.2 * T.a, wrapY]], 3.2 * u, INK);
      if (outfit.kasavu) {
        p.poly([[tcx - 1.3 * T.a, torsoBot - 0.08 * HH], [tcx + 1.3 * T.a, torsoBot - 0.08 * HH], [tcx + 1.3 * T.a, torsoBot + 5], [tcx - 1.3 * T.a, torsoBot + 5]], outfit.kasavu, 0);
      }
      if (outfit.bottomType === "lungi") {
        // Lungi check stripes
        for (let sx = -3; sx <= 3; sx++) {
          p.stroke([[tcx + sx * 10 * u, wrapY], [tcx + sx * 10 * u, torsoBot + 10]], 1.8 * u, shade(botFill, 0.72));
        }
      }
    }
    if (outfit.thorthu) {
      // Shoulder thorthu cloth across Ashari's shoulder
      p.band([[tcx - 0.55 * T.a, chin - 0.08 * HH], [tcx - 0.2 * T.a, torsoBot - 0.25 * HH]], outfit.thorthu, 11 * u, 2.2 * u);
      p.stroke([[tcx - 0.36 * T.a, torsoBot - 0.3 * HH], [tcx - 0.06 * T.a, torsoBot - 0.3 * HH]], 2.8 * u, "#C4332B");
    }
    if (outfit.role === "contractor") {
      // Modern Contractor collar + lapel tie/zipper
      p.poly([[tcx - 9 * u, chin], [tcx + 9 * u, chin], [tcx, chin + 14 * u]], "#FFFFFF", 2 * u);
    }
  });
  p.inkRing(tp, ow, thick);

  // Held Props in hand
  const [hx, hy] = arms[1][2];
  if (prop === "saw") {
    p.poly([[hx, hy - 4 * u], [hx + 46 * u, hy + 8 * u], [hx + 42 * u, hy + 20 * u], [hx - 2 * u, hy + 8 * u]], "#C8D0D8", 2.8 * u);
    p.poly([[hx - 10 * u, hy - 6 * u], [hx + 4 * u, hy - 4 * u], [hx + 2 * u, hy + 10 * u], [hx - 12 * u, hy + 8 * u]], "#8C522B", 2.6 * u);
  } else if (prop === "stone") {
    p.poly([[hx - 18 * u, hy - 14 * u], [hx + 18 * u, hy - 14 * u], [hx + 16 * u, hy + 8 * u], [hx - 16 * u, hy + 8 * u]], "#B84935", 2.8 * u);
  } else if (prop === "drink") {
    p.poly([[hx - 8 * u, hy - 22 * u], [hx + 8 * u, hy - 22 * u], [hx + 6 * u, hy + 4 * u], [hx - 6 * u, hy + 4 * u]], "#7FD8F5", 2.6 * u);
    p.stroke([[hx + 2 * u, hy - 20 * u], [hx + 10 * u, hy - 34 * u]], 2.2 * u, "#F24B4B");
  } else if (prop === "chaya") {
    // Classic Kerala glass chaya tumbler
    p.poly([[hx - 8 * u, hy - 18 * u], [hx + 8 * u, hy - 18 * u], [hx + 6 * u, hy + 4 * u], [hx - 6 * u, hy + 4 * u]], "#D48844", 2.6 * u);
    p.poly([[hx - 8 * u, hy - 18 * u], [hx + 8 * u, hy - 18 * u], [hx + 7.5 * u, hy - 13 * u], [hx - 7.5 * u, hy - 13 * u]], "#F5EDE0", 0);
    // Tiny steam wisps
    const st = Math.sin(f * 0.25) * 4 * u;
    p.stroke([[hx - 3 * u, hy - 22 * u], [hx - 5 * u + st, hy - 34 * u]], 2 * u, "#FFFFFF");
    p.stroke([[hx + 3 * u, hy - 24 * u], [hx + 5 * u - st, hy - 36 * u]], 2 * u, "#FFFFFF");
  }

  // ---- 3. Bean Head (h/w = 0.94, #F5F3EE or #6B21A8 purple_rage, zero blush) ----
  const Ah = A + headTiltDeg;
  const [cpx, cpy] = rotAbout([300, chin], rad(A), [300, hipY]);
  p.rot = Ah ? [rad(Ah), 300, chin, cpx - 300, cpy - chin] : null;

  const faceBg = expr === "purple_rage" ? PURPLE_RAGE : FACE_WHITE;
  const faceShade = expr === "purple_rage" ? "#471273" : mul(FACE_WHITE, SH_SKIN);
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
  }

  // Cartoon white steam jets for purple_rage!
  if (expr === "purple_rage") {
    for (const s of [-1, 1]) {
      const sx = 300 + s * (H.a + 14 * u);
      const sy = hc - 10 * u;
      p.ell(sx + s * 14 * u, sy - 8 * u, 14 * u, 10 * u, "#FFFFFF", 2.4 * u);
      p.ell(sx + s * 32 * u, sy - 18 * u, 18 * u, 13 * u, "#FFFFFF", 2.4 * u);
    }
  }

  // Face features (dot eyes 0.26W apart, NO blush)
  const F = FACE[expr];
  const fx = 300 + 6 * u * facing;
  const ex = 13 * u; // 26u = 0.26W apart!
  const ey = hc;

  if (outfit.shades && expr !== "purple_rage" && expr !== "shock") {
    // Contractor shades
    for (const side of [-1, 1]) {
      p.poly(
        [
          [fx + side * ex - 13 * u, ey - 8 * u],
          [fx + side * ex + 13 * u, ey - 8 * u],
          [fx + side * ex + 11 * u, ey + 8 * u],
          [fx + side * ex - 11 * u, ey + 8 * u],
        ],
        "#15151E",
        2.8 * u
      );
    }
    p.stroke([[fx - 4 * u, ey - 4 * u], [fx + 4 * u, ey - 4 * u]], 3 * u, INK);
  } else {
    for (const side of [-1, 1]) {
      const x = fx + side * ex;
      const k: EyeK = blink && F.eye[0] !== "happy" && F.eye[0] !== "squeeze" ? "dash" : F.eye[side > 0 ? 1 : 0];
      drawEye(p, k, x, ey, u, side, look, faceBg);
      const [dI, dO] = F.brow;
      const by = ey - 19 * u;
      if (k === "shock" || k === "shockHalf") p.arc(x, by - 5 * u, 9 * u, 3 * u, 200, 340, 4 * u);
      else taper(p, [x - side * 8.5 * u, by + dI * u], [x + side * 8.5 * u, by + dO * u], 5 * u, 2.5 * u);
    }
  }

  const mx = 300 + 7 * u * facing;
  const my = hc + 20 * u;
  drawMouth(p, F.mouth, mx, my, u);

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

/** Tiny background Kerala crow gag (2D canvas card) */
export function drawCrowCanvas(): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const g = c.getContext("2d")!;
  const p = new Pen(g);
  p.stroke([[112, 185], [108, 224], [96, 228]], 8, INK);
  p.stroke([[144, 185], [148, 224], [160, 228]], 8, INK);
  p.ell(128, 150, 48, 42, "#24222D", 8);
  p.ell(144, 102, 32, 30, "#24222D", 8);
  p.poly([[170, 96], [208, 104], [170, 114]], "#E09B2D", 6);
  p.ell(154, 96, 7, 7, "#FFFFFF", 0);
  p.dot(156, 96, 3.5, INK);
  return c;
}
