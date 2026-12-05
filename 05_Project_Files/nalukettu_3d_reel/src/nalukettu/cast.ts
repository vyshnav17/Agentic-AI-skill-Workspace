// Camera-facing NOINK (layer 3) 2D character billboards + real 3D cast shadows + ground contact blobs.
import * as THREE from "three";
import { NOINK } from "./ink";
import { cardShade, blobMaterial } from "./cardshade";
import { drawCharacterCanvas, drawCrowCanvas, OUTFITS, type DrawPoseOpts, type RoleStyle } from "./toon";

function makeBlobTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const g = c.getContext("2d")!;
  const gr = g.createRadialGradient(64, 64, 8, 64, 64, 58);
  gr.addColorStop(0, "rgba(26, 22, 42, 0.48)");
  gr.addColorStop(0.6, "rgba(26, 22, 42, 0.24)");
  gr.addColorStop(1, "rgba(26, 22, 42, 0.0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const SHARED_BLOB_TEX = makeBlobTexture();

/** Deterministic blink schedule: 4-frame blink every 0.5-2.3s (15-69 frames @ 30fps). */
export function isBlinkingAt(f: number, seed: number): boolean {
  const period = 24 + ((seed * 17) % 42); // 0.8s..2.2s
  const phase = (f + seed * 13) % period;
  return phase >= 0 && phase < 4;
}

export class CastActor {
  readonly group = new THREE.Group();
  readonly card: THREE.Mesh;
  readonly blob: THREE.Mesh;
  private canvas: HTMLCanvasElement;
  private tex: THREE.CanvasTexture;
  private role: RoleStyle;
  private seed: number;
  private lastSig = "";

  constructor(role: RoleStyle, heightM = 1.88, seed = 1) {
    this.role = role;
    this.seed = seed;
    this.canvas = drawCharacterCanvas(OUTFITS[role], { expr: "neutral", seed });
    this.tex = new THREE.CanvasTexture(this.canvas);
    this.tex.colorSpace = THREE.SRGBColorSpace;
    this.tex.anisotropy = 4;

    const mat = cardShade(
      new THREE.MeshLambertMaterial({
        map: this.tex,
        transparent: false,
        alphaTest: 0.45,
        side: THREE.DoubleSide,
      })
    );
    const w = heightM * 0.6;
    const geo = new THREE.PlaneGeometry(w, heightM);
    geo.translate(0, heightM * 0.488, 0); // soles at y=0
    this.card = new THREE.Mesh(geo, mat);
    this.card.layers.set(NOINK);
    this.card.castShadow = true;
    this.card.customDepthMaterial = new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking,
      map: this.tex,
      alphaTest: 0.45,
    });

    const blobGeo = new THREE.PlaneGeometry(0.95, 0.65);
    blobGeo.rotateX(-Math.PI / 2);
    this.blob = new THREE.Mesh(blobGeo, blobMaterial(SHARED_BLOB_TEX));
    this.blob.position.y = 0.015;
    this.blob.layers.set(NOINK);

    this.group.add(this.blob, this.card);
  }

  update(
    pos: [number, number, number],
    camPos: THREE.Vector3,
    opts: Omit<DrawPoseOpts, "blink" | "seed">,
    f: number,
    scale = 1
  ) {
    this.group.position.set(pos[0], pos[1], pos[2]);
    this.group.scale.setScalar(scale);
    this.card.lookAt(camPos.x, pos[1], camPos.z);
    const blink = isBlinkingAt(f, this.seed);
    // Quantize continuous phase/frame slightly so Canvas2D only redraws when state changes
    const qPhase = opts.phase !== undefined ? Math.round(opts.phase * 18) / 18 : 0;
    const qF = opts.mode === "saw" || opts.mode === "clap" || opts.prop === "chaya" ? f : Math.floor(f / 3);
    const sig = `${opts.expr}|${opts.mode ?? "stand"}|${qPhase}|${blink}|${opts.facing ?? 0}|${opts.leanDeg ?? 0}|${opts.prop ?? ""}|${qF}`;
    if (sig !== this.lastSig) {
      this.lastSig = sig;
      drawCharacterCanvas(
        OUTFITS[this.role],
        { ...opts, phase: qPhase, blink, seed: this.seed, f },
        this.canvas
      );
      this.tex.needsUpdate = true;
    }
  }
}

export function createCrowBillboard(heightM = 0.45): THREE.Mesh {
  const tex = new THREE.CanvasTexture(drawCrowCanvas());
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = cardShade(
    new THREE.MeshLambertMaterial({
      map: tex,
      transparent: false,
      alphaTest: 0.45,
      side: THREE.DoubleSide,
    })
  );
  const geo = new THREE.PlaneGeometry(heightM, heightM);
  geo.translate(0, heightM * 0.45, 0);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.layers.set(NOINK);
  mesh.castShadow = true;
  mesh.customDepthMaterial = new THREE.MeshDepthMaterial({
    depthPacking: THREE.RGBADepthPacking,
    map: tex,
    alphaTest: 0.45,
  });
  return mesh;
}
