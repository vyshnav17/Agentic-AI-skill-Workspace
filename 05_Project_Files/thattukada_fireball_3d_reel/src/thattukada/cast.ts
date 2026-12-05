// Camera-facing NOINK (layer 3) 2D character billboards + 60fps mouth-sync + real 3D cast shadows.
import * as THREE from "three";
import { NOINK } from "./ink";
import { cardShade, blobMaterial } from "./cardshade";
import { drawCharacterCanvas, drawStreetCatCanvas, OUTFITS, type DrawPoseOpts, type RoleStyle } from "./toon";

function makeBlobTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const g = c.getContext("2d")!;
  const gr = g.createRadialGradient(64, 64, 8, 64, 64, 58);
  gr.addColorStop(0, "rgba(24, 18, 42, 0.48)");
  gr.addColorStop(0.6, "rgba(24, 18, 42, 0.24)");
  gr.addColorStop(1, "rgba(24, 18, 42, 0.0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const SHARED_BLOB_TEX = makeBlobTexture();

/** Deterministic blink schedule @ 60fps: 8-frame blink (~133ms) every 0.8-2.2s (48-132 frames). */
export function isBlinkingAt(f: number, seed: number): boolean {
  const period = 54 + ((seed * 31) % 78);
  const phase = (f + seed * 23) % period;
  return phase >= 0 && phase < 8;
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
    geo.translate(0, heightM * 0.488, 0);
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
    const qPhase = opts.phase !== undefined ? Math.round(opts.phase * 60) / 60 : 0;
    const qMouth = opts.mouthOpen ? Math.round(opts.mouthOpen * 12) / 12 : 0;
    const qF = f;
    const sig = `${opts.expr}|${opts.mode ?? "stand"}|${qPhase}|${blink}|${opts.facing ?? 0}|${opts.leanDeg ?? 0}|${opts.prop ?? ""}|${qMouth}|${qF}`;
    if (sig !== this.lastSig) {
      this.lastSig = sig;
      drawCharacterCanvas(
        OUTFITS[this.role],
        { ...opts, phase: qPhase, blink, mouthOpen: qMouth, seed: this.seed, f },
        this.canvas
      );
      this.tex.needsUpdate = true;
    }
  }
}

export class StreetCatBillboard {
  readonly mesh: THREE.Mesh;
  private texCalm: THREE.CanvasTexture;
  private texShock: THREE.CanvasTexture;
  private isShocked = false;

  constructor(heightM = 0.55) {
    this.texCalm = new THREE.CanvasTexture(drawStreetCatCanvas(false));
    this.texCalm.colorSpace = THREE.SRGBColorSpace;
    this.texShock = new THREE.CanvasTexture(drawStreetCatCanvas(true));
    this.texShock.colorSpace = THREE.SRGBColorSpace;

    const mat = cardShade(
      new THREE.MeshLambertMaterial({
        map: this.texCalm,
        transparent: false,
        alphaTest: 0.45,
        side: THREE.DoubleSide,
      })
    );
    const geo = new THREE.PlaneGeometry(heightM, heightM);
    geo.translate(0, heightM * 0.46, 0);
    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.layers.set(NOINK);
    this.mesh.castShadow = true;
  }

  update(shocked: boolean, camPos: THREE.Vector3) {
    if (shocked !== this.isShocked) {
      this.isShocked = shocked;
      const mat = this.mesh.material as THREE.MeshLambertMaterial;
      mat.map = shocked ? this.texShock : this.texCalm;
      mat.needsUpdate = true;
    }
    this.mesh.lookAt(camPos.x, this.mesh.position.y, camPos.z);
  }
}
