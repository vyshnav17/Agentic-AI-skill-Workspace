// Single Unified Midnight Kochi Thattukada 3D World:
// Unni's Stall (X=-4.2) <-> Wet Road, Plastic Chairs, Cat Wall & Wipe Pillars (X=0) <-> Shaji Star Fast Food (X=+4.2) <-> Pressure Cooker Shelf (X=+6.75).
// Features GLSL boiling oil shader, dynamic cel flames, 20ft HDR fireball, Pan X-ray cutaway, swaying palms, moths, and passing auto-rickshaw.
import * as THREE from "three";
import { LIGHTS } from "./lights";
import { twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { cameraAt, lightAt, mouthForSpeaker, tmpVec } from "./story";
import { CastActor, StreetCatBillboard } from "./cast";
import {
  wetRoadTexture,
  pavementTexture,
  lateriteWallTexture,
  woodPlankTexture,
  tinRoofTexture,
  signBoardTexture,
  glassSnackCaseTexture,
} from "./paint";

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * clamp01(t);

function makeBoilingOilMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uHeat: { value: 1.0 },
    },
    vertexShader: `
      varying vec2 vUv;
      uniform float uTime;
      uniform float uHeat;
      void main() {
        vUv = uv;
        vec3 p = position;
        float r = length(uv - 0.5) * 14.0;
        p.z += sin(r - uTime * 7.5) * 0.012 * uHeat + cos(uv.x * 22.0 + uTime * 5.0) * 0.008 * uHeat;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      uniform float uTime;
      uniform float uHeat;
      void main() {
        vec2 p = vUv - 0.5;
        float d = length(p);
        float swirl = sin(d * 26.0 - uTime * 6.5) * 0.5 + 0.5;
        float bubble = smoothstep(0.75, 0.96, sin(vUv.x * 38.0 + uTime * 4.2) * cos(vUv.y * 38.0 - uTime * 3.7));
        vec3 deepOil = vec3(0.72, 0.36, 0.06);
        vec3 hotOil  = vec3(1.15, 0.78, 0.16);
        vec3 col = mix(deepOil, hotOil, swirl * 0.65 + bubble * 0.45 * uHeat);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

function makePalmTree(x: number, z: number, h = 6.8, lean = 0.28): { group: THREE.Group; crown: THREE.Group } {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const trunkMat = twoTone(new THREE.MeshLambertMaterial({ color: 0x6F4A32 }));
  const leafMat = twoTone(new THREE.MeshLambertMaterial({ color: 0x2F783A, side: THREE.DoubleSide }));
  for (let i = 0; i < 6; i++) {
    const t = i / 6;
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.20 * (1 - t * 0.4), 0.22 * (1 - t * 0.35), h / 6 + 0.08, 7), trunkMat);
    seg.position.set(Math.pow(t, 1.4) * lean * 1.9, (i + 0.5) * (h / 6), 0);
    seg.rotation.z = -t * lean;
    seg.castShadow = true;
    g.add(seg);
  }
  const crown = new THREE.Group();
  crown.position.set(lean * 1.9, h, 0);
  for (let a = 0; a < 7; a++) {
    const ang = (a / 7) * Math.PI * 2;
    const frond = new THREE.Mesh(new THREE.ConeGeometry(0.45, 2.8, 4), leafMat);
    frond.position.set(Math.cos(ang) * 1.1, -0.15, Math.sin(ang) * 1.1);
    frond.rotation.z = -Math.PI * 0.38;
    frond.rotation.y = -ang;
    frond.castShadow = true;
    crown.add(frond);
  }
  g.add(crown);
  return { group: g, crown };
}

function makePlasticChair(x: number, z: number, colHex: number, rotY = 0): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  const mat = twoTone(new THREE.MeshLambertMaterial({ color: colHex }));
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.05, 0.44), mat);
  seat.position.y = 0.44;
  seat.castShadow = true;
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.46, 0.05), mat);
  back.position.set(0, 0.68, -0.2);
  back.castShadow = true;
  g.add(seat, back);
  for (const lx of [-0.18, 0.18]) {
    for (const lz of [-0.18, 0.18]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.02, 0.44, 6), mat);
      leg.position.set(lx, 0.22, lz);
      g.add(leg);
    }
  }
  return g;
}

function makeFlameCluster(): THREE.Group {
  const g = new THREE.Group();
  const cols = [
    new THREE.Color(2.4, 1.05, 0.16),
    new THREE.Color(2.8, 1.75, 0.35),
    new THREE.Color(2.0, 0.58, 0.10),
  ];
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const h = 0.52 + (i % 3) * 0.16;
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(0.11 + (i % 2) * 0.04, h, 8),
      new THREE.MeshBasicMaterial({ color: cols[i % cols.length], fog: false })
    );
    cone.position.set(Math.cos(ang) * 0.11, h * 0.45, Math.sin(ang) * 0.11);
    cone.rotation.z = Math.cos(ang) * 0.18;
    cone.layers.set(NOINK);
    g.add(cone);
  }
  return g;
}

export class ThattukadaWorld {
  root = new THREE.Group();
  sun = new THREE.DirectionalLight(0xffe0ac, 2.7);
  hemi = new THREE.HemisphereLight(0x4c5898, 0x4a3c54, 0.62);
  unniLight = new THREE.PointLight(0xffcf78, 3.6, 9.5);
  shajiLight = new THREE.PointLight(0xffcf78, 4.4, 11.5);
  fireLight = new THREE.PointLight(0xff7722, 0, 18);
  skyMat: THREE.ShaderMaterial;

  // Cast
  unni: CastActor;
  shaji: CastActor;
  crowd: CastActor[] = [];
  cat: StreetCatBillboard;

  // Palms & Living Street
  palmCrowns: THREE.Group[] = [];
  mothNodes: THREE.Mesh[] = [];
  autoRickshaw = new THREE.Group();
  chairs: THREE.Group[] = [];

  // Dynamic Cooking & Physics Props
  unniOilMat: THREE.ShaderMaterial;
  shajiOilMat: THREE.ShaderMaterial;
  unniPanShell: THREE.Mesh;
  shajiPanShell: THREE.Mesh;
  unniTawa = new THREE.Group();
  unniFlames = makeFlameCluster();
  shajiFlames = makeFlameCluster();
  unniSmoke = new THREE.Group();

  bottleProp: THREE.Mesh;
  bucketProp = new THREE.Group();
  waterStream: THREE.Mesh;
  fireballGroup = new THREE.Group();
  shajiScorch: THREE.Mesh;
  shajiAwning: THREE.Mesh;
  pazhamporiHand: THREE.Mesh;

  // Beat 3 X-ray & 1.5s Pressure Cooker Analogy
  xrayGroup = new THREE.Group();
  waterDrops: THREE.Mesh[] = [];
  steamSpheres: THREE.Mesh[] = [];
  oilBurstParticles: THREE.Mesh[] = [];
  oxygenSpheres: THREE.Mesh[] = [];
  unniO2Bounce = new THREE.Group();
  cookerGroup = new THREE.Group();
  cookerLid = new THREE.Group();
  cookerSteam = new THREE.Group();

  constructor(scene: THREE.Scene) {
    scene.add(this.root);

    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(1024, 1024);
    this.sun.shadow.camera.near = 2;
    this.sun.shadow.camera.far = 90;
    const d = 22;
    this.sun.shadow.camera.left = -d;
    this.sun.shadow.camera.right = d;
    this.sun.shadow.camera.top = d;
    this.sun.shadow.camera.bottom = -d;
    this.root.add(this.sun, this.sun.target, this.hemi);

    // Night Sky Dome (NOINK)
    this.skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTop: { value: untone("#141D5C") },
        uHor: { value: untone("#384282") },
      },
      vertexShader: `varying vec3 vPos; void main(){ vPos = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `uniform vec3 uTop; uniform vec3 uHor; varying vec3 vPos;
        void main(){ float h = clamp(normalize(vPos).y * 2.2, 0.0, 1.0); gl_FragColor = vec4(mix(uHor, uTop, smoothstep(0.0, 1.0, h)), 1.0); }`,
    });
    const sky = new THREE.Mesh(new THREE.SphereGeometry(220, 24, 16), this.skyMat);
    sky.layers.set(NOINK);
    this.root.add(sky);

    // Ground: Kerala pavement + Wet Tar Midnight Road
    const paveMat = twoTone(new THREE.MeshLambertMaterial({ map: pavementTexture(12, 6) }));
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(180, 120), paveMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.root.add(ground);

    const roadMat = new THREE.MeshPhongMaterial({
      map: wetRoadTexture(10, 2),
      specular: new THREE.Color(0x8fa6e8),
      shininess: 48,
    });
    const road = new THREE.Mesh(new THREE.BoxGeometry(140, 0.06, 5.2), roadMat);
    road.position.set(0, 0.02, 5.8);
    road.receiveShadow = true;
    this.root.add(road);

    // Background Laterite Compound Wall + Warm Glowing Shophouses
    const wallTex = lateriteWallTexture(10, 1.2);
    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(36, 1.65, 0.45),
      twoTone(new THREE.MeshLambertMaterial({ map: wallTex }))
    );
    wall.position.set(0, 0.82, -3.9);
    wall.castShadow = true;
    wall.receiveShadow = true;
    this.root.add(wall);

    // Distant warm-lit Kochi houses along horizon (matches reference night depth!)
    const houseMat = twoTone(new THREE.MeshLambertMaterial({ color: 0x3D3A58 }));
    const winMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.4, 1.05, 0.55), fog: true });
    for (const [hx, hz, w, h] of [[-13, -12, 4.5, 4.2], [-6, -15, 5.2, 5.0], [3, -14, 4.8, 4.6], [12, -13, 5.4, 4.4]]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 3.6), houseMat);
      b.position.set(hx, h / 2, hz);
      this.root.add(b);
      for (let wi = -1; wi <= 1; wi += 2) {
        const win = new THREE.Mesh(new THREE.PlaneGeometry(0.65, 0.85), winMat);
        win.position.set(hx + wi * 1.0, h * 0.58, hz + 1.82);
        win.layers.set(NOINK);
        this.root.add(win);
      }
    }

    // Coconut Palms swaying in night breeze
    for (const [px, pz, ph, ln] of [[-9.5, -5.5, 7.2, -0.25], [-1.5, -6.5, 6.4, 0.22], [9.8, -5.8, 7.6, 0.30], [14.0, -4.5, 6.8, -0.18]]) {
      const p = makePalmTree(px, pz, ph, ln);
      this.palmCrowns.push(p.crown);
      this.root.add(p.group);
    }

    // ---- STALL BUILDER: UNNI (X = -4.2) & SHAJI STAR FAST FOOD (X = +4.2) ----
    const woodMat = twoTone(new THREE.MeshLambertMaterial({ map: woodPlankTexture(2, 1, "#8A5434") }));
    const shajiWoodMat = twoTone(new THREE.MeshLambertMaterial({ map: woodPlankTexture(2, 1, "#4E5B7A") }));
    const steelMat = twoTone(new THREE.MeshLambertMaterial({ color: 0x5B6470 }));
    const panShellMatUnni = twoTone(new THREE.MeshLambertMaterial({ color: 0x2A2D36, side: THREE.DoubleSide }));
    const panShellMatShaji = new THREE.MeshLambertMaterial({ color: 0x2A2D36, side: THREE.DoubleSide, transparent: true, opacity: 1.0 });

    // 1) Unni's Humble Thattukada (X = -4.2, Z = -0.5)
    const unniCart = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.96, 1.15), woodMat);
    unniCart.position.set(-4.2, 0.48, -0.5);
    unniCart.castShadow = true;
    unniCart.receiveShadow = true;
    const unniRoof = new THREE.Mesh(
      new THREE.BoxGeometry(3.0, 0.1, 1.75),
      twoTone(new THREE.MeshLambertMaterial({ map: tinRoofTexture(3, 1, "#5C473C") }))
    );
    unniRoof.position.set(-4.2, 2.68, -0.45);
    unniRoof.rotation.x = 0.08;
    unniRoof.castShadow = true;
    this.root.add(unniCart, unniRoof);
    for (const px of [-5.4, -3.0]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.7, 7), woodMat);
      pole.position.set(px, 1.35, -1.0);
      this.root.add(pole);
    }
    const unniSign = new THREE.Mesh(
      new THREE.BoxGeometry(1.9, 0.56, 0.08),
      new THREE.MeshBasicMaterial({ map: signBoardTexture("UNNI CHAYA", "FRESH PAZHAMPORI", "#3A251B", "#FFD66E", "#E2A62B") })
    );
    unniSign.position.set(-4.2, 2.95, 0.32);
    this.root.add(unniSign);

    const unniGlass = new THREE.Mesh(
      new THREE.BoxGeometry(0.76, 0.55, 0.52),
      new THREE.MeshLambertMaterial({ map: glassSnackCaseTexture(), transparent: true })
    );
    unniGlass.position.set(-5.0, 1.24, -0.45);
    this.root.add(unniGlass);

    // Unni's Cheenachatti + Boiling Oil + Dosa Tawa Lid
    this.unniPanShell = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.25, 0.24, 16, 1, true), panShellMatUnni);
    this.unniPanShell.position.set(-4.15, 1.10, -0.45);
    this.unniOilMat = makeBoilingOilMaterial();
    const unniOilDisc = new THREE.Mesh(new THREE.CircleGeometry(0.34, 24), this.unniOilMat);
    unniOilDisc.rotation.x = -Math.PI / 2;
    unniOilDisc.position.set(-4.15, 1.16, -0.45);
    unniOilDisc.layers.set(NOINK);
    this.root.add(this.unniPanShell, unniOilDisc);

    const tawaDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.41, 0.41, 0.03, 18), steelMat);
    const tawaHandle = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.03, 0.07), steelMat);
    tawaHandle.position.set(0.52, 0.02, 0);
    this.unniTawa.add(tawaDisc, tawaHandle);
    this.unniTawa.position.set(-3.45, 0.99, -0.45);
    this.root.add(this.unniTawa);

    this.unniFlames.position.set(-4.15, 1.16, -0.45);
    this.root.add(this.unniFlames);

    // Unni's gentle smoke puffs when capped
    for (let i = 0; i < 4; i++) {
      const s = new THREE.Mesh(new THREE.SphereGeometry(0.10 + i * 0.02, 10, 8), new THREE.MeshBasicMaterial({ color: 0xD6D4DE, transparent: true, opacity: 0.45 }));
      s.layers.set(NOINK);
      this.unniSmoke.add(s);
    }
    this.unniSmoke.position.set(-4.15, 1.30, -0.45);
    this.root.add(this.unniSmoke);

    // 2) Shaji Star Fast Food (X = +4.2, Z = -0.5)
    const shajiCart = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.98, 1.25), shajiWoodMat);
    shajiCart.position.set(4.2, 0.49, -0.5);
    shajiCart.castShadow = true;
    shajiCart.receiveShadow = true;
    this.shajiAwning = new THREE.Mesh(
      new THREE.BoxGeometry(3.7, 0.12, 2.0),
      twoTone(new THREE.MeshLambertMaterial({ map: tinRoofTexture(4, 1, "#2A609C") }))
    );
    this.shajiAwning.position.set(4.2, 2.75, -0.4);
    this.shajiAwning.rotation.x = 0.09;
    this.shajiAwning.castShadow = true;
    this.root.add(shajiCart, this.shajiAwning);
    for (const px of [2.7, 5.7]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 2.75, 7), steelMat);
      pole.position.set(px, 1.38, -1.05);
      this.root.add(pole);
    }
    const shajiSign = new THREE.Mesh(
      new THREE.BoxGeometry(2.5, 0.66, 0.1),
      new THREE.MeshBasicMaterial({ map: signBoardTexture("SHAJI STAR", "SUPER FAST FOOD", "#A81D2A", "#FFE14D", "#FFD54F") })
    );
    shajiSign.position.set(4.2, 3.08, 0.42);
    this.root.add(shajiSign);

    const shajiGlass = new THREE.Mesh(
      new THREE.BoxGeometry(0.84, 0.60, 0.56),
      new THREE.MeshLambertMaterial({ map: glassSnackCaseTexture(), transparent: true })
    );
    shajiGlass.position.set(5.15, 1.28, -0.45);
    this.root.add(shajiGlass);

    // Shaji's Cheenachatti (supports X-ray translucency!)
    this.shajiPanShell = new THREE.Mesh(new THREE.CylinderGeometry(0.40, 0.28, 0.26, 18, 1, true), panShellMatShaji);
    this.shajiPanShell.position.set(4.2, 1.12, -0.45);
    this.shajiOilMat = makeBoilingOilMaterial();
    const shajiOilDisc = new THREE.Mesh(new THREE.CircleGeometry(0.38, 24), this.shajiOilMat);
    shajiOilDisc.rotation.x = -Math.PI / 2;
    shajiOilDisc.position.set(4.2, 1.20, -0.45);
    shajiOilDisc.layers.set(NOINK);
    this.root.add(this.shajiPanShell, shajiOilDisc);

    this.shajiFlames.position.set(4.2, 1.20, -0.45);
    this.shajiFlames.scale.setScalar(0.001);
    this.root.add(this.shajiFlames);

    // Blue Plastic Water Bucket + Tossed Bottle
    const bMat = twoTone(new THREE.MeshLambertMaterial({ color: 0x1E78D6 }));
    const bucketBody = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.36, 14), bMat);
    this.bucketProp.add(bucketBody);
    this.bucketProp.position.set(3.25, 1.16, -0.45);
    this.root.add(this.bucketProp);

    this.waterStream = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.11, 0.55, 10),
      new THREE.MeshBasicMaterial({ color: 0x62C9FF, transparent: true, opacity: 0.85 })
    );
    this.waterStream.layers.set(NOINK);
    this.waterStream.visible = false;
    this.root.add(this.waterStream);

    this.bottleProp = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.045, 0.22, 10),
      twoTone(new THREE.MeshLambertMaterial({ color: 0x67C8FF }))
    );
    this.bottleProp.visible = false;
    this.root.add(this.bottleProp);

    // 20ft HDR Fireball + Scorched Post-Blast Awning Overlay
    const fbCores = [
      { r: 0.65, col: new THREE.Color(2.8, 2.1, 0.65), y: 0.5 },
      { r: 0.95, col: new THREE.Color(2.4, 1.05, 0.15), y: 1.3 },
      { r: 1.10, col: new THREE.Color(2.0, 0.62, 0.12), y: 2.2 },
      { r: 0.85, col: new THREE.Color(0.32, 0.26, 0.35), y: 3.1 },
    ];
    for (const fc of fbCores) {
      const sp = new THREE.Mesh(new THREE.SphereGeometry(fc.r, 14, 12), new THREE.MeshBasicMaterial({ color: fc.col, fog: false }));
      sp.position.y = fc.y;
      sp.layers.set(NOINK);
      this.fireballGroup.add(sp);
    }
    this.fireballGroup.position.set(4.2, 1.15, -0.45);
    this.fireballGroup.visible = false;
    this.root.add(this.fireballGroup);

    this.shajiScorch = new THREE.Mesh(
      new THREE.BoxGeometry(3.8, 0.15, 2.08),
      new THREE.MeshLambertMaterial({ color: 0x262129, transparent: true, opacity: 0 })
    );
    this.shajiScorch.position.set(4.2, 2.75, -0.4);
    this.shajiScorch.rotation.x = 0.09;
    this.root.add(this.shajiScorch);

    // ---- BEAT 3 X-RAY PAN INTERIOR (At Shaji's pan X=4.2, Y=1.18, Z=-0.45) ----
    this.xrayGroup.position.set(4.2, 1.18, -0.45);
    this.xrayGroup.visible = false;
    // Glowing 300C pan base
    const hotBase = new THREE.Mesh(
      new THREE.CircleGeometry(0.35, 20),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 0.48, 0.12), side: THREE.DoubleSide })
    );
    hotBase.rotation.x = -Math.PI / 2;
    hotBase.position.y = -0.10;
    hotBase.layers.set(NOINK);
    this.xrayGroup.add(hotBase);

    for (let i = 0; i < 6; i++) {
      const wd = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), new THREE.MeshBasicMaterial({ color: 0x3CB8FF }));
      wd.layers.set(NOINK);
      this.waterDrops.push(wd);
      this.xrayGroup.add(wd);
    }
    for (let i = 0; i < 8; i++) {
      const ss = new THREE.Mesh(
        new THREE.SphereGeometry(0.06, 12, 10),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(1.4, 1.6, 1.9), transparent: true, opacity: 0.72 })
      );
      ss.layers.set(NOINK);
      this.steamSpheres.push(ss);
      this.xrayGroup.add(ss);
    }
    for (let i = 0; i < 10; i++) {
      const op = new THREE.Mesh(
        new THREE.SphereGeometry(0.03, 8, 8),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.15, 0.15) })
      );
      op.layers.set(NOINK);
      this.oilBurstParticles.push(op);
      this.xrayGroup.add(op);
    }
    for (let i = 0; i < 6; i++) {
      const o2 = new THREE.Mesh(
        new THREE.SphereGeometry(0.038, 10, 8),
        new THREE.MeshBasicMaterial({ color: 0x90E8FF, transparent: true, opacity: 0.78 })
      );
      o2.layers.set(NOINK);
      this.oxygenSpheres.push(o2);
      this.xrayGroup.add(o2);
    }
    this.root.add(this.xrayGroup);

    // Unni's O2 bounce spheres (90.2s - 93.7s)
    this.unniO2Bounce.position.set(-4.15, 1.38, -0.45);
    this.unniO2Bounce.visible = false;
    for (let i = 0; i < 5; i++) {
      const o2 = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), new THREE.MeshBasicMaterial({ color: 0x90E8FF }));
      o2.layers.set(NOINK);
      this.unniO2Bounce.add(o2);
    }
    this.root.add(this.unniO2Bounce);

    // ---- 1.5s PRESSURE COOKER ANALOGY ON SHELF (X = +6.75, Z = -0.45) ----
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.96, 1.0), woodMat);
    shelf.position.set(6.75, 0.48, -0.45);
    shelf.castShadow = true;
    this.root.add(shelf);

    this.cookerGroup.position.set(6.75, 0.98, -0.45);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.28, 16), steelMat);
    pot.position.y = 0.14;
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.04, 16), steelMat);
    const whistle = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.09, 10), twoTone(new THREE.MeshLambertMaterial({ color: 0xD63838 })));
    whistle.position.y = 0.06;
    this.cookerLid.add(lid, whistle);
    this.cookerLid.position.y = 0.29;
    this.cookerGroup.add(pot, this.cookerLid);
    for (let i = 0; i < 6; i++) {
      const st = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshBasicMaterial({ color: 0xF5F7FF, transparent: true, opacity: 0.78 }));
      st.layers.set(NOINK);
      this.cookerSteam.add(st);
    }
    this.cookerGroup.add(this.cookerSteam);
    this.root.add(this.cookerGroup);

    // ---- FOREGROUND WIPE PILLARS (Exact @RicksClips3000 occlusion wipes!) ----
    // Wipe #1 post (X=-1.95, Z=4.85), Wipe #2 hanging bananas (X=-3.88, Z=2.15), Wipe #3 steel rack (X=-3.98, Z=3.40)
    const wipePost = new THREE.Mesh(new THREE.BoxGeometry(0.34, 3.4, 0.22), woodMat);
    wipePost.position.set(-1.95, 1.7, 4.85);
    wipePost.castShadow = true;
    this.root.add(wipePost);

    const bananaBunch = new THREE.Group();
    bananaBunch.position.set(-3.88, 2.24, 2.15);
    const bStem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.2, 6), woodMat);
    bStem.position.y = 0.6;
    bananaBunch.add(bStem);
    const banMat = twoTone(new THREE.MeshLambertMaterial({ color: 0xF0C02E }));
    for (let bi = 0; bi < 7; bi++) {
      const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.038, 0.16, 4, 8), banMat);
      b.position.set(((bi % 3) - 1) * 0.06, -0.08 * Math.floor(bi / 2), ((bi % 2) - 0.5) * 0.05);
      b.rotation.z = 0.25 * ((bi % 3) - 1);
      bananaBunch.add(b);
    }
    this.root.add(bananaBunch);

    const steelRackPost = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.2, 0.16), steelMat);
    steelRackPost.position.set(-3.98, 1.6, 3.40);
    this.root.add(steelRackPost);

    // Plastic Street Chairs
    for (const [cx, cz, col, ry] of [
      [-1.4, 2.4, 0xD93838, 0.3],
      [-0.5, 2.9, 0x2574C8, -0.4],
      [0.6, 2.6, 0xD93838, 0.2],
      [1.7, 2.8, 0x2574C8, -0.2],
    ] as const) {
      const ch = makePlasticChair(cx, cz, col, ry);
      this.chairs.push(ch);
      this.root.add(ch);
    }

    // Passing Kerala Auto-Rickshaw (on road Z = +5.8)
    const autoBody = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.05, 1.1), twoTone(new THREE.MeshLambertMaterial({ color: 0x1D1D24 })));
    autoBody.position.y = 0.68;
    const autoBottom = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.45, 1.12), twoTone(new THREE.MeshLambertMaterial({ color: 0xF4BD22 })));
    autoBottom.position.y = 0.45;
    const headL = new THREE.Mesh(new THREE.SphereGeometry(0.10, 8, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.0, 1.1) }));
    headL.position.set(0.95, 0.52, 0);
    headL.layers.set(NOINK);
    this.autoRickshaw.add(autoBody, autoBottom, headL);
    this.root.add(this.autoRickshaw);

    // Hanging Bulbs + Orbiting Moths + Stall Lights
    for (const [lx, pt] of [[-4.2, this.unniLight], [4.2, this.shajiLight]] as const) {
      pt.position.set(lx, 2.42, 0.15);
      this.root.add(pt);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.85, 0.95) }));
      bulb.position.copy(pt.position);
      bulb.layers.set(NOINK);
      this.root.add(bulb);
      for (let m = 0; m < 3; m++) {
        const moth = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), new THREE.MeshBasicMaterial({ color: 0xFFF3C4 }));
        moth.layers.set(NOINK);
        this.mothNodes.push(moth);
        this.root.add(moth);
      }
    }
    this.fireLight.position.set(4.2, 2.5, 0.4);
    this.root.add(this.fireLight);

    // Handheld Pazhampori for final cold bite
    this.pazhamporiHand = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.04, 0.14, 4, 8),
      twoTone(new THREE.MeshLambertMaterial({ color: 0xF2B632 }))
    );
    this.pazhamporiHand.visible = false;
    this.root.add(this.pazhamporiHand);

    // Cast Actors + Wall Street Cat
    this.unni = new CastActor("unni", 1.86, 1);
    this.shaji = new CastActor("shaji", 1.92, 2);
    this.crowd = [
      new CastActor("crowd1", 1.84, 3),
      new CastActor("crowd2", 1.76, 4),
      new CastActor("crowd3", 1.82, 5),
      new CastActor("crowd4", 1.88, 6),
    ];
    this.cat = new StreetCatBillboard(0.55);
    this.cat.mesh.position.set(1.6, 1.66, -3.75);
    this.root.add(this.unni.group, this.shaji.group, this.cat.mesh, ...this.crowd.map((c) => c.group));
  }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene): THREE.Vector3 {
    const tSec = f / 60;
    const lk = lightAt(f);
    const L = LIGHTS[lk];

    // Sky, Fog & Sun
    this.skyMat.uniforms.uTop.value.copy(untone(L.top));
    this.skyMat.uniforms.uHor.value.copy(untone(L.hor));
    if (!scene.fog || !(scene.fog instanceof THREE.Fog)) {
      scene.fog = new THREE.Fog(L.fog, L.fogNear, L.fogFar);
    } else {
      scene.fog.color.copy(untone(L.fog));
      scene.fog.near = L.fogNear;
      scene.fog.far = L.fogFar;
    }
    const az = (L.az * Math.PI) / 180;
    const el = (L.el * Math.PI) / 180;
    const sx = Math.cos(el) * Math.sin(az);
    const sy = Math.sin(el);
    const sz = Math.cos(el) * Math.cos(az);
    this.sun.color.set(L.sunCol);
    this.sun.intensity = L.sunI;
    this.sun.position.set(sx * 36, sy * 36, sz * 36);
    this.hemi.color.set(L.sky);
    this.hemi.groundColor.set(L.ground);
    this.hemi.intensity = L.hemiI;

    // Camera Update
    const cs = cameraAt(f);
    cam.position.set(cs.pos[0], cs.pos[1], cs.pos[2]);
    cam.fov = cs.fov;
    cam.updateProjectionMatrix();
    cam.lookAt(cs.look[0], cs.look[1], cs.look[2]);
    if (cs.roll) cam.rotateZ(cs.roll);
    tmpVec.set(cs.look[0], cs.look[1], cs.look[2]);

    // Living Environment: Palm Breeze, Bulb Moths, Passing Auto-Rickshaw
    this.palmCrowns.forEach((c, idx) => {
      c.rotation.z = Math.sin(tSec * 1.6 + idx) * 0.055;
      c.rotation.x = Math.cos(tSec * 1.2 + idx) * 0.04;
    });
    this.mothNodes.forEach((m, idx) => {
      const bx = idx < 3 ? -4.2 : 4.2;
      const a = tSec * (3.2 + (idx % 3) * 0.8) + idx * 2.1;
      m.position.set(bx + Math.cos(a) * 0.24, 2.38 + Math.sin(a * 1.7) * 0.09, 0.15 + Math.sin(a) * 0.24);
    });
    const autoX = -18 + ((tSec * 2.4) % 38);
    this.autoRickshaw.position.set(autoX, 0.04, 5.8);

    // Cooking Shaders & Flame Dynamics
    this.unniOilMat.uniforms.uTime.value = tSec;
    this.unniOilMat.uniforms.uHeat.value = f < 155 ? 1.2 : 0.15;
    this.shajiOilMat.uniforms.uTime.value = tSec;
    this.shajiOilMat.uniforms.uHeat.value = f > 2180 ? 1.35 : 0.3;

    // Unni flames: blazing 0..145, extinguished as tawa slides on 110..155!
    const uFlameS = f < 110 ? 1.0 : f < 155 ? 1.0 - (f - 110) / 45 : 0.001;
    this.unniFlames.scale.set(uFlameS, uFlameS * (0.9 + 0.22 * Math.sin(f * 0.35)), uFlameS);
    this.unniFlames.rotation.y = f * 0.08;

    // Unni Dosa Tawa position: slides onto pan (105..150), lifts up on final bite (6366..6460)
    if (f < 105) {
      this.unniTawa.position.set(-3.45, 0.99, -0.45);
    } else if (f < 150) {
      const k = (f - 105) / 45;
      this.unniTawa.position.set(lerp(-3.45, -4.15, k), 1.25 + Math.sin(k * Math.PI) * 0.22, -0.45);
    } else if (f >= 6366 && f < 6460) {
      const k = (f - 6366) / 94;
      this.unniTawa.position.set(lerp(-4.15, -3.55, k), lerp(1.25, 1.48, Math.sin(k * Math.PI * 0.6)), -0.45);
    } else if (f >= 6460) {
      this.unniTawa.position.set(-3.55, 1.02, -0.45);
    } else {
      this.unniTawa.position.set(-4.15, 1.25, -0.45);
    }

    // Unni gentle smoke wisps (visible 150..3100)
    this.unniSmoke.visible = f >= 150 && f < 3200;
    this.unniSmoke.children.forEach((s, i) => {
      const p = ((tSec * 0.7 + i * 0.25) % 1);
      s.position.set(Math.sin(tSec * 2 + i) * 0.12, p * 0.65, 0);
      s.scale.setScalar(0.6 + p * 0.8);
    });

    // Shaji flames: cooks brightly 2195..3900, swells behind back 3900..4255 & 5412..6048; hidden during X-ray (4255..5412) so droplets & 1,700x steam read clearly!
    let sFlameS = 0.001;
    if (f >= 2195 && f < 3900) sFlameS = 0.65;
    else if (f >= 3900 && f < 4255) sFlameS = lerp(0.85, 1.35, (f - 3900) / 355);
    else if (f >= 5412 && f < 6050) sFlameS = lerp(1.35, 1.85, (f - 5412) / 638);
    this.shajiFlames.scale.set(sFlameS, sFlameS * (0.95 + 0.25 * Math.cos(f * 0.38)), sFlameS);
    this.shajiFlames.rotation.y = -f * 0.09;

    // Bottle Toss (1640..1765)
    if (f >= 1640 && f <= 1765) {
      const bt = (f - 1640) / 125;
      this.bottleProp.visible = true;
      this.bottleProp.position.set(lerp(-3.2, -4.55, bt), 1.45 + Math.sin(bt * Math.PI) * 0.85, 0.25);
      this.bottleProp.rotation.z = bt * 10;
    } else {
      this.bottleProp.visible = false;
    }

    // Bucket Dump + Water Stream (5900..6050)
    if (f >= 5900 && f < 6060) {
      const kt = clamp01((f - 5900) / 140);
      this.bucketProp.position.set(lerp(3.55, 4.18, kt), lerp(1.55, 2.05, kt), 0.10);
      this.bucketProp.rotation.z = lerp(0, -1.9, kt);
      this.waterStream.visible = kt > 0.52 && f < 6055;
      this.waterStream.position.set(4.2, 1.55, -0.35);
    } else {
      this.bucketProp.position.set(3.25, 1.16, -0.45);
      this.bucketProp.rotation.z = 0;
      this.waterStream.visible = false;
    }

    // 20-Foot HDR Fireball (6048..6255)
    if (f >= 6048 && f < 6255) {
      const ft = (f - 6048) / 207;
      this.fireballGroup.visible = true;
      const grow = ft < 0.28 ? lerp(0.2, 2.6, ft / 0.28) : lerp(2.6, 0.01, (ft - 0.28) / 0.72);
      this.fireballGroup.scale.set(grow, grow * 1.25, grow);
      this.fireballGroup.position.y = 1.15 + ft * 1.4;
      this.fireLight.intensity = ft < 0.4 ? 12.0 : lerp(12.0, 0, (ft - 0.4) / 0.6);
    } else {
      this.fireballGroup.visible = false;
      this.fireLight.intensity = 0;
    }

    // Shaji scorched awning after blast
    (this.shajiScorch.material as THREE.MeshLambertMaterial).opacity = f >= 6085 ? 0.88 : 0;

    // Beat 3 X-ray Pan Cutaway (4255..5412)
    const inXray = f >= 4255 && f < 5412;
    (this.shajiPanShell.material as THREE.MeshLambertMaterial).opacity = inXray ? 0.22 : 1.0;
    this.xrayGroup.visible = inXray;
    if (inXray) {
      const xt = clamp01((f - 4255) / 1150);
      this.waterDrops.forEach((wd, i) => {
        const dt = (tSec * 0.9 + i * 0.16) % 1;
        wd.position.set((i - 2.5) * 0.08, lerp(0.28, -0.08, dt), ((i % 2) - 0.5) * 0.06);
      });
      const steamGrow = f >= 5045 ? lerp(0.8, 2.4, clamp01((f - 5045) / 240)) : lerp(0.2, 1.0, xt);
      this.steamSpheres.forEach((ss, i) => {
        const st = (tSec * 1.1 + i * 0.12) % 1;
        ss.position.set(Math.sin(i * 2.1 + tSec * 3) * 0.18, lerp(-0.06, 0.55, st), Math.cos(i * 1.7) * 0.12);
        ss.scale.setScalar((0.4 + st * 1.3) * steamGrow);
      });
      this.oilBurstParticles.forEach((op, i) => {
        const ot = (tSec * 1.4 + i * 0.1) % 1;
        op.visible = f >= 5045;
        op.position.set(Math.sin(i * 1.9) * ot * 0.42, lerp(0.02, 0.85, ot), Math.cos(i * 2.3) * ot * 0.32);
      });
      this.oxygenSpheres.forEach((o2, i) => {
        o2.position.set(Math.cos(tSec * 1.5 + i) * 0.34, 0.38 + Math.sin(tSec * 2 + i) * 0.12, Math.sin(tSec + i) * 0.2);
      });
    }

    // 1.5s Pressure Cooker Analogy (4940..5050)
    if (f >= 4940 && f < 5050) {
      const pt = (f - 4940) / 110;
      this.cookerGroup.position.x = 6.75 + Math.sin(f * 1.2) * 0.025;
      this.cookerLid.position.y = pt > 0.38 ? 0.29 + Math.sin((pt - 0.38) * Math.PI) * 0.36 : 0.29 + Math.abs(Math.sin(f * 0.9)) * 0.03;
      this.cookerSteam.children.forEach((st, i) => {
        const s = ((pt * 2.2 + i * 0.16) % 1);
        st.position.set(Math.sin(i * 2 + f * 0.2) * 0.14, 0.36 + s * 0.65, 0);
        st.scale.setScalar(0.5 + s * 1.5);
      });
      this.cookerSteam.visible = true;
    } else {
      this.cookerGroup.position.x = 6.75;
      this.cookerLid.position.y = 0.29;
      this.cookerSteam.visible = false;
    }

    // Unni O2 bounce spheres (90.2s..93.8s = f 5412..5628)
    this.unniO2Bounce.visible = f >= 5412 && f < 5628;
    if (this.unniO2Bounce.visible) {
      this.unniO2Bounce.children.forEach((c, i) => {
        const bt = (tSec * 1.6 + i * 0.2) % 1;
        c.position.set((i - 2) * 0.16, 0.05 + Math.abs(Math.sin(bt * Math.PI)) * 0.28, Math.sin(i) * 0.12);
      });
    }

    // ---- CAST POSING & 60FPS MOUTH SYNC ----
    const unniMouth = mouthForSpeaker("unni", f);
    const shajiMouth = mouthForSpeaker("shaji", f);
    const crowdMouth = mouthForSpeaker("crowd", f);

    // Unni Pose & Expression
    let uExpr: Parameters<CastActor["update"]>[2]["expr"] = "calm_closed";
    let uProp: Parameters<CastActor["update"]>[2]["prop"] = null;
    let uMode: Parameters<CastActor["update"]>[2]["mode"] = "stand";
    if (f < 160) { uExpr = "squint"; uProp = "tawa"; }
    else if (f >= 310 && f < 460) { uExpr = "calm_closed"; uProp = "chaya_cup"; }
    else if (f >= 1915 && f < 2200) { uExpr = "neutral"; uProp = "cloth_wipe"; }
    else if (f >= 2690 && f < 2990) { uExpr = "calm_closed"; uProp = "chaya_pour"; }
    else if (f >= 6366) { uExpr = "calm_closed"; uProp = "pazhampori"; uMode = "bite"; }
    this.unni.update([-4.65, 0, 0.25], cam.position, { expr: uExpr, prop: uProp, mode: uMode, facing: 1, mouthOpen: unniMouth }, f);

    // Shaji Pose & Expression
    let sPos: [number, number, number] = [3.55, 0, 0.35];
    let sExpr: Parameters<CastActor["update"]>[2]["expr"] = "smug";
    let sProp: Parameters<CastActor["update"]>[2]["prop"] = null;
    let sMode: Parameters<CastActor["update"]>[2]["mode"] = "stand";
    let sFace: -1 | 0 | 1 = -1;

    if (f >= 220 && f < 880) {
      sPos = [lerp(1.5, -3.25, clamp01((f - 220) / 140)), 0, 0.45];
      sExpr = f >= 580 ? "laugh" : "smug";
      sMode = f < 360 ? "walk" : "point";
    } else if (f >= 1120 && f < 1915) {
      sPos = [-3.25, 0, 0.45];
      sExpr = f >= 1640 ? "laugh" : "smug";
      sProp = f < 1650 ? "water_bottle" : null;
      sMode = f >= 1640 && f < 1740 ? "toss" : "stand";
    } else if (f >= 2350 && f < 2700) {
      sPos = [3.85, 0, 0.35];
      sExpr = "grin";
      sFace = 0;
    } else if (f >= 2985 && f < 3920) {
      sPos = [-3.30, 0, 0.45];
      if (f < 3460) { sExpr = "smug"; sProp = "closed_board"; }
      else { sExpr = "laugh"; sProp = "thorthu_wave"; sMode = "wave"; }
    } else if (f >= 3920 && f < 5625) {
      sPos = [3.45, 0, 0.35];
      sExpr = "laugh";
      sFace = -1;
    } else if (f >= 5625 && f < 6050) {
      sPos = [3.65, 0, 0.35];
      sExpr = "purple_rage";
      sProp = f < 5900 ? "blue_bucket" : null;
      sFace = 1;
    } else if (f >= 6050) {
      sPos = [3.65, 0, 0.55];
      sExpr = "charred";
      sFace = 0;
    }
    this.shaji.update(sPos, cam.position, { expr: sExpr, prop: sProp, mode: sMode, facing: sFace, phase: (f % 45) / 45, mouthOpen: shajiMouth }, f);

    // Crowd Customers (panic chairs 875..1120, cheer Shaji 2400..2700, watch explosion 6050..6360)
    const panic = f >= 875 && f < 1150;
    const cheer = f >= 2380 && f < 2720;
    this.chairs.forEach((ch, idx) => {
      ch.rotation.z = panic ? 1.15 * (idx % 2 === 0 ? 1 : -1) : 0;
    });
    this.crowd.forEach((c, idx) => {
      let cx = -1.2 + idx * 0.9;
      let cz = 2.6 + (idx % 2) * 0.6;
      let cExpr: Parameters<CastActor["update"]>[2]["expr"] = "neutral";
      let cMode: Parameters<CastActor["update"]>[2]["mode"] = "sit";
      if (panic) {
        cx += (idx - 1.5) * 0.9;
        cz = 4.2 + idx * 0.25;
        cExpr = "shock";
        cMode = "walk";
      } else if (cheer) {
        cx = 2.7 + idx * 0.72;
        cz = 1.65 + (idx % 2) * 0.45;
        cExpr = "grin";
        cMode = "clap";
      } else if (f >= 6050) {
        cx = 0.6 + idx * 0.58;
        cz = 2.65;
        cExpr = "shock";
        cMode = "stand";
      }
      c.update([cx, 0, cz], cam.position, { expr: cExpr, mode: cMode, phase: ((f + idx * 11) % 40) / 40, mouthOpen: cheer ? crowdMouth : 0 }, f);
    });

    // Wall Street Cat puffs straight up on fireball!
    this.cat.update(f >= 6055, cam.position);

    return tmpVec;
  }
}
