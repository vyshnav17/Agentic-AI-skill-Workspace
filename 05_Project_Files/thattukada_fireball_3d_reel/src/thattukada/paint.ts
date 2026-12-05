// Procedural HD Canvas2D textures for midnight Kochi Thattukada world (painted seams, wet road sheen, signs).
import * as THREE from "three";

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!];
}

function toTex(c: HTMLCanvasElement, rx = 1, ry = 1): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.anisotropy = 4;
  return t;
}

export function wetRoadTexture(rx = 8, ry = 2): THREE.CanvasTexture {
  const [c, g] = makeCanvas(512, 512);
  g.fillStyle = "#3E3B4A";
  g.fillRect(0, 0, 512, 512);
  // Subtle damp puddle sheen patches + painted road dashes
  for (let i = 0; i < 18; i++) {
    const x = (i * 97) % 512;
    const y = (i * 157) % 512;
    const gr = g.createRadialGradient(x, y, 8, x, y, 72);
    gr.addColorStop(0, "rgba(115, 130, 175, 0.28)");
    gr.addColorStop(1, "rgba(62, 59, 74, 0.0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 512, 512);
  }
  // Center dashed white road line
  g.fillStyle = "#DFDBD0";
  g.fillRect(40, 246, 170, 20);
  g.fillRect(290, 246, 170, 20);
  g.strokeStyle = "#1E1A26";
  g.lineWidth = 3;
  g.strokeRect(40, 246, 170, 20);
  g.strokeRect(290, 246, 170, 20);
  return toTex(c, rx, ry);
}

export function pavementTexture(rx = 10, ry = 10): THREE.CanvasTexture {
  const [c, g] = makeCanvas(512, 512);
  g.fillStyle = "#6F5D56";
  g.fillRect(0, 0, 512, 512);
  const cols = 4, rows = 4;
  const cw = 512 / cols, ch = 512 / rows;
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const shade = ((r + col) % 2 === 0) ? "#7A665E" : "#6A5851";
      g.fillStyle = shade;
      g.fillRect(col * cw + 3, r * ch + 3, cw - 6, ch - 6);
      g.strokeStyle = "#2A212B";
      g.lineWidth = 4;
      g.strokeRect(col * cw + 2, r * ch + 2, cw - 4, ch - 4);
    }
  }
  return toTex(c, rx, ry);
}

export function lateriteWallTexture(rx = 6, ry = 1.5): THREE.CanvasTexture {
  const [c, g] = makeCanvas(512, 512);
  g.fillStyle = "#3A262B";
  g.fillRect(0, 0, 512, 512);
  const rows = 4, cols = 2;
  const rh = 512 / rows, cw = 512 / cols;
  const shades = ["#9B4736", "#8B3E2F", "#A64F3C", "#7E3629"];
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw / 2);
    for (let col = -1; col <= cols; col++) {
      const x = col * cw + off;
      const y = r * rh;
      g.fillStyle = shades[(r * 3 + col + 4) % shades.length];
      g.fillRect(x + 4, y + 4, cw - 8, rh - 8);
      g.strokeStyle = "#261A22";
      g.lineWidth = 5;
      g.strokeRect(x + 2, y + 2, cw - 4, rh - 4);
    }
  }
  return toTex(c, rx, ry);
}

export function woodPlankTexture(rx = 2, ry = 1, base = "#8F5A36"): THREE.CanvasTexture {
  const [c, g] = makeCanvas(512, 512);
  g.fillStyle = base;
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 6; i++) {
    const y = (i * 512) / 6;
    g.fillStyle = i % 2 === 0 ? "rgba(255,220,175,0.08)" : "rgba(20,10,18,0.12)";
    g.fillRect(0, y, 512, 512 / 6);
    g.fillStyle = "#1E1622";
    g.fillRect(0, y, 512, 5);
    // Rivet dots for RicksClips-style foreground wipe posts!
    g.beginPath();
    g.arc(36, y + 42, 6, 0, Math.PI * 2);
    g.arc(476, y + 42, 6, 0, Math.PI * 2);
    g.fill();
  }
  return toTex(c, rx, ry);
}

export function tinRoofTexture(rx = 4, ry = 2, base = "#356594"): THREE.CanvasTexture {
  const [c, g] = makeCanvas(512, 512);
  g.fillStyle = base;
  g.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 32) {
    g.fillStyle = "rgba(255,255,255,0.12)";
    g.fillRect(x, 0, 14, 512);
    g.fillStyle = "rgba(18,14,28,0.34)";
    g.fillRect(x + 14, 0, 18, 512);
  }
  return toTex(c, rx, ry);
}

export function signBoardTexture(
  title: string,
  sub: string,
  bg: string,
  fg: string,
  border: string
): THREE.CanvasTexture {
  const [c, g] = makeCanvas(512, 192);
  g.fillStyle = bg;
  g.fillRect(0, 0, 512, 192);
  g.strokeStyle = border;
  g.lineWidth = 10;
  g.strokeRect(8, 8, 496, 176);
  g.fillStyle = fg;
  g.textAlign = "center";
  g.font = "900 44px Arial, sans-serif";
  g.fillText(title, 256, 86);
  g.font = "800 26px Arial, sans-serif";
  g.fillStyle = "#FFF4D2";
  g.fillText(sub, 256, 142);
  return toTex(c, 1, 1);
}

export function glassSnackCaseTexture(): THREE.CanvasTexture {
  const [c, g] = makeCanvas(256, 256);
  g.fillStyle = "rgba(190, 232, 248, 0.35)";
  g.fillRect(0, 0, 256, 256);
  // Shelf
  g.fillStyle = "#A4B2BE";
  g.fillRect(0, 130, 256, 12);
  // Golden pazhampori & vadas stacked inside!
  for (let row = 0; row < 2; row++) {
    const sy = row === 0 ? 112 : 228;
    for (let i = 0; i < 5; i++) {
      g.beginPath();
      g.ellipse(36 + i * 44, sy, 22, 12, -0.25, 0, Math.PI * 2);
      g.fillStyle = row === 0 ? "#F2AF2E" : "#C9752B";
      g.fill();
      g.strokeStyle = "#1B1620";
      g.lineWidth = 4;
      g.stroke();
    }
  }
  g.strokeStyle = "#1B1620";
  g.lineWidth = 8;
  g.strokeRect(4, 4, 248, 248);
  return toTex(c, 1, 1);
}
