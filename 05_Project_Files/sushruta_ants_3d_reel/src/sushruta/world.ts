// Stylized 3D Ancient Indian Courtyard, Operating Tables, Wet-Leaf Tear Analogy, Deep Indigo X-Ray Ant-Head Latch,
// and Golden Surgical Stapler Payoff Pedestal.
import * as THREE from "three";
import { LIGHTS } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { cameraAt, SHOTS, tmpVec } from "./story";
import { CastActor, createPigeonBillboard } from "./cast";
import {
  sandstoneTexture,
  courtyardTileTexture,
  woodPlankTexture,
  wetLeafTexture,
  clayJarTexture,
  slateSignTexture,
  royalBannerTexture,
  xrayGridTexture,
  xrayBadgeTexture,
} from "./paint";

function makePalmTree(x: number, z: number, h = 6.2, lean = 0.22): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const trunkMat = twoTone(new THREE.MeshLambertMaterial({ color: 0x7D5438 }));
  const leafMat = twoTone(new THREE.MeshLambertMaterial({ color: 0x3A8E42, side: THREE.DoubleSide }));
  const segs = 6;
  for (let i = 0; i < segs; i++) {
    const t = i / segs;
    const r0 = 0.22 * (1 - t * 0.45);
    const r1 = 0.22 * (1 - (t + 1 / segs) * 0.45);
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, h / segs + 0.08, 7), trunkMat);
    seg.position.set(Math.pow(t, 1.5) * lean * 2.0, (i + 0.5) * (h / segs), 0);
    seg.rotation.z = -t * lean;
    seg.castShadow = true;
    g.add(seg);
  }
  const topX = lean * 2.0;
  for (let a = 0; a < 7; a++) {
    const ang = (a / 7) * Math.PI * 2;
    const frond = new THREE.Mesh(new THREE.ConeGeometry(0.45, 2.8, 4), leafMat);
    frond.position.set(topX + Math.cos(ang) * 1.1, h - 0.15, Math.sin(ang) * 1.1);
    frond.rotation.z = -Math.PI * 0.38;
    frond.rotation.y = -ang;
    frond.castShadow = true;
    g.add(frond);
  }
  return g;
}

type AntModel = {
  root: THREE.Group;
  headGroup: THREE.Group;
  bodyGroup: THREE.Group;
  jawL: THREE.Group;
  jawR: THREE.Group;
  spark: THREE.Mesh;
};

function make3DAnt(scale = 1): AntModel {
  const root = new THREE.Group();
  root.scale.setScalar(scale);

  const carapaceMat = twoTone(new THREE.MeshPhongMaterial({ color: 0x362C44, shininess: 68, specular: 0x7E7096 }));
  const jawMat = twoTone(new THREE.MeshPhongMaterial({ color: 0x3D2618, shininess: 50 }));
  const eyeMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.4, 0.95, 0.35) });

  // Head Group (stays clamped when body snaps off!)
  const headGroup = new THREE.Group();
  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), carapaceMat);
  headMesh.scale.set(1.05, 0.85, 1.15);
  headMesh.castShadow = true;
  headGroup.add(headMesh);

  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), eyeMat);
    eye.position.set(s * 0.085, 0.03, 0.055);
    eye.layers.set(NOINK);
    headGroup.add(eye);
  }

  // Curved pincer mandibles
  const makeJaw = (side: number) => {
    const jg = new THREE.Group();
    jg.position.set(side * 0.045, -0.01, 0.09);
    const blade = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.14, 6), jawMat);
    blade.rotation.x = Math.PI * 0.5;
    blade.rotation.z = side * 0.38;
    blade.position.set(-side * 0.022, 0, 0.06);
    blade.castShadow = true;
    jg.add(blade);
    return jg;
  };
  const jawL = makeJaw(-1);
  const jawR = makeJaw(1);
  headGroup.add(jawL, jawR);

  // Body Group (thorax + abdomen + 6 stick legs — detaches on snap!)
  const bodyGroup = new THREE.Group();
  const thorax = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 8), carapaceMat);
  thorax.scale.set(0.85, 0.8, 1.35);
  thorax.position.set(0, 0.01, -0.17);
  thorax.castShadow = true;

  const abdomen = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 10), carapaceMat);
  abdomen.scale.set(1.0, 0.9, 1.45);
  abdomen.position.set(0, 0.04, -0.40);
  abdomen.castShadow = true;
  bodyGroup.add(thorax, abdomen);

  for (const side of [-1, 1]) {
    for (let li = 0; li < 3; li++) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.008, 0.20, 5), carapaceMat);
      leg.position.set(side * 0.11, -0.04, -0.10 - li * 0.08);
      leg.rotation.z = side * 0.85;
      leg.rotation.y = (li - 1) * 0.25;
      bodyGroup.add(leg);
    }
  }

  const spark = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 10, 10),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.7, 0.6), transparent: true, opacity: 0.9 })
  );
  spark.layers.set(NOINK);
  spark.visible = false;
  headGroup.add(spark);

  root.add(headGroup, bodyGroup);
  return { root, headGroup, bodyGroup, jawL, jawR, spark };
}

export class SushrutaWorld {
  root = new THREE.Group();
  sun = new THREE.DirectionalLight(0xffe4b8, 3.0);
  hemi = new THREE.HemisphereLight(0xdce8f7, 0xb4845e, 0.56);
  skyMat: THREE.ShaderMaterial;
  sunDisc: THREE.Mesh;

  // Cast
  sushruta: CastActor;
  rival: CastActor;
  king: CastActor;
  courtiers: CastActor[] = [];
  patient: CastActor;
  pigeon: THREE.Mesh;

  // Hook & Table A (Sushruta)
  tongsGroup = new THREE.Group();
  sushrutaAnts: AntModel[] = [];
  jarTinyAnts: THREE.Group[] = [];
  snapPuffs = new THREE.Group();

  // Workbench B (Rival)
  rivalTubeL = new THREE.Group();
  rivalTubeR = new THREE.Group();
  rivalTubeMat: THREE.MeshLambertMaterial;
  rivalThreads: THREE.Mesh[] = [];
  ripPuffs = new THREE.Group();
  royalBanner: THREE.Mesh;

  // Zone 2: Wet Leaf Analogy
  leafHalfL = new THREE.Group();
  leafHalfR = new THREE.Group();
  leafThread = new THREE.Group();

  // Zone 3: Deep Indigo X-Ray Ant Head
  xrayRoot = new THREE.Group();
  xrayJawL = new THREE.Group();
  xrayJawR = new THREE.Group();
  xrayLatchPin = new THREE.Group();
  xrayFlash: THREE.Mesh;
  xrayAtpOrbs: THREE.Mesh[] = [];
  xrayHealSeam: THREE.Mesh;

  // Zone 4: Stapler Payoff Pedestal
  staplerUpper = new THREE.Group();
  staplerGlint: THREE.Mesh;

  // Torch flames
  flames: THREE.Mesh[] = [];

  constructor(scene: THREE.Scene) {
    scene.add(this.root);

    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.camera.near = 2;
    this.sun.shadow.camera.far = 140;
    const d = 26;
    this.sun.shadow.camera.left = -d;
    this.sun.shadow.camera.right = d;
    this.sun.shadow.camera.top = d;
    this.sun.shadow.camera.bottom = -d;
    this.root.add(this.sun, this.sun.target, this.hemi);

    // Sky dome (NOINK)
    this.skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTop: { value: untone("#3D73BA") },
        uHor: { value: untone("#E8C59B") },
      },
      vertexShader: `varying vec3 vPos; void main(){ vPos = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `uniform vec3 uTop; uniform vec3 uHor; varying vec3 vPos;
        void main(){ float h = clamp(normalize(vPos).y * 2.2, 0.0, 1.0); gl_FragColor = vec4(mix(uHor, uTop, smoothstep(0.0, 1.0, h)), 1.0); }`,
    });
    const sky = new THREE.Mesh(new THREE.SphereGeometry(280, 24, 16), this.skyMat);
    sky.layers.set(NOINK);
    this.root.add(sky);

    // HDR Bloom Sun Disc
    this.sunDisc = new THREE.Mesh(
      new THREE.CircleGeometry(7.2, 24),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(2.1, 1.5, 0.85), fog: false })
    );
    this.sunDisc.layers.set(NOINK);
    this.root.add(this.sunDisc);

    // Shared materials
    const sandMat = twoTone(new THREE.MeshLambertMaterial({ map: sandstoneTexture(2, 2) }));
    const tileMat = twoTone(new THREE.MeshLambertMaterial({ map: courtyardTileTexture(14, 14) }));
    const woodMat = twoTone(new THREE.MeshLambertMaterial({ map: woodPlankTexture(2, 2) }));
    const clayMat = twoTone(new THREE.MeshLambertMaterial({ map: clayJarTexture() }));
    const coralMat = twoTone(new THREE.MeshLambertMaterial({ color: 0xD96B5A }));
    const brassMat = twoTone(new THREE.MeshPhongMaterial({ color: 0xE5B24C, shininess: 70 }));

    // Ground
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), tileMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.root.add(ground);

    // =========================================================================
    // ZONE 1 (x = 0, z = 0): ANCIENT SANDSTONE ROYAL COURTYARD
    // =========================================================================
    const court = new THREE.Group();
    this.root.add(court);

    // Raised back royal dais (z = -5.5)
    const dais = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.45, 3.6), sandMat);
    dais.position.set(0, 0.225, -5.5);
    dais.receiveShadow = true;
    dais.castShadow = true;
    court.add(dais);

    // Carved Throne at (0, 0.45, -5.8)
    const throneBase = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.55, 1.2), brassMat);
    throneBase.position.set(0, 0.72, -5.8);
    const throneBack = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.9, 0.22), sandMat);
    throneBack.position.set(0, 1.65, -6.3);
    court.add(throneBase, throneBack);

    // Sandstone colonnade pillars along back & far sides (clear of camera paths!)
    for (const px of [-7.5, -4.5, 4.5, 7.5]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 4.6, 10), sandMat);
      col.position.set(px, 2.3, -7.2);
      col.castShadow = true;
      court.add(col);
      // Oil torch sconce with HDR bloom flame
      const torch = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.08, 0.28, 8), brassMat);
      torch.position.set(px, 2.35, -6.75);
      const flame = new THREE.Mesh(
        new THREE.ConeGeometry(0.12, 0.36, 8),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.25, 0.35), fog: false })
      );
      flame.position.set(px, 2.65, -6.75);
      flame.layers.set(NOINK);
      this.flames.push(flame);
      court.add(torch, flame);
    }
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(16.5, 0.65, 1.1), sandMat);
    lintel.position.set(0, 4.8, -7.2);
    lintel.castShadow = true;
    court.add(lintel);

    // Royal Award Banner (pops on s07_crowd_clap)
    this.royalBanner = new THREE.Mesh(
      new THREE.PlaneGeometry(4.4, 1.15),
      new THREE.MeshBasicMaterial({ map: royalBannerTexture(), side: THREE.DoubleSide })
    );
    this.royalBanner.position.set(0, 3.65, -6.55);
    this.royalBanner.visible = false;
    court.add(this.royalBanner);

    // Courtyard Palms
    court.add(makePalmTree(-10.5, -4.5, 6.8, 0.22));
    court.add(makePalmTree(10.8, -5.0, 6.4, -0.2));
    court.add(makePalmTree(-11.5, 4.0, 5.8, 0.18));
    court.add(makePalmTree(11.2, 4.5, 6.1, -0.22));

    // -------------------------------------------------------------------------
    // TABLE A (x = -4.2, z = 1.5): SUSHRUTA OPERATING TABLE + GIANT BLACK ANTS
    // -------------------------------------------------------------------------
    const tableA = new THREE.Group();
    tableA.position.set(-4.2, 0, 1.5);
    court.add(tableA);

    const topA = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.14, 1.35), woodMat);
    topA.position.y = 1.05;
    topA.castShadow = true;
    topA.receiveShadow = true;
    tableA.add(topA);
    for (const lx of [-0.95, 0.95]) {
      for (const lz of [-0.52, 0.52]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.0, 0.12), woodMat);
        leg.position.set(lx, 0.5, lz);
        leg.castShadow = true;
        tableA.add(leg);
      }
    }

    // Stylized Coral Tissue Seam (2 halves meeting along Z=0)
    const halfL = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.1, 12, 1, false, 0, Math.PI), coralMat);
    halfL.rotation.z = Math.PI / 2;
    halfL.position.set(0.05, 1.21, -0.02);
    halfL.castShadow = true;
    const halfR = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.1, 12, 1, false, Math.PI, Math.PI), coralMat);
    halfR.rotation.z = Math.PI / 2;
    halfR.position.set(0.05, 1.21, 0.02);
    halfR.castShadow = true;
    tableA.add(halfL, halfR);

    // Painted Clay Ant Jar on foreground-left of Table A (doubles as parallax frame!)
    const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.25, 0.44, 14), clayMat);
    jar.position.set(-0.78, 1.34, 0.28);
    jar.castShadow = true;
    const jarRim = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.035, 8, 16), clayMat);
    jarRim.rotation.x = Math.PI / 2;
    jarRim.position.set(-0.78, 1.56, 0.28);
    tableA.add(jar, jarRim);

    for (let i = 0; i < 3; i++) {
      const tiny = new THREE.Group();
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 6), twoTone(new THREE.MeshLambertMaterial({ color: 0x1B1620 })));
      tiny.add(dot);
      tiny.position.set(-0.78, 1.59, 0.28);
      tableA.add(tiny);
      this.jarTinyAnts.push(tiny);
    }

    // Brass Tongs (for Beat 1 hook)
    const tongA = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.01, 0.9, 6), brassMat);
    tongA.position.set(0.05, 0.45, 0);
    tongA.rotation.z = 0.06;
    const tongB = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.01, 0.9, 6), brassMat);
    tongB.position.set(-0.05, 0.45, 0);
    tongB.rotation.z = -0.06;
    this.tongsGroup.add(tongA, tongB);
    this.tongsGroup.position.set(-0.15, 1.55, 0);
    tableA.add(this.tongsGroup);

    // 4 Hero Black 3D Ants along the seam!
    for (let i = 0; i < 4; i++) {
      const ant = make3DAnt(0.95);
      ant.root.position.set(-0.30 + i * 0.24, 1.33, -0.02);
      tableA.add(ant.root);
      this.sushrutaAnts.push(ant);
    }

    // Snap Comic Dust Puffs (NOINK)
    const puffMat = new THREE.MeshBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: 0.9 });
    for (let i = 0; i < 5; i++) {
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), puffMat);
      p.layers.set(NOINK);
      this.snapPuffs.add(p);
    }
    this.snapPuffs.position.set(-0.30, 1.38, -0.18);
    this.snapPuffs.visible = false;
    tableA.add(this.snapPuffs);

    // -------------------------------------------------------------------------
    // WORKBENCH B (x = +4.2, z = 1.5): RIVAL PHYSICIAN + THREAD + SLATE
    // -------------------------------------------------------------------------
    const tableB = new THREE.Group();
    tableB.position.set(4.2, 0, 1.5);
    court.add(tableB);

    const topB = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.14, 1.35), woodMat);
    topB.position.y = 1.05;
    topB.castShadow = true;
    topB.receiveShadow = true;
    tableB.add(topB);
    for (const lx of [-0.95, 0.95]) {
      for (const lz of [-0.52, 0.52]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.0, 0.12), woodMat);
        leg.position.set(lx, 0.5, lz);
        leg.castShadow = true;
        tableB.add(leg);
      }
    }

    // 600 BCE · NO ANESTHESIA slate placard
    const slate = new THREE.Mesh(
      new THREE.BoxGeometry(0.75, 0.38, 0.05),
      twoTone(new THREE.MeshLambertMaterial({ map: slateSignTexture() }))
    );
    slate.position.set(-0.56, 1.32, -0.32);
    slate.rotation.y = 0.22;
    slate.castShadow = true;
    tableB.add(slate);

    // Oversized Hemp Thread Spool + Shiny Bronze Needle
    const spool = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.32, 12), twoTone(new THREE.MeshLambertMaterial({ color: 0xD8C294 })));
    spool.position.set(0.75, 1.28, -0.25);
    spool.castShadow = true;
    const needle = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.002, 0.52, 8), brassMat);
    needle.position.set(0.62, 1.15, 0.22);
    needle.rotation.z = 1.35;
    needle.rotation.y = 0.4;
    tableB.add(spool, needle);

    // Rival's Coral Tube Seam (splits open on pressure rip in Beat 4!)
    this.rivalTubeMat = twoTone(new THREE.MeshLambertMaterial({ color: 0xD96B5A }));
    const rtL = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 1.05, 12, 1, false, 0, Math.PI), this.rivalTubeMat);
    rtL.rotation.z = Math.PI / 2;
    this.rivalTubeL.add(rtL);
    this.rivalTubeL.position.set(0, 1.24, -0.01);

    const rtR = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 1.05, 12, 1, false, Math.PI, Math.PI), this.rivalTubeMat);
    rtR.rotation.z = Math.PI / 2;
    this.rivalTubeR.add(rtR);
    this.rivalTubeR.position.set(0, 1.24, 0.01);
    tableB.add(this.rivalTubeL, this.rivalTubeR);

    // 6 Hemp Thread Stitch Loops arching cleanly over front/top of coral seam!
    const threadMat = twoTone(new THREE.MeshLambertMaterial({ color: 0xF5E6C4 }));
    for (let i = 0; i < 6; i++) {
      const st = new THREE.Mesh(new THREE.TorusGeometry(0.185, 0.022, 6, 14, Math.PI * 1.15), threadMat);
      st.rotation.y = Math.PI / 2;
      st.rotation.z = -0.15;
      st.position.set(-0.38 + i * 0.15, 1.24, 0);
      tableB.add(st);
      this.rivalThreads.push(st);
    }

    // Rip Disaster Puffs
    for (let i = 0; i < 6; i++) {
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), puffMat);
      p.layers.set(NOINK);
      this.ripPuffs.add(p);
    }
    this.ripPuffs.position.set(0, 1.35, 0);
    this.ripPuffs.visible = false;
    tableB.add(this.ripPuffs);

    // =========================================================================
    // ZONE 2 (x = -26, z = 0): WET BANANA LEAF vs THICK THREAD ANALOGY
    // =========================================================================
    const leafZone = new THREE.Group();
    leafZone.position.set(-26, 0, 0);
    this.root.add(leafZone);

    const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.5, 8), woodMat);
    postL.position.set(-1.1, 1.25, 0);
    const postR = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.5, 8), woodMat);
    postR.position.set(1.1, 1.25, 0);
    leafZone.add(postL, postR);

    const leafMat = twoTone(new THREE.MeshLambertMaterial({ map: wetLeafTexture(), side: THREE.DoubleSide }));
    const lPlaneL = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 1.35), leafMat);
    lPlaneL.position.set(-0.525, 0, 0);
    this.leafHalfL.add(lPlaneL);
    this.leafHalfL.position.set(0, 1.55, 0);

    const lPlaneR = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 1.35), leafMat);
    lPlaneR.position.set(0.525, 0, 0);
    this.leafHalfR.add(lPlaneR);
    this.leafHalfR.position.set(0, 1.55, 0);
    leafZone.add(this.leafHalfL, this.leafHalfR);

    const pullRope = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.8, 8), threadMat);
    pullRope.position.set(0, 0.65, 0.08);
    const pullNeedle = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.25, 8), brassMat);
    pullNeedle.position.set(0, 1.55, 0.08);
    this.leafThread.add(pullRope, pullNeedle);
    this.leafThread.position.set(0, 1.45, 0);
    leafZone.add(this.leafThread);

    // =========================================================================
    // ZONE 3 (x = +28, z = 0): DEEP INDIGO X-RAY ANT-HEAD CATCH-AND-LATCH
    // =========================================================================
    this.xrayRoot.position.set(28, 0, 0);
    this.root.add(this.xrayRoot);

    const xFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 18),
      twoTone(new THREE.MeshLambertMaterial({ map: xrayGridTexture(5, 5) }))
    );
    xFloor.rotation.x = -Math.PI / 2;
    xFloor.position.y = 0.02;
    this.xrayRoot.add(xFloor);

    const xBack = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 10),
      new THREE.MeshBasicMaterial({ map: xrayGridTexture(5, 3) })
    );
    xBack.position.set(0, 4.5, -5.5);
    xBack.layers.set(NOINK);
    this.xrayRoot.add(xBack);

    // X-Ray Badges
    const badgeLock = new THREE.Mesh(
      new THREE.PlaneGeometry(1.75, 0.65),
      new THREE.MeshBasicMaterial({ map: xrayBadgeTexture("MECHANICAL LOCK", "0 ENERGY NEEDED") })
    );
    badgeLock.position.set(0, 2.95, -0.6);
    badgeLock.layers.set(NOINK);
    this.xrayRoot.add(badgeLock);

    // Translucent Glowing Cyan Ant Head Shell
    const shellMat = new THREE.MeshBasicMaterial({
      color: 0x38BDF8,
      transparent: true,
      opacity: 0.28,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const shell = new THREE.Mesh(new THREE.SphereGeometry(0.92, 24, 18), shellMat);
    shell.scale.set(1.12, 0.86, 1.15);
    shell.position.set(0, 1.65, 0);
    shell.layers.set(NOINK);
    this.xrayRoot.add(shell);

    const shellWire = new THREE.Mesh(
      new THREE.SphereGeometry(0.93, 14, 10),
      new THREE.MeshBasicMaterial({ color: 0x67E8F9, wireframe: true, transparent: true, opacity: 0.45 })
    );
    shellWire.scale.set(1.12, 0.86, 1.15);
    shellWire.position.set(0, 1.65, 0);
    shellWire.layers.set(NOINK);
    this.xrayRoot.add(shellWire);

    // Closer Muscles + Mechanical Catch Pin inside head!
    const muscleMat = twoTone(new THREE.MeshLambertMaterial({ color: 0xF59E0B }));
    const muscleL = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.09, 0.85, 8), muscleMat);
    muscleL.position.set(-0.36, 1.65, -0.2);
    muscleL.rotation.z = -0.35;
    const muscleR = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.09, 0.85, 8), muscleMat);
    muscleR.position.set(0.36, 1.65, -0.2);
    muscleR.rotation.z = 0.35;
    this.xrayRoot.add(muscleL, muscleR);

    // Mechanical Catch Latch Gear/Bolt
    const latchWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.14, 12), brassMat);
    latchWheel.rotation.x = Math.PI / 2;
    const latchBar = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.10, 0.12), brassMat);
    this.xrayLatchPin.add(latchWheel, latchBar);
    this.xrayLatchPin.position.set(0, 1.65, 0.25);
    this.xrayRoot.add(this.xrayLatchPin);

    // X-Ray Mandibles
    const xJawMat = new THREE.MeshBasicMaterial({ color: 0xA5F3FC });
    const makeXJaw = (side: number) => {
      const jg = new THREE.Group();
      jg.position.set(side * 0.42, 1.58, 0.72);
      const blade = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.85, 6), xJawMat);
      blade.rotation.x = Math.PI * 0.5;
      blade.rotation.z = side * 0.35;
      blade.position.set(-side * 0.14, 0, 0.38);
      blade.layers.set(NOINK);
      jg.add(blade);
      return jg;
    };
    this.xrayJawL = makeXJaw(-1);
    this.xrayJawR = makeXJaw(1);
    this.xrayRoot.add(this.xrayJawL, this.xrayJawR);

    // Lock HDR Flash Sphere (subtle, keeps golden catch gear readable)
    this.xrayFlash = new THREE.Mesh(
      new THREE.SphereGeometry(0.15, 12, 10),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(1.2, 2.0, 2.2), transparent: true, opacity: 0.55 })
    );
    this.xrayFlash.position.set(0, 1.65, 0.35);
    this.xrayFlash.layers.set(NOINK);
    this.xrayFlash.visible = false;
    this.xrayRoot.add(this.xrayFlash);

    // 8 ATP Energy Orbs that drain out in s12_xray_atp!
    for (let i = 0; i < 8; i++) {
      const orb = new THREE.Mesh(
        new THREE.SphereGeometry(0.08, 10, 8),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.9, 0.4), transparent: true, opacity: 0.95 })
      );
      orb.layers.set(NOINK);
      this.xrayRoot.add(orb);
      this.xrayAtpOrbs.push(orb);
    }

    // Healed green-gold tissue seam below X-Ray head
    this.xrayHealSeam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.18, 1.2, 12),
      twoTone(new THREE.MeshLambertMaterial({ color: 0x4EC48E }))
    );
    this.xrayHealSeam.rotation.z = Math.PI / 2;
    this.xrayHealSeam.position.set(0, 1.32, 1.12);
    this.xrayRoot.add(this.xrayHealSeam);

    // =========================================================================
    // ZONE 4 (x = 0, z = 18): SURGICAL STAPLER MORPH PAYOFF PEDESTAL
    // =========================================================================
    const pedZone = new THREE.Group();
    pedZone.position.set(0, 0, 18);
    this.root.add(pedZone);

    const ped = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.95, 1.5), sandMat);
    ped.position.y = 0.475;
    ped.castShadow = true;
    ped.receiveShadow = true;
    pedZone.add(ped);

    // Left Display: Locked Ant Head on Brass Ring
    const antPedRing = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.42, 0.1, 14), brassMat);
    antPedRing.position.set(-0.78, 1.0, 0.1);
    const heroAnt = make3DAnt(2.2);
    heroAnt.bodyGroup.visible = false;
    heroAnt.jawL.rotation.y = 0.25;
    heroAnt.jawR.rotation.y = -0.25;
    heroAnt.root.position.set(-0.78, 1.22, 0.05);
    pedZone.add(antPedRing, heroAnt.root);

    // Right Display: Sleek Chrome + Teal Modern 3D Surgical Stapler!
    const chromeMat = twoTone(new THREE.MeshPhongMaterial({ color: 0xD8E2EC, shininess: 90, specular: 0xFFFFFF }));
    const tealMat = twoTone(new THREE.MeshLambertMaterial({ color: 0x149B8E }));
    const anvil = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.11, 0.34), chromeMat);
    anvil.position.set(0.78, 1.04, 0.1);
    anvil.castShadow = true;
    pedZone.add(anvil);

    const upperArm = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.14, 0.34), chromeMat);
    upperArm.position.set(-0.55, 0.08, 0);
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.22, 0.38), tealMat);
    grip.position.set(-0.2, 0.18, 0);
    const stapleTip = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.30), brassMat);
    stapleTip.position.set(-1.05, -0.02, 0);
    this.staplerUpper.add(upperArm, grip, stapleTip);
    this.staplerUpper.position.set(1.32, 1.12, 0.1);
    pedZone.add(this.staplerUpper);

    this.staplerGlint = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 10, 8),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.9, 0.9), transparent: true, opacity: 0.75 })
    );
    this.staplerGlint.position.set(0.28, 1.12, 0.12);
    this.staplerGlint.layers.set(NOINK);
    this.staplerGlint.visible = false;
    pedZone.add(this.staplerGlint);

    // =========================================================================
    // CAST ACTORS
    // =========================================================================
    this.sushruta = new CastActor("sushruta", 1.88, 11);
    this.rival = new CastActor("rival", 1.94, 22);
    this.king = new CastActor("king", 1.92, 33);
    this.courtiers = [
      new CastActor("courtier1", 1.84, 41),
      new CastActor("courtier2", 1.78, 52),
      new CastActor("courtier3", 1.86, 63),
    ];
    this.patient = new CastActor("patient", 1.84, 77);
    this.pigeon = createPigeonBillboard(0.42);
    this.pigeon.position.set(-5.15, 1.12, 1.2);

    this.root.add(
      this.sushruta.group,
      this.rival.group,
      this.king.group,
      ...this.courtiers.map((c) => c.group),
      this.patient.group,
      this.pigeon
    );
  }

  update(shotId: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene): THREE.Vector3 {
    const s = SHOTS[shotId] ?? SHOTS[0];
    const lp = LIGHTS[s.light];

    // Lighting & Sky
    const az = (lp.az * Math.PI) / 180;
    const el = (lp.el * Math.PI) / 180;
    this.sun.position.set(Math.cos(el) * Math.sin(az) * 40, Math.sin(el) * 40, Math.cos(el) * Math.cos(az) * 40);
    this.sun.color.set(lp.sunCol);
    this.sun.intensity = lp.sunI;
    this.hemi.color.set(lp.sky);
    this.hemi.groundColor.set(lp.ground);
    this.hemi.intensity = lp.hemiI;

    TONE.uLitCol.value.set(...lp.lit);
    TONE.uShadeCol.value.set(...lp.shade);
    TONE.uShadeLift.value.set(...lp.lift);
    TONE.uLambert.value = lp.lambert;
    TONE.uSideK.value = lp.sideK;
    TONE.uTerm.value = lp.term;
    TONE.uBounce.value.set(...lp.bounce);
    TONE.uSat.value = lp.sat;

    CHAR.uCharTint.value.set(...lp.charTint);
    CHAR.uCharShade.value = lp.charShade;
    CHAR.uGrad.value = lp.charGrad;
    CHAR.uBodyGrad.value = lp.bodyGrad;
    CHAR.uSideTint.value.set(...lp.sideTint);

    this.skyMat.uniforms.uTop.value.copy(untone(lp.top));
    this.skyMat.uniforms.uHor.value.copy(untone(lp.hor));
    scene.fog = new THREE.Fog(lp.fog, lp.fogNear, lp.fogFar);

    this.sunDisc.visible = s.light === "breeze";
    this.sunDisc.position.set(16, 19, -45);
    this.sunDisc.lookAt(cam.position);

    // Camera
    const c = cameraAt(shotId, f);
    cam.position.set(c.pos[0], c.pos[1], c.pos[2]);
    cam.fov = c.fov;
    cam.updateProjectionMatrix();
    tmpVec.set(c.look[0], c.look[1], c.look[2]);
    cam.lookAt(tmpVec);
    if (c.roll) cam.rotateZ(c.roll);

    // Torch flicker
    this.flames.forEach((fl, i) => {
      fl.scale.set(1, 0.9 + 0.22 * Math.sin(f * 0.45 + i), 1);
    });

    // Tiny ants scuttling on clay jar rim
    this.jarTinyAnts.forEach((a, i) => {
      const ang = f * 0.09 + i * 2.1;
      a.position.set(-0.78 + Math.cos(ang) * 0.19, 1.59, 0.28 + Math.sin(ang) * 0.19);
    });

    // ---- Beat 1 & Beat 2: Sushruta's 4 Ants & Hook Snap ----
    // Ant 0 clamps in s00 (0..128), body snaps off at f >= 128!
    const bite0 = Math.min(1, Math.max(0, (f - 60) / 45));
    this.sushrutaAnts[0].root.visible = true;
    this.sushrutaAnts[0].root.position.set(-0.30, f < 128 ? 1.55 - bite0 * 0.22 : 1.33, -0.02);
    this.sushrutaAnts[0].jawL.rotation.y = (1 - bite0) * 0.45 + 0.15;
    this.sushrutaAnts[0].jawR.rotation.y = -((1 - bite0) * 0.45 + 0.15);
    this.sushrutaAnts[0].bodyGroup.visible = f < 131;
    this.sushrutaAnts[0].spark.visible = f >= 131 && f < 142;

    this.tongsGroup.visible = f < 134;
    this.tongsGroup.position.set(-0.30, f < 128 ? 1.85 - bite0 * 0.22 : 1.65, -0.02);

    this.snapPuffs.visible = f >= 130 && f < 155;
    if (this.snapPuffs.visible) {
      const pt = (f - 130) / 25;
      this.snapPuffs.children.forEach((ch, idx) => {
        const a = (idx / 5) * Math.PI * 2;
        ch.position.set(Math.cos(a) * pt * 0.35, pt * 0.22, Math.sin(a) * pt * 0.35);
        ch.scale.setScalar(1.2 - pt * 0.9);
      });
    }

    // Ants 1..3 lock in sequence during s08 & s09 (f=860..1039)
    for (let i = 1; i < 4; i++) {
      const ant = this.sushrutaAnts[i];
      const appearAt = 850 + i * 32;
      const snapAt = 955 + i * 22;
      ant.root.visible = f >= appearAt;
      const clampT = Math.min(1, Math.max(0, (f - appearAt) / 20));
      ant.root.position.set(-0.30 + i * 0.24, 1.48 - clampT * 0.15, -0.02);
      ant.jawL.rotation.y = (1 - clampT) * 0.42 + 0.15;
      ant.jawR.rotation.y = -((1 - clampT) * 0.42 + 0.15);
      ant.bodyGroup.visible = f < snapAt;
      ant.spark.visible = f >= snapAt && f < snapAt + 9;
    }

    // ---- Beat 2 & Beat 4: Rival Workbench B Stitches & Pressure Rip ----
    const sewProgress = Math.min(1, Math.max(0, (f - 695) / 48));
    this.rivalThreads.forEach((th, i) => {
      th.visible = f >= 695 && sewProgress > i / 6 && f < 1626;
    });
    this.royalBanner.visible = f >= 748 && f < 820;

    if (f >= 1512 && f < 1625) {
      // Swelling pressure red pulse
      const pulse = 0.5 + 0.5 * Math.sin(f * 0.55);
      this.rivalTubeMat.color.setRGB(0.85 + 0.15 * pulse, 0.42 - 0.18 * pulse, 0.35 - 0.16 * pulse);
      this.rivalTubeL.position.z = -0.01 - 0.015 * pulse;
      this.rivalTubeR.position.z = 0.01 + 0.015 * pulse;
      this.ripPuffs.visible = false;
    } else if (f >= 1625 && f < 1675) {
      // RIP OPEN!
      const rt = Math.min(1, (f - 1625) / 14);
      this.rivalTubeMat.color.setHex(0xB83232);
      this.rivalTubeL.position.z = -0.01 - rt * 0.24;
      this.rivalTubeR.position.z = 0.01 + rt * 0.24;
      this.ripPuffs.visible = f < 1650;
      const pT = (f - 1625) / 25;
      this.ripPuffs.children.forEach((ch, idx) => {
        const a = (idx / 6) * Math.PI * 2;
        ch.position.set(Math.cos(a) * pT * 0.45, pT * 0.4, Math.sin(a) * pT * 0.45);
        ch.scale.setScalar(1.3 - pT * 0.85);
      });
    } else {
      this.rivalTubeMat.color.setHex(0xD96B5A);
      this.rivalTubeL.position.z = -0.01;
      this.rivalTubeR.position.z = 0.01;
      this.ripPuffs.visible = false;
    }

    // ---- Beat 3 Zone 2: Wet Banana Leaf Tear (f=1039..1224) ----
    const tearT = Math.min(1, Math.max(0, (f - 1105) / 68));
    this.leafHalfL.rotation.z = tearT * 0.26;
    this.leafHalfL.position.x = -tearT * 0.22;
    this.leafHalfR.rotation.z = -tearT * 0.26;
    this.leafHalfR.position.x = tearT * 0.22;
    this.leafThread.position.y = 1.45 + tearT * 0.85;

    // ---- Beat 3 Zone 3: Deep Indigo X-Ray Ant Head Catch-and-Latch (f=1224..1512) ----
    const lockT = Math.min(1, Math.max(0, (f - 1255) / 55));
    this.xrayJawL.rotation.y = (1 - lockT) * 0.48 + 0.16;
    this.xrayJawR.rotation.y = -((1 - lockT) * 0.48 + 0.16);
    this.xrayLatchPin.rotation.z = lockT * 1.15;
    this.xrayFlash.visible = f >= 1308 && f < 1326;
    if (this.xrayFlash.visible) {
      const fl = (f - 1308) / 18;
      this.xrayFlash.scale.setScalar(1.0 + fl * 1.4);
    }

    const drainT = Math.min(1, Math.max(0, (f - 1365) / 70));
    this.xrayAtpOrbs.forEach((orb, i) => {
      const a = (i / 8) * Math.PI * 2 + f * 0.03;
      const radOut = 0.35 + drainT * 1.45;
      orb.position.set(Math.cos(a) * radOut, 1.65 + drainT * 0.9, Math.sin(a) * radOut * 0.6);
      orb.scale.setScalar(Math.max(0.01, 1 - drainT));
      orb.visible = drainT < 0.98;
    });
    const healT = Math.min(1, Math.max(0, (f - 1465) / 40));
    this.xrayRoot.position.y = healT * 0.12;

    // ---- Beat 4 Zone 4: Surgical Stapler Snap (f=1751..1950) ----
    const stClamp = Math.min(1, Math.max(0, (f - 1835) / 24));
    this.staplerUpper.rotation.z = (1 - stClamp) * 0.35;
    this.staplerGlint.visible = f >= 1858 && f < 1874;

    // ---- Cast Positions & Expressions ----
    const rivalRage = f >= 1630;
    const isClap = f >= 750 && f < 817;
    const isLaugh = f >= 173 && f < 355;

    this.sushruta.update(
      [-4.2, 0, 0.35],
      cam.position,
      {
        expr: f >= 1675 ? "grin" : f >= 817 ? "calm_closed" : "stern",
        mode: f < 134 || (f >= 817 && f < 1039) ? "tongs" : "stand",
        prop: f < 134 || (f >= 817 && f < 1039) ? "tongs" : "jar",
        facing: 1,
        leanDeg: f < 134 ? 4 : 0,
      },
      f
    );

    this.rival.update(
      [2.7, 0, 0.2],
      cam.position,
      {
        expr: rivalRage ? "purple_rage" : f >= 511 && f < 692 ? "laugh" : f >= 692 && f < 817 ? "smug" : "smug",
        mode: f >= 692 && f < 750 ? "sew" : f >= 511 && f < 633 ? "point" : "stand",
        prop: "needle",
        facing: -1,
        leanDeg: rivalRage ? -6 : f >= 511 && f < 692 ? 4 : 0,
      },
      f
    );

    this.king.update(
      [0, 0.45, -5.2],
      cam.position,
      {
        expr: rivalRage ? "shock" : isClap ? "grin" : isLaugh ? "laugh" : "neutral",
        mode: isClap ? "clap" : "sit",
        prop: isClap ? null : "goblet",
        facing: 0,
      },
      f
    );

    const courtPos: [number, number, number][] = [
      [-2.4, 0, -3.5],
      [2.2, 0, -3.6],
      [-1.0, 0, -3.9],
    ];
    this.courtiers.forEach((cActor, idx) => {
      cActor.update(
        courtPos[idx],
        cam.position,
        {
          expr: rivalRage ? "shock" : isClap ? "grin" : isLaugh ? "laugh" : "neutral",
          mode: isClap ? "clap" : "stand",
          facing: idx === 0 ? 1 : -1,
        },
        f
      );
    });

    const patX = f >= 1675 ? THREE.MathUtils.lerp(-2.5, -1.65, Math.min(1, (f - 1675) / 70)) : -2.6;
    this.patient.update(
      [patX, 0, 0.15],
      cam.position,
      {
        expr: f >= 1675 ? "grin" : "nervous",
        mode: f >= 1675 ? "walk" : "stand",
        phase: f >= 1675 ? (f - 1675) / 24 : 0,
        facing: 1,
      },
      f
    );

    this.pigeon.lookAt(cam.position.x, 1.12, cam.position.z);
    if (f >= 130 && f < 170) {
      this.pigeon.position.y = 1.12 + Math.abs(Math.sin((f - 130) * 0.4)) * 0.25;
    } else {
      this.pigeon.position.y = 1.12;
    }

    return tmpVec;
  }
}
