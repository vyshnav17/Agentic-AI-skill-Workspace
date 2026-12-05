// Procedural Canvas2D textures with baked dark seam/plank lines, clean saturated albedos, and ancient Indian diegetic signage.
import * as THREE from "three";

const TEX_CACHE = new Map<string, THREE.CanvasTexture>();

function makeTex(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  repeatX = 1,
  repeatY = 1,
  cacheKey?: string
): THREE.CanvasTexture {
  if (cacheKey && TEX_CACHE.has(cacheKey)) return TEX_CACHE.get(cacheKey)!;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  draw(ctx, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeatX, repeatY);
  t.anisotropy = 4;
  if (cacheKey) TEX_CACHE.set(cacheKey, t);
  return t;
}

/** Warm ancient Indian carved sandstone blocks with dark mortar seams */
export function sandstoneTexture(rx = 2, ry = 2): THREE.CanvasTexture {
  return makeTex(512, 512, (g, w, h) => {
    g.fillStyle = "#D4A373";
    g.fillRect(0, 0, w, h);
    const rows = 8;
    const cols = 4;
    const rh = h / rows;
    const cw = w / cols;
    const tones = ["#D4A373", "#DEAE7E", "#C69362", "#E2B688"];
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const x = c * cw + off;
        const y = r * rh;
        g.fillStyle = tones[(r * 3 + c + 4) % tones.length];
        g.fillRect(x + 3, y + 3, cw - 6, rh - 6);
      }
    }
    g.strokeStyle = "#4A2E1E";
    g.lineWidth = 5;
    for (let r = 0; r <= rows; r++) {
      const y = r * rh;
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(w, y);
      g.stroke();
      const off = (r % 2) * (cw * 0.5);
      for (let c = 0; c <= cols; c++) {
        const x = (c * cw + off) % w;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x, y + rh);
        g.stroke();
      }
    }
  }, rx, ry, `sandstone_${rx}_${ry}`);
}

/** Courtyard terracotta stone tiles */
export function courtyardTileTexture(rx = 10, ry = 10): THREE.CanvasTexture {
  return makeTex(512, 512, (g, w, h) => {
    g.fillStyle = "#BC8258";
    g.fillRect(0, 0, w, h);
    const cols = 4;
    const rows = 4;
    const cw = w / cols;
    const rh = h / rows;
    const tones = ["#BC8258", "#C88E63", "#AE744B", "#C0865B"];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        g.fillStyle = tones[(r * 5 + c * 3) % tones.length];
        g.fillRect(c * cw + 3, r * rh + 3, cw - 6, rh - 6);
      }
    }
    g.strokeStyle = "#482B1D";
    g.lineWidth = 5;
    for (let i = 0; i <= cols; i++) {
      g.beginPath();
      g.moveTo(i * cw, 0);
      g.lineTo(i * cw, h);
      g.stroke();
      g.beginPath();
      g.moveTo(0, i * rh);
      g.lineTo(w, i * rh);
      g.stroke();
    }
  }, rx, ry, `ctile_${rx}_${ry}`);
}

/** Teak workbench wood plank texture */
export function woodPlankTexture(rx = 2, ry = 2): THREE.CanvasTexture {
  return makeTex(512, 512, (g, w, h) => {
    g.fillStyle = "#8C5832";
    g.fillRect(0, 0, w, h);
    const planks = 8;
    const ph = h / planks;
    const shades = ["#8C5832", "#9A6239", "#7C4C29", "#915B34"];
    for (let i = 0; i < planks; i++) {
      g.fillStyle = shades[i % shades.length];
      g.fillRect(0, i * ph + 2, w, ph - 4);
      g.strokeStyle = "#693E20";
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(0, i * ph + ph * 0.38);
      g.bezierCurveTo(w * 0.3, i * ph + ph * 0.3, w * 0.7, i * ph + ph * 0.5, w, i * ph + ph * 0.36);
      g.stroke();
      g.fillStyle = "#2E190C";
      g.fillRect(0, i * ph, w, 4);
    }
  }, rx, ry, `wood_${rx}_${ry}`);
}

/** Wet green banana leaf texture with translucent ribs & water droplets */
export function wetLeafTexture(): THREE.CanvasTexture {
  return makeTex(512, 512, (g, w, h) => {
    g.fillStyle = "#4AA344";
    g.fillRect(0, 0, w, h);
    // Midrib
    g.fillStyle = "#88D16B";
    g.fillRect(w * 0.48, 0, w * 0.04, h);
    // Diagonal veins
    g.strokeStyle = "#367E32";
    g.lineWidth = 4;
    for (let y = 24; y < h; y += 36) {
      g.beginPath();
      g.moveTo(w * 0.5, y);
      g.lineTo(0, y - 34);
      g.moveTo(w * 0.5, y);
      g.lineTo(w, y - 34);
      g.stroke();
    }
    // Glistening water drops
    for (let i = 0; i < 24; i++) {
      const dx = 40 + ((i * 113) % (w - 80));
      const dy = 40 + ((i * 179) % (h - 80));
      const r = 6 + (i % 7);
      g.fillStyle = "rgba(210, 250, 255, 0.75)";
      g.beginPath();
      g.arc(dx, dy, r, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#FFFFFF";
      g.beginPath();
      g.arc(dx - r * 0.3, dy - r * 0.3, r * 0.3, 0, Math.PI * 2);
      g.fill();
    }
  }, 1, 1, "wet_leaf");
}

/** Painted clay ant jar texture with tiny ant motif */
export function clayJarTexture(): THREE.CanvasTexture {
  return makeTex(512, 256, (g, w, h) => {
    g.fillStyle = "#B85B38";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#E8C89B";
    g.fillRect(0, 36, w, 24);
    g.fillRect(0, h - 52, w, 20);
    g.strokeStyle = "#1B1620";
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(0, 36);
    g.lineTo(w, 36);
    g.moveTo(0, 60);
    g.lineTo(w, 60);
    g.stroke();
    // Stylized ant emblem on jar belly
    for (let x = 85; x < w; x += 170) {
      g.fillStyle = "#1B1620";
      g.beginPath();
      g.ellipse(x - 16, 128, 12, 8, 0, 0, Math.PI * 2);
      g.ellipse(x, 128, 9, 7, 0, 0, Math.PI * 2);
      g.ellipse(x + 18, 128, 15, 10, 0, 0, Math.PI * 2);
      g.fill();
    }
  }, 1, 1, "clay_jar");
}

/** Diegetic slate placard: 600 BCE · NO ANESTHESIA */
export function slateSignTexture(): THREE.CanvasTexture {
  return makeTex(512, 256, (g, w, h) => {
    g.fillStyle = "#2F3545";
    g.fillRect(0, 0, w, h);
    g.strokeStyle = "#E2A62B";
    g.lineWidth = 12;
    g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = "#F6D794";
    g.font = "900 74px sans-serif";
    g.textAlign = "center";
    g.fillText("600 BCE", w / 2, 106);
    g.fillStyle = "#FFFFFF";
    g.font = "bold 44px sans-serif";
    g.fillText("NO ANESTHESIA", w / 2, 186);
  }, 1, 1, "slate_600bce");
}

/** Diegetic royal scroll banner: ROYAL COURT · THREAD WINS */
export function royalBannerTexture(): THREE.CanvasTexture {
  return makeTex(1024, 256, (g, w, h) => {
    g.fillStyle = "#6E1E42";
    g.fillRect(0, 0, w, h);
    g.strokeStyle = "#F5D042";
    g.lineWidth = 14;
    g.strokeRect(10, 10, w - 20, h - 20);
    g.fillStyle = "#F5D042";
    g.font = "900 76px sans-serif";
    g.textAlign = "center";
    g.fillText("THREAD STITCH: FAST!", w / 2, 118);
    g.fillStyle = "#FFFFFF";
    g.font = "bold 44px sans-serif";
    g.fillText("ROYAL PHYSICIAN WINS", w / 2, 192);
  }, 1, 1, "royal_banner");
}

/** Beat 3 X-ray lab blueprint grid */
export function xrayGridTexture(rx = 6, ry = 6): THREE.CanvasTexture {
  return makeTex(512, 512, (g, w, h) => {
    g.fillStyle = "#2A3692";
    g.fillRect(0, 0, w, h);
    g.strokeStyle = "rgba(105, 230, 255, 0.28)";
    g.lineWidth = 3;
    for (let i = 0; i <= 8; i++) {
      const p = (i * w) / 8;
      g.beginPath();
      g.moveTo(p, 0);
      g.lineTo(p, h);
      g.stroke();
      g.beginPath();
      g.moveTo(0, p);
      g.lineTo(w, p);
      g.stroke();
    }
  }, rx, ry, `xray_grid_${rx}_${ry}`);
}

/** Diegetic X-Ray label badge */
export function xrayBadgeTexture(title: string, sub: string): THREE.CanvasTexture {
  return makeTex(512, 192, (g, w, h) => {
    g.fillStyle = "#182268";
    g.fillRect(0, 0, w, h);
    g.strokeStyle = "#4CE8FF";
    g.lineWidth = 10;
    g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = "#4CE8FF";
    g.font = "900 40px sans-serif";
    g.textAlign = "center";
    g.fillText(title, w / 2, 82);
    g.fillStyle = "#FFD54F";
    g.font = "bold 32px sans-serif";
    g.fillText(sub, w / 2, 142);
  }, 1, 1, `xbadge_${title}_${sub}`);
}
