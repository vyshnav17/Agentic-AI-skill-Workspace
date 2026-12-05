// Stylized 3D Kerala Village Sets: Traditional Nalukettu (laterite + clay tiles + wood tattu + open nadumuttam)
// vs Modern Concrete RCC Villa (4x AC fans + glass + banner), plus KSEB pole, April thermometer, baking car,
// Beat 3 X-ray thermal/airflow cutaways, foreground framing props, crow gag, and cartoon steam puffs.
import * as THREE from "three";
import { LIGHTS } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { cameraAt, SHOTS, tmpVec } from "./story";
import { CastActor, createCrowBillboard } from "./cast";
import {
  lateriteTexture,
  clayTileTexture,
  woodPlankTexture,
  concreteWallTexture,
  lateriteGroundTexture,
  acBannerTexture,
  aprilCalendarTexture,
  newspaperTexture,
  ksebSignTexture,
  acOffPanelTexture,
} from "./paint";

function makePalmTree(x: number, z: number, h = 6.4, lean = 0.24): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const trunkMat = twoTone(new THREE.MeshLambertMaterial({ color: 0x7D5438 }));
  const leafMat = twoTone(new THREE.MeshLambertMaterial({ color: 0x3A8E42, side: THREE.DoubleSide }));
  const segs = 6;
  for (let i = 0; i < segs; i++) {
    const t = i / segs;
    const r0 = 0.23 * (1 - t * 0.45);
    const r1 = 0.23 * (1 - (t + 1 / segs) * 0.45);
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, h / segs + 0.08, 7), trunkMat);
    seg.position.set(Math.pow(t, 1.5) * lean * 2.1, (i + 0.5) * (h / segs), 0);
    seg.rotation.z = -t * lean;
    seg.castShadow = true;
    g.add(seg);
  }
  const topX = lean * 2.1;
  const topY = h;
  for (let a = 0; a < 7; a++) {
    const ang = (a / 7) * Math.PI * 2;
    const frond = new THREE.Mesh(new THREE.ConeGeometry(0.46, 2.9, 4), leafMat);
    frond.position.set(topX + Math.cos(ang) * 1.15, topY - 0.15, Math.sin(ang) * 1.15);
    frond.rotation.z = -Math.PI * 0.38;
    frond.rotation.y = -ang;
    frond.castShadow = true;
    g.add(frond);
  }
  return g;
}

function makeBananaCluster(x: number, z: number): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const stemMat = twoTone(new THREE.MeshLambertMaterial({ color: 0x5E7A38 }));
  const leafMat = twoTone(new THREE.MeshLambertMaterial({ color: 0x4CA340, side: THREE.DoubleSide }));
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 1.9, 7), stemMat);
  stem.position.y = 0.95;
  stem.castShadow = true;
  g.add(stem);
  for (let i = 0; i < 5; i++) {
    const ang = (i / 5) * Math.PI * 2;
    const leaf = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 1.65), leafMat);
    leaf.position.set(Math.cos(ang) * 0.65, 1.85, Math.sin(ang) * 0.65);
    leaf.rotation.y = -ang + Math.PI / 2;
    leaf.rotation.x = 1.05;
    leaf.castShadow = true;
    g.add(leaf);
  }
  return g;
}

export class NalukettuWorld {
  root = new THREE.Group();
  sun = new THREE.DirectionalLight(0xffe4b8, 2.9);
  hemi = new THREE.HemisphereLight(0xdcecff, 0xb48d6d, 0.55);
  skyMat: THREE.ShaderMaterial;

  // Cast
  ashari: CastActor;
  contractor: CastActor;
  villagers: CastActor[] = [];
  crow: THREE.Mesh;

  // Dynamic set pieces
  naluFrontWall = new THREE.Group();
  concFrontWall = new THREE.Group();
  concGlassMat: THREE.MeshPhongMaterial;
  concSlabMat: THREE.MeshLambertMaterial;
  acBlades: THREE.Group[] = [];
  acOffPanel: THREE.Mesh;
  heatArrowsGroup = new THREE.Group();
  airflowGroup = new THREE.Group();
  steamGroup = new THREE.Group();
  ksebSparkMesh: THREE.Mesh;
  thermMercury: THREE.Mesh;
  carHeatRays = new THREE.Group();
  newspaperProp: THREE.Mesh;
  fgBrickStack = new THREE.Group();
  fgPalmFrond = new THREE.Group();
  sunDisc: THREE.Mesh;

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
        uTop: { value: untone("#3E7FD2") },
        uHor: { value: untone("#B8D0EC") },
      },
      vertexShader: `varying vec3 vPos; void main(){ vPos = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `uniform vec3 uTop; uniform vec3 uHor; varying vec3 vPos;
        void main(){ float h = clamp(normalize(vPos).y * 2.2, 0.0, 1.0); gl_FragColor = vec4(mix(uHor, uTop, smoothstep(0.0, 1.0, h)), 1.0); }`,
    });
    const sky = new THREE.Mesh(new THREE.SphereGeometry(280, 24, 16), this.skyMat);
    sky.layers.set(NOINK);
    this.root.add(sky);

    // HDR Bloom Sun Disc (for golden heat & breeze evening shots)
    this.sunDisc = new THREE.Mesh(
      new THREE.CircleGeometry(7.5, 24),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(2.0, 1.45, 0.85), fog: false })
    );
    this.sunDisc.layers.set(NOINK);
    this.root.add(this.sunDisc);

    // Ground (Kerala red laterite soil + village road)
    const groundMat = twoTone(new THREE.MeshLambertMaterial({ map: lateriteGroundTexture(14, 14) }));
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.root.add(ground);

    const roadMat = twoTone(new THREE.MeshLambertMaterial({ color: 0x524E59 }));
    const road = new THREE.Mesh(new THREE.BoxGeometry(120, 0.08, 4.4), roadMat);
    road.position.set(-5, 0.03, 9.8);
    road.receiveShadow = true;
    this.root.add(road);

    // Textures
    const latTex = lateriteTexture(2, 1.5);
    const tileTex = clayTileTexture(3, 2);
    const woodTex = woodPlankTexture(2, 2);
    const concTex = concreteWallTexture(2, 2);

    const latMat = twoTone(new THREE.MeshLambertMaterial({ map: latTex }));
    const tileMat = twoTone(new THREE.MeshLambertMaterial({ map: tileTex }));
    const woodMat = twoTone(new THREE.MeshLambertMaterial({ map: woodTex }));
    const concMat = twoTone(new THREE.MeshLambertMaterial({ map: concTex }));

    // =========================================================================
    // PLOT A (x = -6.5, z = 0): TRADITIONAL KERALA NALUKETTU
    // =========================================================================
    const nalu = new THREE.Group();
    nalu.position.set(-6.5, 0, 0);
    this.root.add(nalu);

    // Raised laterite plinth + courtyard sunken center
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.42, 7.6), latMat);
    plinth.position.y = 0.21;
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    nalu.add(plinth);

    // Back, left, right thick porous laterite walls (30-75cm visual mass)
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.1, 0.52), latMat);
    backWall.position.set(0, 1.95, -3.25);
    backWall.castShadow = true;
    backWall.receiveShadow = true;
    nalu.add(backWall);

    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.52, 3.1, 6.8), latMat);
    leftWall.position.set(-3.35, 1.95, 0);
    leftWall.castShadow = true;
    leftWall.receiveShadow = true;
    nalu.add(leftWall);

    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.52, 3.1, 6.8), latMat);
    rightWall.position.set(3.35, 1.95, 0);
    rightWall.castShadow = true;
    rightWall.receiveShadow = true;
    nalu.add(rightWall);

    // Front veranda pillars + open front wall group (hides during Cutaway Shots 11-12)
    for (const px of [-3.1, -1.3, 1.3, 3.1]) {
      const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 3.0, 8), woodMat);
      pil.position.set(px, 1.9, 3.25);
      pil.castShadow = true;
      nalu.add(pil);
    }
    const frontL = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.2, 0.45), latMat);
    frontL.position.set(-2.2, 1.5, 2.8);
    frontL.castShadow = true;
    const frontR = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.2, 0.45), latMat);
    frontR.position.set(2.2, 1.5, 2.8);
    frontR.castShadow = true;
    this.naluFrontWall.add(frontL, frontR);
    nalu.add(this.naluFrontWall);

    // Wooden charupadi bench inside veranda
    const bench = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.45, 0.85), woodMat);
    bench.position.set(-0.2, 0.65, 1.15);
    bench.castShadow = true;
    nalu.add(bench);

    // 4-sided pitched clay tile roof framing open central Nadumuttam hole (3.2m x 3.2m!)
    const roofSpecs: Array<{ pos: [number, number, number]; size: [number, number, number]; rotX?: number; rotZ?: number }> = [
      { pos: [0, 4.05, -2.55], size: [8.2, 0.24, 2.9], rotX: 0.36 },
      { pos: [0, 4.05, 2.55], size: [8.2, 0.24, 2.9], rotX: -0.36 },
      { pos: [-2.55, 4.05, 0], size: [2.9, 0.24, 8.2], rotZ: -0.36 },
      { pos: [2.55, 4.05, 0], size: [2.9, 0.24, 8.2], rotZ: 0.36 },
    ];
    for (const rs of roofSpecs) {
      const slope = new THREE.Mesh(new THREE.BoxGeometry(...rs.size), tileMat);
      slope.position.set(...rs.pos);
      if (rs.rotX) slope.rotation.x = rs.rotX;
      if (rs.rotZ) slope.rotation.z = rs.rotZ;
      slope.castShadow = true;
      slope.receiveShadow = true;
      nalu.add(slope);

      // Wooden tattu ceiling layer just below clay tiles
      const tattu = new THREE.Mesh(new THREE.BoxGeometry(rs.size[0] * 0.96, 0.14, rs.size[2] * 0.96), woodMat);
      tattu.position.set(rs.pos[0], rs.pos[1] - 0.26, rs.pos[2]);
      if (rs.rotX) tattu.rotation.x = rs.rotX;
      if (rs.rotZ) tattu.rotation.z = rs.rotZ;
      nalu.add(tattu);
    }

    // Timber rafter beam along the open Nadumuttam rim (Ashari saws this in Shot 0)
    const rimBeam = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.18, 0.22), woodMat);
    rimBeam.position.set(0, 3.65, -1.15);
    rimBeam.castShadow = true;
    nalu.add(rimBeam);

    // =========================================================================
    // PLOT B (x = +6.5, z = 0): MODERN WHITE CONCRETE RCC VILLA + 4x AC
    // =========================================================================
    const conc = new THREE.Group();
    conc.position.set(6.5, 0, 0);
    this.root.add(conc);

    const concPlinth = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.36, 7.0), concMat);
    concPlinth.position.y = 0.18;
    concPlinth.receiveShadow = true;
    conc.add(concPlinth);

    const cBack = new THREE.Mesh(new THREE.BoxGeometry(6.8, 3.4, 0.35), concMat);
    cBack.position.set(0, 2.05, -3.0);
    cBack.castShadow = true;
    cBack.receiveShadow = true;
    conc.add(cBack);

    const cLeft = new THREE.Mesh(new THREE.BoxGeometry(0.35, 3.4, 6.2), concMat);
    cLeft.position.set(-3.2, 2.05, 0);
    cLeft.castShadow = true;
    conc.add(cLeft);

    const cRight = new THREE.Mesh(new THREE.BoxGeometry(0.35, 3.4, 6.2), concMat);
    cRight.position.set(3.2, 2.05, 0);
    cRight.castShadow = true;
    conc.add(cRight);

    // Concrete Flat RCC Roof Slab (turns HDR orange-red during Beat 3 heat!)
    this.concSlabMat = twoTone(new THREE.MeshLambertMaterial({ map: concTex }));
    const cRoof = new THREE.Mesh(new THREE.BoxGeometry(7.3, 0.32, 6.8), this.concSlabMat);
    cRoof.position.set(0, 3.85, 0);
    cRoof.castShadow = true;
    cRoof.receiveShadow = true;
    conc.add(cRoof);

    // Front concrete facade + glossy blue glass window (foreground mullions in Shot 6!)
    const cFrontTop = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.9, 0.32), concMat);
    cFrontTop.position.set(0, 3.25, 2.95);
    const cFrontBot = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.85, 0.32), concMat);
    cFrontBot.position.set(0, 0.78, 2.95);
    const cFrontL = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.8, 0.32), concMat);
    cFrontL.position.set(-2.55, 2.0, 2.95);
    const cFrontR = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.8, 0.32), concMat);
    cFrontR.position.set(2.55, 2.0, 2.95);
    // Window mullion bars (at side of window so center sight-line stays clear in Shot 6!)
    const mullionMat = twoTone(new THREE.MeshLambertMaterial({ color: 0x222632 }));
    const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.75, 0.38), mullionMat);
    mullionV.position.set(1.25, 2.0, 2.96);
    const mullionV2 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.75, 0.38), mullionMat);
    mullionV2.position.set(-1.25, 2.0, 2.96);
    this.concGlassMat = new THREE.MeshPhongMaterial({
      color: 0x7ED0F5,
      specular: 0xFFFFFF,
      shininess: 80,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    });
    const glassPane = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.7), this.concGlassMat);
    glassPane.position.set(0, 2.0, 2.95);
    this.concFrontWall.add(cFrontTop, cFrontBot, cFrontL, cFrontR, mullionV, mullionV2, glassPane);
    conc.add(this.concFrontWall);

    // Interior red sofa inside Concrete room
    const sofaMat = twoTone(new THREE.MeshLambertMaterial({ color: 0xB83B44 }));
    const sofa = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.75, 0.95), sofaMat);
    sofa.position.set(0, 0.74, -1.6);
    conc.add(sofa);

    // 4x AC Outdoor Units mounted on left wall (facing camera/courtyard at x = -3.45)
    const acBoxMat = twoTone(new THREE.MeshLambertMaterial({ color: 0xE6E9F0 }));
    const fanMat = twoTone(new THREE.MeshLambertMaterial({ color: 0x262936 }));
    for (let i = 0; i < 4; i++) {
      const unit = new THREE.Group();
      unit.position.set(-3.45, 2.15 + (i >= 2 ? 0.85 : 0), -1.2 + (i % 2) * 2.4);
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.68, 0.95), acBoxMat);
      box.castShadow = true;
      unit.add(box);
      const blades = new THREE.Group();
      blades.position.set(-0.25, 0, 0);
      for (let b = 0; b < 3; b++) {
        const bl = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.36, 0.1), fanMat);
        bl.rotation.x = (b / 3) * Math.PI * 2;
        blades.add(bl);
      }
      unit.add(blades);
      this.acBlades.push(blades);
      conc.add(unit);
    }

    // Banner "4x AC LUXURY" on Concrete roof
    const bannerMat = new THREE.MeshBasicMaterial({ map: acBannerTexture() });
    const banner = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.1, 0.16), bannerMat);
    banner.position.set(0, 4.65, 2.4);
    conc.add(banner);

    // "4x AC: OFF" glowing panel inside Shot 15
    this.acOffPanel = new THREE.Mesh(
      new THREE.PlaneGeometry(1.75, 0.88),
      new THREE.MeshBasicMaterial({ map: acOffPanelTexture() })
    );
    this.acOffPanel.position.set(1.5, 2.3, -2.78);
    conc.add(this.acOffPanel);

    // =========================================================================
    // COMPOUND FENCE + FOREGROUND PROPS + CROW GAG + KSEB POLE + INSERTS
    // =========================================================================
    // Wooden/laterite fence at x = 0 separating plots
    for (let fz = -2.5; fz <= 5.5; fz += 2.0) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.26, 1.35, 0.26), woodMat);
      post.position.set(0, 0.675, fz);
      post.castShadow = true;
      this.root.add(post);
    }
    const rail1 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 8.5), woodMat);
    rail1.position.set(0, 0.95, 1.5);
    const rail2 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 8.5), woodMat);
    rail2.position.set(0, 0.5, 1.5);
    this.root.add(rail1, rail2);

    // Foreground brick stack for Shot 4 framing (bottom right of frame)
    for (let b = 0; b < 4; b++) {
      const br = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.26, 0.32), latMat);
      br.position.set(-4.5 + (b % 2) * 0.58, 0.13 + Math.floor(b / 2) * 0.26, 4.6);
      br.castShadow = true;
      this.fgBrickStack.add(br);
    }
    this.root.add(this.fgBrickStack);

    // Cheeky 2D Crow perched on fence post at (0, 1.35, 3.5)
    this.crow = createCrowBillboard(0.45);
    this.crow.position.set(0, 1.35, 3.5);
    this.root.add(this.crow);

    // KSEB 240V Electric Pole placed on right roadside (x = 14.5, z = 11.5) so wide shots stay unobstructed!
    const poleMat = twoTone(new THREE.MeshLambertMaterial({ color: 0x8A8E98 }));
    const pole = new THREE.Mesh(new THREE.BoxGeometry(0.28, 6.2, 0.28), poleMat);
    pole.position.set(14.5, 3.1, 11.5);
    pole.castShadow = true;
    const crossArm = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.14, 0.16), poleMat);
    crossArm.position.set(14.5, 5.4, 11.5);
    const ksebSign = new THREE.Mesh(
      new THREE.PlaneGeometry(1.1, 0.55),
      new THREE.MeshBasicMaterial({ map: ksebSignTexture() })
    );
    ksebSign.position.set(14.5, 4.35, 11.66);
    this.ksebSparkMesh = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.42, 0),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 2.2, 0.6) }) // HDR bloom > 1.0!
    );
    this.ksebSparkMesh.position.set(14.5, 5.55, 11.55);
    this.ksebSparkMesh.layers.set(NOINK);
    this.root.add(pole, crossArm, ksebSign, this.ksebSparkMesh);

    // Kerala Herald Newspaper prop (near cheering crowd in Shot 7)
    this.newspaperProp = new THREE.Mesh(
      new THREE.BoxGeometry(0.85, 1.05, 0.04),
      new THREE.MeshBasicMaterial({ map: newspaperTexture() })
    );
    this.newspaperProp.position.set(2.3, 1.25, 4.3);
    this.newspaperProp.rotation.y = -0.35;
    this.root.add(this.newspaperProp);

    // Coconut Palms & Banana clusters in village backdrop (clear of sight-lines)
    for (const [px, pz, h] of [
      [-13.5, -8, 7.2],
      [-10.0, -12, 6.8],
      [-2.0, -14, 7.6],
      [4.5, -13, 6.9],
      [13.0, -9, 7.4],
      [15.5, 2, 6.5],
      [-15.0, 3, 6.4],
    ]) {
      this.root.add(makePalmTree(px, pz, h, 0.22));
    }
    this.root.add(makeBananaCluster(-11.8, 4.2), makeBananaCluster(11.8, 4.5));

    // =========================================================================
    // INSERT STAGE 1 (x = -24, z = 0): APRIL 40°C CALENDAR + THERMOMETER
    // =========================================================================
    const calStage = new THREE.Group();
    calStage.position.set(-24, 0, 0);
    const calBoard = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 1.45, 0.08),
      new THREE.MeshBasicMaterial({ map: aprilCalendarTexture() })
    );
    calBoard.position.set(-0.42, 1.65, 0);
    const thermBack = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 1.45, 0.12),
      twoTone(new THREE.MeshLambertMaterial({ color: 0xF5F3EE }))
    );
    thermBack.position.set(0.55, 1.65, 0);
    this.thermMercury = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.06, 1.0, 10),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 0.35, 0.18) })
    );
    this.thermMercury.position.set(0.55, 1.55, 0.08);
    const thermBulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.13, 12, 10),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 0.35, 0.18) })
    );
    thermBulb.position.set(0.55, 1.06, 0.08);
    calStage.add(calBoard, thermBack, this.thermMercury, thermBulb);
    // Foreground palm leaf framing top-right of Shot 9
    const frond = new THREE.Mesh(
      new THREE.ConeGeometry(0.28, 1.4, 4),
      twoTone(new THREE.MeshLambertMaterial({ color: 0x3A8E42 }))
    );
    frond.position.set(-22.9, 2.35, 1.2);
    frond.rotation.z = 1.1;
    this.fgPalmFrond.add(frond);
    this.root.add(calStage, this.fgPalmFrond);

    // =========================================================================
    // INSERT STAGE 2 (x = -36, z = 0): STYLIZED 3D CAR BAKING IN SUN
    // =========================================================================
    const carStage = new THREE.Group();
    carStage.position.set(-36, 0, 0);
    const carBodyMat = twoTone(new THREE.MeshLambertMaterial({ color: 0xE63B2E }));
    const carGlassMat = twoTone(new THREE.MeshLambertMaterial({ color: 0x4B7EA8 }));
    const tireMat = twoTone(new THREE.MeshLambertMaterial({ color: 0x24242E }));
    const carBase = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.68, 1.7), carBodyMat);
    carBase.position.y = 0.65;
    carBase.castShadow = true;
    const carTop = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.58, 1.48), carBodyMat);
    carTop.position.set(-0.1, 1.25, 0);
    carTop.castShadow = true;
    const carWin = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.44, 1.38), carGlassMat);
    carWin.position.set(-0.1, 1.24, 0);
    carStage.add(carBase, carTop, carWin);
    for (const [wx, wz] of [[-1.05, 0.85], [1.05, 0.85], [-1.05, -0.85], [1.05, -0.85]]) {
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.24, 14), tireMat);
      wh.rotation.x = Math.PI / 2;
      wh.position.set(wx, 0.35, wz);
      carStage.add(wh);
    }
    const rayMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.1, 0.7, 0.2) });
    for (let i = 0; i < 4; i++) {
      const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.55, 6), rayMat);
      arrow.position.set(-1.1 + i * 0.75, 2.35, 0);
      arrow.rotation.z = Math.PI;
      arrow.layers.set(NOINK);
      this.carHeatRays.add(arrow);
    }
    carStage.add(this.carHeatRays);
    this.root.add(carStage);

    // =========================================================================
    // X-RAY CUTAWAY EFFECTS: FIERY HEAT ARROWS (CONCRETE) + CYAN CHIMNEY FLOW (NALUKETTU)
    // =========================================================================
    const heatMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 0.65, 0.15) });
    for (let i = 0; i < 6; i++) {
      const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.75, 6), heatMat);
      arrow.rotation.z = Math.PI;
      arrow.layers.set(NOINK);
      this.heatArrowsGroup.add(arrow);
    }
    this.root.add(this.heatArrowsGroup);

    const airMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.35, 1.55, 2.2) });
    for (let i = 0; i < 10; i++) {
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), airMat);
      orb.layers.set(NOINK);
      this.airflowGroup.add(orb);
    }
    this.root.add(this.airflowGroup);

    // Cartoon steam puffs (NOINK cel spheres) for Shot 15 boiling concrete
    const steamMat = new THREE.MeshBasicMaterial({ color: 0xFFFFFF });
    for (let i = 0; i < 8; i++) {
      const sp = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), steamMat);
      sp.layers.set(NOINK);
      this.steamGroup.add(sp);
    }
    this.root.add(this.steamGroup);

    // =========================================================================
    // 2D BEAN-HEAD CAST (NOINK)
    // =========================================================================
    this.ashari = new CastActor("ashari", 1.88, 11);
    this.contractor = new CastActor("contractor", 1.92, 23);
    this.root.add(this.ashari.group, this.contractor.group);

    const vRoles = ["villager1", "villager2", "villager3", "villager4", "villager5"] as const;
    vRoles.forEach((r, idx) => {
      const v = new CastActor(r, 1.82, 40 + idx * 7);
      this.villagers.push(v);
      this.root.add(v.group);
    });
  }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene): THREE.Vector3 {
    const shot = SHOTS[id] ?? SHOTS[0];
    const preset = LIGHTS[shot.light];

    TONE.uLitCol.value.set(...preset.lit);
    TONE.uShadeCol.value.set(...preset.shade);
    TONE.uShadeLift.value.set(...preset.lift);
    TONE.uLambert.value = preset.lambert;
    TONE.uSideK.value = preset.sideK;
    TONE.uTerm.value = preset.term;
    TONE.uBounce.value.set(...preset.bounce);
    TONE.uSat.value = preset.sat;

    CHAR.uCharTint.value.set(...preset.charTint);
    CHAR.uCharShade.value = preset.charShade;
    CHAR.uGrad.value = preset.charGrad;
    CHAR.uBodyGrad.value = preset.bodyGrad;
    CHAR.uSideTint.value.set(...preset.sideTint);

    this.skyMat.uniforms.uTop.value.copy(untone(preset.top));
    this.skyMat.uniforms.uHor.value.copy(untone(preset.hor));
    scene.fog = new THREE.Fog(untone(preset.fog).getHex(), preset.fogNear, preset.fogFar);

    this.sun.color.set(preset.sunCol);
    this.sun.intensity = preset.sunI;
    this.hemi.color.set(preset.sky);
    this.hemi.groundColor.set(preset.ground);
    this.hemi.intensity = preset.hemiI;

    // Camera setup + enable NOINK layer
    cam.layers.enable(NOINK);
    const cs = cameraAt(id, f);
    cam.position.set(...cs.pos);
    cam.fov = cs.fov;
    cam.updateProjectionMatrix();
    tmpVec.set(...cs.look);
    cam.lookAt(tmpVec);
    cam.rotateZ(cs.roll);

    // Camera-relative sun
    const azRad = THREE.MathUtils.degToRad(preset.az);
    const elRad = THREE.MathUtils.degToRad(preset.el);
    const fwd = new THREE.Vector3(cs.look[0] - cs.pos[0], 0, cs.look[2] - cs.pos[2]).normalize();
    const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize();
    const sunDir = fwd
      .clone()
      .multiplyScalar(Math.cos(azRad) * Math.cos(elRad))
      .addScaledVector(right, Math.sin(azRad) * Math.cos(elRad))
      .add(new THREE.Vector3(0, Math.sin(elRad), 0));
    this.sun.position.copy(tmpVec).addScaledVector(sunDir, 42);
    this.sun.target.position.copy(tmpVec);
    this.sun.target.updateMatrixWorld();

    // Sun disc visible in golden & breeze
    this.sunDisc.visible = shot.light === "golden" || shot.light === "breeze";
    if (this.sunDisc.visible) {
      this.sunDisc.position.copy(tmpVec).addScaledVector(sunDir, 150);
      this.sunDisc.lookAt(cam.position);
    }

    // Cutaway walls toggle (Shots 11, 12, 13 -> f 1185..1574)
    const isCutaway = f >= 1185 && f < 1574;
    this.naluFrontWall.visible = !isCutaway;
    this.concFrontWall.visible = !isCutaway;

    // Concrete slab glows HDR orange-red during Beat 3 & boiling Shot 15
    if (f >= 1091 && f < 1713) {
      const heatGlow = f >= 1648 ? 1.5 : 1.0;
      this.concSlabMat.color.setRGB(1.8 * heatGlow, 0.52 * heatGlow, 0.16);
      this.concSlabMat.emissive.setRGB(1.1 * heatGlow, 0.28 * heatGlow, 0.05);
    } else {
      this.concSlabMat.color.setHex(0xFFFFFF);
      this.concSlabMat.emissive.setHex(0x000000);
    }

    // AC Fans spin until f=1612, then screech to a halt!
    const spinSpeed = f < 1612 ? 0.55 : f < 1628 ? Math.max(0, 0.55 * (1 - (f - 1612) / 16)) : 0;
    const angle = f < 1612 ? f * spinSpeed : 1612 * 0.55 + Math.sin(Math.min(1, (f - 1612) / 16) * (Math.PI / 2)) * 2.2;
    this.acBlades.forEach((b, i) => {
      b.rotation.x = angle + i * 0.7;
    });

    // AC OFF panel visible in Shot 15
    this.acOffPanel.visible = f >= 1648 && f < 1713 && Math.floor(f / 6) % 2 === 0;

    // KSEB Spark on Shot 14 (f 1574..1612)
    this.ksebSparkMesh.visible = f >= 1574 && f < 1612;
    if (this.ksebSparkMesh.visible) {
      const sc = 0.8 + Math.abs(Math.sin(f * 0.85)) * 0.9;
      this.ksebSparkMesh.scale.setScalar(sc);
      this.ksebSparkMesh.rotation.y = f * 0.6;
    }

    // April thermometer rises smoothly in Shot 9
    if (f >= 1008 && f < 1093) {
      const tt = Math.min(1, Math.max(0, (f - 1015) / 60));
      this.thermMercury.scale.y = 0.35 + tt * 0.75;
      this.thermMercury.position.y = 1.08 + (0.35 + tt * 0.75) * 0.48;
    }

    // Car heat waves in Shot 10
    this.carHeatRays.visible = f >= 1091 && f < 1188;
    this.carHeatRays.children.forEach((arr: THREE.Object3D, idx: number) => {
      const cy = ((f * 0.06 + idx * 0.25) % 1);
      arr.position.y = 2.65 - cy * 0.85;
    });

    // X-Ray Heat arrows inside Concrete House (flank left/right so Contractor stays clear in Shot 15!)
    this.heatArrowsGroup.visible = isCutaway || (f >= 1648 && f < 1713);
    this.heatArrowsGroup.children.forEach((arr: THREE.Object3D, idx: number) => {
      const cy = ((f * 0.05 + idx * 0.18) % 1);
      const xOff = idx % 2 === 0 ? 5.05 : 7.85;
      arr.position.set(xOff + ((idx % 3) - 1) * 0.22, 3.45 - cy * 1.9, (idx < 3 ? -0.4 : 0.6));
    });

    // X-Ray Cyan Chimney Airflow inside Nalukettu (f 1279..1950)
    this.airflowGroup.visible = (f >= 1279 && f < 1574) || f >= 1705;
    this.airflowGroup.children.forEach((orb: THREE.Object3D, idx: number) => {
      const cy = ((f * 0.032 + idx * 0.1) % 1);
      if (cy < 0.45) {
        // Enter cool breeze from veranda front into courtyard
        const s = cy / 0.45;
        orb.position.set(-6.5 + Math.sin(idx * 2.1) * 1.1, 0.8 + s * 0.5, 3.4 - s * 3.4);
      } else {
        // Rise up through open Nadumuttam chimney!
        const s = (cy - 0.45) / 0.55;
        orb.position.set(-6.5 + Math.cos(f * 0.08 + idx) * 0.55, 1.3 + s * 4.4, Math.sin(f * 0.08 + idx) * 0.45);
      }
      orb.scale.setScalar(1.0 - cy * 0.3);
    });

    // Cartoon steam puffs over boiling Concrete roof & inside Shot 15
    this.steamGroup.visible = f >= 1648 && f < 1713;
    this.steamGroup.children.forEach((sp: THREE.Object3D, idx: number) => {
      const cy = ((f * 0.06 + idx * 0.14) % 1);
      sp.position.set(6.4 + (idx % 2 === 0 ? -0.55 : 0.55) + Math.sin(idx + f * 0.1) * 0.2, 1.9 + cy * 1.3, 0.45);
      sp.scale.setScalar(0.5 + cy * 0.9);
    });

    // Foreground props visibility
    this.fgBrickStack.visible = f >= 472 && f < 622;
    this.fgPalmFrond.visible = f >= 1008 && f < 1093;
    this.newspaperProp.visible = f >= 803 && f < 928;

    // Crow faces camera on fence
    this.crow.lookAt(cam.position.x, this.crow.position.y, cam.position.z);

    // ---- Pose Cast Members Per Shot ----
    // 1. Ashari
    if (f < 145) {
      this.ashari.group.visible = true;
      this.ashari.update([-6.5, 3.22, -0.75], cam.position, { expr: "squint", mode: "saw", prop: "saw", leanDeg: 4, facing: 1 }, f);
    } else if (f >= 145 && f < 301) {
      this.ashari.group.visible = true;
      this.ashari.update([-6.5, 0.42, 2.2], cam.position, { expr: "neutral", mode: "stand", facing: 1 }, f);
    } else if (f >= 476 && f < 620) {
      this.ashari.group.visible = true;
      const walkX = -7.8 + ((f - 476) / 144) * 2.2;
      this.ashari.update([walkX, 0.42, 2.0], cam.position, { expr: "calm_closed", mode: "walk", prop: "stone", phase: f / 24, leanDeg: 3, facing: 1 }, f);
    } else if (f >= 925 && f < 1022) {
      this.ashari.group.visible = true;
      this.ashari.update([-6.5, 0.42, 1.9], cam.position, { expr: "stern", mode: "stand", facing: 1 }, f);
    } else if (f >= 1705) {
      this.ashari.group.visible = true;
      this.ashari.update([-6.5, 0.45, 0.9], cam.position, { expr: "calm_closed", mode: "sit", prop: "chaya", leanDeg: -2, facing: 1 }, f);
    } else {
      this.ashari.group.visible = false;
    }

    // 2. Modern Contractor
    if (f >= 145 && f < 476) {
      this.contractor.group.visible = true;
      const isLaugh = f >= 385;
      this.contractor.update(
        [3.8, 0.0, 4.8],
        cam.position,
        { expr: isLaugh ? "laugh" : "smug", mode: isLaugh ? "stand" : "point", leanDeg: isLaugh ? -4 : 2, facing: -1 },
        f
      );
    } else if (f >= 620 && f < 806) {
      this.contractor.group.visible = true;
      const inside = f >= 710;
      this.contractor.update(
        inside ? [6.4, 0.36, 0.5] : [6.5, 0.0, 4.4],
        cam.position,
        { expr: "grin", mode: "stand", prop: "drink", facing: -1 },
        f
      );
    } else if (f >= 1648 && f < 1721) {
      this.contractor.group.visible = true;
      this.contractor.update(
        [6.4, 0.36, 0.4],
        cam.position,
        { expr: "purple_rage", mode: "stand", leanDeg: Math.sin(f * 0.4) * 5, facing: 0 },
        f
      );
    } else {
      this.contractor.group.visible = false;
    }

    // 3. Villagers Crowd (Shots 7 & 8)
    const showCrowd = f >= 803 && f < 1022;
    this.villagers.forEach((v, idx) => {
      v.group.visible = showCrowd;
      if (!showCrowd) return;
      const positions: [number, number, number][] = [
        [2.0, 0.0, 3.8],
        [3.3, 0.0, 3.2],
        [4.5, 0.0, 3.7],
        [1.1, 0.0, 4.6],
        [3.8, 0.0, 4.7],
      ];
      const laughMode = f >= 925;
      const p = laughMode
        ? ([-3.2 + idx * 0.9, 0.0, 3.6 + (idx % 2) * 0.7] as [number, number, number])
        : positions[idx];
      v.update(
        p,
        cam.position,
        { expr: laughMode ? "laugh" : "grin", mode: laughMode ? "point" : "clap", facing: laughMode ? -1 : 1 },
        f
      );
    });

    return tmpVec.clone();
  }
}
