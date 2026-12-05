// 2D bean-head Kerala characters (Local Chettan in mundu + Driver Chekkan) on Canvas2D -> Three.js NOINK billboards.
import * as THREE from "three";
import { cardShade } from "./cardshade";

export type Mood = "calm" | "shock" | "panic" | "grin";

function fillAndOutline(ctx: CanvasRenderingContext2D, drawPath: () => void, fill: string, ink: string, lw = 10) {
  drawPath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = ink;
  ctx.lineWidth = lw;
  ctx.stroke();
}

function drawBeanCharacter(opts: {
  shirt: string;
  mundu: string;
  skin: string;
  mustache: boolean;
  shades: boolean;
  mood: Mood;
  handsUp: boolean;
}): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = 600;
  canvas.height = 1000;
  const ctx = canvas.getContext("2d")!;

  const ink = "#241726";
  const cx = 300;
  const headY = 305;

  // Stick legs (thin limbs, soles at y = 975)
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = ink;
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(cx - 38, 720);
  ctx.lineTo(cx - 46, 955);
  ctx.lineTo(cx - 72, 962);
  ctx.moveTo(cx + 38, 720);
  ctx.lineTo(cx + 46, 955);
  ctx.lineTo(cx + 72, 962);
  ctx.stroke();

  // Torso + Mundu
  fillAndOutline(
    ctx,
    () => {
      ctx.beginPath();
      ctx.roundRect(cx - 72, 425, 144, 185, 36);
    },
    opts.shirt,
    ink,
    10
  );
  // Mundu wrap
  fillAndOutline(
    ctx,
    () => {
      ctx.beginPath();
      ctx.roundRect(cx - 70, 585, 140, 150, 20);
    },
    opts.mundu,
    ink,
    10
  );
  // Mundu gold/colored border stripe
  ctx.fillStyle = "#e0a030";
  ctx.fillRect(cx - 64, 705, 128, 14);

  // Arms
  ctx.strokeStyle = ink;
  ctx.lineWidth = 13;
  ctx.beginPath();
  if (opts.handsUp) {
    // Hands on head in panic!
    ctx.moveTo(cx - 68, 455);
    ctx.quadraticCurveTo(cx - 145, 360, cx - 95, 250);
    ctx.moveTo(cx + 68, 455);
    ctx.quadraticCurveTo(cx + 145, 360, cx + 95, 250);
  } else {
    ctx.moveTo(cx - 68, 460);
    ctx.quadraticCurveTo(cx - 115, 540, cx - 88, 610);
    ctx.moveTo(cx + 68, 460);
    ctx.quadraticCurveTo(cx + 115, 540, cx + 88, 610);
  }
  ctx.stroke();

  // Bean Head (h/w = 0.94, plum ink outline)
  fillAndOutline(
    ctx,
    () => {
      ctx.beginPath();
      ctx.ellipse(cx, headY, 114, 107, 0, 0, Math.PI * 2);
    },
    opts.skin,
    ink,
    11
  );

  // Hair cap
  ctx.fillStyle = "#1c1822";
  ctx.beginPath();
  ctx.ellipse(cx, headY - 76, 92, 36, -0.05, Math.PI, Math.PI * 2);
  ctx.fill();

  // Eyes (0.26 W apart)
  if (opts.shades) {
    ctx.fillStyle = "#15151d";
    ctx.strokeStyle = ink;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.roundRect(cx - 82, headY - 32, 68, 42, 12);
    ctx.roundRect(cx + 14, headY - 32, 68, 42, 12);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 14, headY - 14);
    ctx.lineTo(cx + 14, headY - 14);
    ctx.stroke();
  } else {
    const eyeR = opts.mood === "shock" || opts.mood === "panic" ? 20 : 15;
    for (const sx of [-42, 42]) {
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = ink;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(cx + sx, headY - 12, eyeR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.arc(cx + sx + 2, headY - 10, 7, 0, Math.PI * 2);
      ctx.fill();
    }
    // Eyebrows
    ctx.strokeStyle = ink;
    ctx.lineWidth = 8;
    ctx.beginPath();
    if (opts.mood === "panic") {
      ctx.moveTo(cx - 64, headY - 46);
      ctx.lineTo(cx - 22, headY - 36);
      ctx.moveTo(cx + 64, headY - 46);
      ctx.lineTo(cx + 22, headY - 36);
    } else {
      ctx.moveTo(cx - 62, headY - 40);
      ctx.lineTo(cx - 22, headY - 42);
      ctx.moveTo(cx + 22, headY - 42);
      ctx.lineTo(cx + 62, headY - 40);
    }
    ctx.stroke();
  }

  // Mustache (Kerala Chettan signature)
  if (opts.mustache) {
    ctx.fillStyle = "#1b161e";
    ctx.beginPath();
    ctx.moveTo(cx, headY + 18);
    ctx.quadraticCurveTo(cx - 38, headY + 8, cx - 54, headY + 34);
    ctx.quadraticCurveTo(cx - 20, headY + 26, cx, headY + 28);
    ctx.quadraticCurveTo(cx + 20, headY + 26, cx + 54, headY + 34);
    ctx.quadraticCurveTo(cx + 38, headY + 8, cx, headY + 18);
    ctx.fill();
  }

  // Mouth
  ctx.strokeStyle = ink;
  ctx.fillStyle = "#481c28";
  ctx.lineWidth = 7;
  ctx.beginPath();
  if (opts.mood === "panic" || opts.mood === "shock") {
    ctx.ellipse(cx, headY + 52, 24, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (opts.mood === "grin") {
    ctx.arc(cx, headY + 36, 30, 0.15, Math.PI - 0.15);
    ctx.stroke();
  } else {
    ctx.moveTo(cx - 22, headY + 48);
    ctx.lineTo(cx + 22, headY + 48);
    ctx.stroke();
  }

  return canvas;
}

export type CastMember = {
  mesh: THREE.Mesh;
  mat: THREE.MeshLambertMaterial;
  setPose: (pos: [number, number, number], scale?: number) => void;
};

export function createCastMember(opts: Parameters<typeof drawBeanCharacter>[0], heightM = 1.85): CastMember {
  const tex = new THREE.CanvasTexture(drawBeanCharacter(opts));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const mat = cardShade(new THREE.MeshLambertMaterial({ map: tex, transparent: true, alphaTest: 0.45, side: THREE.DoubleSide }));
  const w = heightM * 0.6;
  const geo = new THREE.PlaneGeometry(w, heightM);
  geo.translate(0, heightM * 0.5, 0); // pivot at soles
  const mesh = new THREE.Mesh(geo, mat);
  mesh.layers.set(1); // NOINK layer
  mesh.castShadow = true;

  return {
    mesh,
    mat,
    setPose(pos, scale = 1) {
      mesh.position.set(pos[0], pos[1], pos[2]);
      mesh.scale.setScalar(scale);
    },
  };
}
