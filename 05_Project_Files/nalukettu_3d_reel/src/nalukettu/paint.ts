// Procedural Canvas2D textures with baked dark seam/plank lines, clean saturated albedos, and Kerala diegetic signage.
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

/** Kerala porous red laterite stone (vettukallu) with baked mortar seams */
export function lateriteTexture(rx = 2, ry = 2): THREE.CanvasTexture {
  return makeTex(512, 512, (g, w, h) => {
    g.fillStyle = "#B84935";
    g.fillRect(0, 0, w, h);
    const rows = 8;
    const cols = 4;
    const rh = h / rows;
    const cw = w / cols;
    const tones = ["#B54834", "#C3513A", "#A63F2E", "#CC5A40"];
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const x = c * cw + off;
        const y = r * rh;
        g.fillStyle = tones[(r * 3 + c + 4) % tones.length];
        g.fillRect(x + 3, y + 3, cw - 6, rh - 6);
        // Subtle porous laterite pits (stylized clean dots)
        g.fillStyle = "#7D2C20";
        for (let p = 0; p < 5; p++) {
          const px = x + 12 + ((p * 31 + r * 17) % (cw - 24));
          const py = y + 10 + ((p * 19 + c * 23) % (rh - 20));
          g.beginPath();
          g.arc(px, py, 2.5 + (p % 2), 0, Math.PI * 2);
          g.fill();
        }
      }
    }
    // Baked dark mortar seams
    g.strokeStyle = "#3E1B16";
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
  }, rx, ry, `laterite_${rx}_${ry}`);
}
export function clayTileTexture(rx = 3, ry = 3): THREE.CanvasTexture {
  return makeTex(512, 512, (g, w, h) => {
    g.fillStyle = "#C9552E";
    g.fillRect(0, 0, w, h);
    const cols = 8;
    const rows = 8;
    const cw = w / cols;
    const rh = h / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = c * cw;
        const y = r * rh;
        g.fillStyle = (r + c) % 3 === 0 ? "#D46238" : (r + c) % 3 === 1 ? "#BC4C27" : "#C9552E";
        g.fillRect(x + 2, y + 2, cw - 4, rh - 4);
        // Arch groove
        g.fillStyle = "#913217";
        g.fillRect(x + cw * 0.38, y + 4, cw * 0.22, rh - 8);
      }
      g.fillStyle = "#48190E";
      g.fillRect(0, r * rh - 2, w, 5);
    }
    g.strokeStyle = "#48190E";
    g.lineWidth = 4;
    for (let c = 0; c <= cols; c++) {
      g.beginPath();
      g.moveTo(c * cw, 0);
      g.lineTo(c * cw, h);
      g.stroke();
    }
  }, rx, ry);
}

/** Tropical teak/jackwood plank texture with dark seams */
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
      // Clean grain lines
      g.strokeStyle = "#693E20";
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(0, i * ph + ph * 0.38);
      g.bezierCurveTo(w * 0.3, i * ph + ph * 0.3, w * 0.7, i * ph + ph * 0.5, w, i * ph + ph * 0.36);
      g.stroke();
      // Plank seam
      g.fillStyle = "#2E190C";
      g.fillRect(0, i * ph, w, 4);
    }
  }, rx, ry);
}

/** Clean white concrete stucco with subtle architectural joint seams */
export function concreteWallTexture(rx = 2, ry = 2): THREE.CanvasTexture {
  return makeTex(512, 512, (g, w, h) => {
    g.fillStyle = "#EFECE4";
    g.fillRect(0, 0, w, h);
    g.strokeStyle = "#B8B4AC";
    g.lineWidth = 4;
    for (let i = 1; i < 4; i++) {
      g.beginPath();
      g.moveTo(0, (i * h) / 4);
      g.lineTo(w, (i * h) / 4);
      g.stroke();
    }
    for (let i = 1; i < 4; i++) {
      g.beginPath();
      g.moveTo((i * w) / 4, 0);
      g.lineTo((i * w) / 4, h);
      g.stroke();
    }
  }, rx, ry);
}

/** Kerala red earth / courtyard grass-soil tile */
export function lateriteGroundTexture(rx = 8, ry = 8): THREE.CanvasTexture {
  return makeTex(512, 512, (g, w, h) => {
    g.fillStyle = "#B87A4E";
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) {
      g.fillStyle = i % 2 === 0 ? "#A66A40" : "#C78758";
      const x = ((i * 97) % 460) + 12;
      const y = ((i * 157) % 460) + 12;
      g.beginPath();
      g.ellipse(x, y, 28 + (i % 15), 14 + (i % 9), (i * 0.4) % Math.PI, 0, Math.PI * 2);
      g.fill();
    }
  }, rx, ry);
}

/** Diegetic banner: 4x AC LUXURY */
export function acBannerTexture(): THREE.CanvasTexture {
  return makeTex(1024, 256, (g, w, h) => {
    g.fillStyle = "#183B74";
    g.fillRect(0, 0, w, h);
    g.strokeStyle = "#F5D042";
    g.lineWidth = 14;
    g.strokeRect(10, 10, w - 20, h - 20);
    g.fillStyle = "#F5D042";
    g.font = "900 84px sans-serif";
    g.textAlign = "center";
    g.fillText("4x AC LUXURY", w / 2, 118);
    g.fillStyle = "#FFFFFF";
    g.font = "bold 46px sans-serif";
    g.fillText("MODERN CONCRETE VILLA", w / 2, 194);
  });
}

/** Diegetic calendar prop: APRIL 40°C */
export function aprilCalendarTexture(): THREE.CanvasTexture {
  return makeTex(512, 640, (g, w, h) => {
    g.fillStyle = "#FAF7F0";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#D62E2E";
    g.fillRect(0, 0, w, 150);
    g.fillStyle = "#FFFFFF";
    g.font = "900 76px sans-serif";
    g.textAlign = "center";
    g.fillText("APRIL", w / 2, 104);
    g.fillStyle = "#1B1620";
    g.font = "900 180px sans-serif";
    g.fillText("40°C", w / 2, 390);
    g.fillStyle = "#D62E2E";
    g.font = "bold 44px sans-serif";
    g.fillText("KERALA SUMMER", w / 2, 500);
    g.strokeStyle = "#1B1620";
    g.lineWidth = 12;
    g.strokeRect(6, 6, w - 12, h - 12);
  });
}

/** Diegetic newspaper prop: KERALA HERALD */
export function newspaperTexture(): THREE.CanvasTexture {
  return makeTex(512, 640, (g, w, h) => {
    g.fillStyle = "#EBE3D0";
    g.fillRect(0, 0, w, h);
    g.strokeStyle = "#1B1620";
    g.lineWidth = 10;
    g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = "#1B1620";
    g.font = "900 44px serif";
    g.textAlign = "center";
    g.fillText("KERALA HERALD", w / 2, 74);
    g.fillRect(28, 92, w - 56, 6);
    g.fillStyle = "#B82828";
    g.font = "900 50px sans-serif";
    g.fillText("AC VILLA WINS!", w / 2, 160);
    g.fillStyle = "#2E6DB4";
    g.fillRect(36, 186, w - 72, 190);
    g.fillStyle = "#FFFFFF";
    g.font = "bold 42px sans-serif";
    g.fillText("4x AC · 18°C COOL", w / 2, 294);
    g.fillStyle = "#4A433B";
    for (let y = 415; y < 590; y += 26) {
      g.fillRect(36, y, w - 72, 12);
    }
  });
}

/** KSEB 240V electric pole warning plate + OFF display */
export function ksebSignTexture(): THREE.CanvasTexture {
  return makeTex(512, 256, (g, w, h) => {
    g.fillStyle = "#F5B81D";
    g.fillRect(0, 0, w, h);
    g.strokeStyle = "#1B1620";
    g.lineWidth = 14;
    g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = "#D62020";
    g.font = "900 72px sans-serif";
    g.textAlign = "center";
    g.fillText("KSEB 240V", w / 2, 110);
    g.fillStyle = "#1B1620";
    g.font = "900 54px sans-serif";
    g.fillText("POWER CUT!", w / 2, 192);
  });
}

export function acOffPanelTexture(): THREE.CanvasTexture {
  return makeTex(512, 256, (g, w, h) => {
    g.fillStyle = "#181822";
    g.fillRect(0, 0, w, h);
    g.strokeStyle = "#FF3B30";
    g.lineWidth = 14;
    g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = "#FF3B30";
    g.font = "900 84px sans-serif";
    g.textAlign = "center";
    g.fillText("4x AC: OFF", w / 2, 120);
    g.fillStyle = "#FFB36B";
    g.font = "bold 48px sans-serif";
    g.fillText("NO CURRENT · 42°C", w / 2, 198);
  });
}
