// Stylized 3D Muzhappilangad Drive-In Beach world + underground sand-grain cutaway + black rock barrier.
import * as THREE from "three";
import { LIGHTS, LOOK } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { cameraAt, carPositionAt, SHOTS, tmpVec } from "./story";
import { createCastMember, CastMember } from "./cast";

function makePalmTree(x: number, z: number, h = 6.2, lean = 0.25): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const trunkMat = twoTone(new THREE.MeshLambertMaterial({ color: 0x7c5338 }));
  const leafMat = twoTone(new THREE.MeshLambertMaterial({ color: 0x3b8c42, side: THREE.DoubleSide }));

  const segs = 6;
  for (let i = 0; i < segs; i++) {
    const t = i / segs;
    const r0 = 0.24 * (1 - t * 0.45);
    const r1 = 0.24 * (1 - (t + 1 / segs) * 0.45);
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, h / segs + 0.08, 7), trunkMat);
    seg.position.set(Math.pow(t, 1.5) * lean * 2.2, (i + 0.5) * (h / segs), 0);
    seg.rotation.z = -t * lean;
    seg.castShadow = true;
    g.add(seg);
  }
  const topX = lean * 2.2;
  const topY = h;
  for (let a = 0; a < 7; a++) {
    const ang = (a / 7) * Math.PI * 2;
    const frond = new THREE.Mesh(new THREE.ConeGeometry(0.45, 2.8, 4), leafMat);
    frond.position.set(topX + Math.cos(ang) * 1.1, topY - 0.15, Math.sin(ang) * 1.1);
    frond.rotation.z = -Math.PI * 0.38;
    frond.rotation.y = -ang;
    frond.castShadow = true;
    g.add(frond);
  }
  return g;
}

function makeCar(): { group: THREE.Group; wheels: THREE.Mesh[] } {
  const group = new THREE.Group();
  const bodyMat = twoTone(new THREE.MeshLambertMaterial({ color: 0xd93829 }));
  const glassMat = twoTone(new THREE.MeshLambertMaterial({ color: 0x4b7ea8 }));
  const wheelMat = twoTone(new THREE.MeshLambertMaterial({ color: 0x22222a }));
  const rimMat = twoTone(new THREE.MeshLambertMaterial({ color: 0xd8dce4 }));
  const lightMat = new THREE.MeshBasicMaterial({ color: 0xfff2b2 });

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.65, 3.6), bodyMat);
  chassis.position.y = 0.62;
  chassis.castShadow = true;
  chassis.receiveShadow = true;
  group.add(chassis);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.58, 1.9), bodyMat);
  cabin.position.set(0, 1.18, 0.1);
  cabin.castShadow = true;
  group.add(cabin);

  const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.44, 1.96), glassMat);
  windshield.position.set(0, 1.16, 0.1);
  group.add(windshield);

  for (const sx of [-0.58, 0.58]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.08), lightMat);
    hl.position.set(sx, 0.66, -1.82);
    group.add(hl);
  }

  const wheels: THREE.Mesh[] = [];
  const wGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.24, 14);
  wGeo.rotateZ(Math.PI / 2);
  const rGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.26, 10);
  rGeo.rotateZ(Math.PI / 2);

  for (const [wx, wz] of [[-0.86, -1.08], [0.86, -1.08], [-0.86, 1.08], [0.86, 1.08]]) {
    const w = new THREE.Mesh(wGeo, wheelMat);
    w.position.set(wx, 0.36, wz);
    w.castShadow = true;
    const r = new THREE.Mesh(rGeo, rimMat);
    w.add(r);
    group.add(w);
    wheels.push(w);
  }

  return { group, wheels };
}

function makeBeachArch(): THREE.Group {
  const g = new THREE.Group();
  const woodMat = twoTone(new THREE.MeshLambertMaterial({ color: 0x6b4528 }));
  const boardMat = twoTone(new THREE.MeshLambertMaterial({ color: 0xf0c954 }));

  for (const px of [-2.8, 2.8]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 4.2, 8), woodMat);
    post.position.set(px, 2.1, 0);
    post.castShadow = true;
    g.add(post);
  }

  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#f2a51c";
  ctx.fillRect(0, 0, 1024, 256);
  ctx.strokeStyle = "#241726";
  ctx.lineWidth = 14;
  ctx.strokeRect(10, 10, 1004, 236);
  ctx.fillStyle = "#18241d";
  ctx.font = "bold 76px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("MUZHAPPILANGAD", 512, 118);
  ctx.font = "bold 54px sans-serif";
  ctx.fillText("DRIVE-IN BEACH · 4 KM", 512, 198);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(6.2, 1.4, 0.22),
    twoTone(new THREE.MeshLambertMaterial({ map: tex }))
  );
  sign.position.set(0, 3.85, 0);
  sign.castShadow = true;
  g.add(sign);
  void boardMat;
  return g;
}

export class BeachWorld {
  root = new THREE.Group();
  sun = new THREE.DirectionalLight(0xfff3e0, 2.8);
  hemi = new THREE.HemisphereLight(0xdcecff, 0xb49a78, 0.55);
  skyMat: THREE.ShaderMaterial;
  waterMesh: THREE.Mesh;
  carRig: { group: THREE.Group; wheels: THREE.Mesh[] };
  chettan: CastMember;
  driver: CastMember;
  cutawayGroup = new THREE.Group();
  capillaryMat: THREE.MeshBasicMaterial;
  uniformSandGroup = new THREE.Group();
  packedSandGroup = new THREE.Group();
  sprayGroup = new THREE.Group();

  constructor(scene: THREE.Scene) {
    scene.add(this.root);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.camera.near = 2;
    this.sun.shadow.camera.far = 140;
    const d = 28;
    this.sun.shadow.camera.left = -d;
    this.sun.shadow.camera.right = d;
    this.sun.shadow.camera.top = d;
    this.sun.shadow.camera.bottom = -d;
    this.root.add(this.sun, this.sun.target, this.hemi);

    // Sky dome
    this.skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTop: { value: untone("#3e7fd2") },
        uHor: { value: untone("#b8d0ec") },
      },
      vertexShader: `varying vec3 vPos; void main(){ vPos = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `uniform vec3 uTop; uniform vec3 uHor; varying vec3 vPos;
        void main(){ float h = clamp(normalize(vPos).y * 2.2, 0.0, 1.0); gl_FragColor = vec4(mix(uHor, uTop, smoothstep(0.0, 1.0, h)), 1.0); }`,
    });
    const sky = new THREE.Mesh(new THREE.SphereGeometry(260, 24, 16), this.skyMat);
    sky.layers.set(1);
    this.root.add(sky);

    // Dry loose sand (left, x < -2.2)
    const dryMat = twoTone(new THREE.MeshLambertMaterial({ color: 0xe2c48e }));
    const drySand = new THREE.Mesh(new THREE.BoxGeometry(36, 1.2, 260), dryMat);
    drySand.position.set(-20.2, -0.6, -20);
    drySand.receiveShadow = true;
    this.root.add(drySand);

    // Wet packed intertidal highway (x = -2.2 .. +4.8)
    const wetMat = twoTone(new THREE.MeshPhongMaterial({ color: 0xb69564, specular: 0x3b3b3b, shininess: 22 }));
    const wetSand = new THREE.Mesh(new THREE.BoxGeometry(7.2, 1.2, 260), wetMat);
    wetSand.position.set(1.3, -0.61, -20);
    wetSand.receiveShadow = true;
    this.root.add(wetSand);

    // Ocean water (x > +4.8)
    const waterMat = twoTone(new THREE.MeshPhongMaterial({ color: 0x1e8fa8, specular: 0xffffff, shininess: 45 }));
    this.waterMesh = new THREE.Mesh(new THREE.PlaneGeometry(140, 260, 24, 48), waterMat);
    this.waterMesh.rotation.x = -Math.PI / 2;
    this.waterMesh.position.set(74.8, -0.14, -20);
    this.waterMesh.receiveShadow = true;
    this.root.add(this.waterMesh);

    // Offshore black rock barrier (karinkal)
    const rockMat = twoTone(new THREE.MeshLambertMaterial({ color: 0x2b2d36 }));
    for (let i = 0; i < 18; i++) {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(1.4 + (i % 3) * 0.6, 0), rockMat);
      rock.position.set(15.5 + (i % 2) * 1.8, 0.25, -55 + i * 7.5);
      rock.scale.set(1.4, 0.75, 1.8);
      rock.rotation.y = i * 0.9;
      rock.castShadow = true;
      rock.receiveShadow = true;
      this.root.add(rock);
    }

    // Palm trees along dry shore (kept clear of camera sight-lines)
    for (let i = 0; i < 14; i++) {
      const pz = -55 + i * 9.5;
      if (pz > -2 && pz < 14) continue;
      this.root.add(makePalmTree(-9.8 - (i % 3) * 2.5, pz, 5.8 + (i % 3) * 0.7, 0.22 + (i % 2) * 0.1));
    }

    // Muzhappilangad Arch
    const arch = makeBeachArch();
    arch.position.set(0.5, 0, -16);
    this.root.add(arch);

    // Car
    this.carRig = makeCar();
    this.root.add(this.carRig.group);

    // Water spray particles behind wheels
    const spMat = new THREE.MeshBasicMaterial({ color: 0xdff7ff });
    for (let i = 0; i < 12; i++) {
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.11, 6, 6), spMat);
      p.layers.set(1);
      this.sprayGroup.add(p);
    }
    this.root.add(this.sprayGroup);

    // Cast members
    this.chettan = createCastMember({
      shirt: "#f0e8d0",
      mundu: "#f7f5ee",
      skin: "#d89c74",
      mustache: true,
      shades: false,
      mood: "panic",
      handsUp: true,
    });
    this.chettan.setPose([-3.6, 0, 3.2], 1.0);
    this.root.add(this.chettan.mesh);

    this.driver = createCastMember({
      shirt: "#2d78c9",
      mundu: "#233044",
      skin: "#d89c74",
      mustache: false,
      shades: true,
      mood: "shock",
      handsUp: false,
    });
    this.driver.setPose([-5.0, 0, 2.2], 0.95);
    this.root.add(this.driver.mesh);

    // Underground physics cutaway (y = -3.2)
    this.cutawayGroup.position.set(0, -3.2, 0);
    const bgMat = new THREE.MeshBasicMaterial({ color: 0x162230 });
    const bgPlane = new THREE.Mesh(new THREE.PlaneGeometry(14, 10), bgMat);
    bgPlane.position.set(0, 0, -2.5);
    this.cutawayGroup.add(bgPlane);

    const bigGrainMat = twoTone(new THREE.MeshLambertMaterial({ color: 0xdcb978 }));
    for (let gx = -2.4; gx <= 2.4; gx += 0.85) {
      for (let gy = -1.6; gy <= 1.2; gy += 0.85) {
        const sp = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 10), bigGrainMat);
        sp.position.set(gx, gy, 0);
        this.uniformSandGroup.add(sp);
      }
    }
    this.cutawayGroup.add(this.uniformSandGroup);

    const mixMatA = twoTone(new THREE.MeshLambertMaterial({ color: 0xc9a05e }));
    const mixMatB = twoTone(new THREE.MeshLambertMaterial({ color: 0x9b7946 }));
    const shellMat = twoTone(new THREE.MeshLambertMaterial({ color: 0xf4efe6 }));
    this.capillaryMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.2, 1.4, 2.2) }); // emissive bloom!

    for (let i = 0; i < 42; i++) {
      const gx = ((i % 7) - 3) * 0.72 + (i % 2) * 0.18;
      const gy = (Math.floor(i / 7) - 2.5) * 0.62;
      const r = i % 3 === 0 ? 0.31 : i % 3 === 1 ? 0.19 : 0.14;
      const mat = i % 5 === 0 ? shellMat : i % 2 === 0 ? mixMatA : mixMatB;
      const grain = new THREE.Mesh(i % 5 === 0 ? new THREE.DodecahedronGeometry(r, 0) : new THREE.SphereGeometry(r, 10, 8), mat);
      grain.position.set(gx, gy, 0);
      this.packedSandGroup.add(grain);

      if (i % 7 < 6) {
        const bridge = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.45, 6), this.capillaryMat);
        bridge.rotation.z = Math.PI / 2;
        bridge.position.set(gx + 0.36, gy, -0.05);
        this.packedSandGroup.add(bridge);
      }
    }
    this.cutawayGroup.add(this.packedSandGroup);
    this.root.add(this.cutawayGroup);
  }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene): THREE.Vector3 {
    const shot = SHOTS[id] ?? SHOTS[0];
    const preset = LIGHTS[shot.light];
    const look = LOOK[shot.light];

    // Sync twoTone & cardShade uniforms
    TONE.uLitCol.value.set(...preset.lit);
    TONE.uShadeCol.value.set(...preset.shade);
    TONE.uShadeLift.value.set(...preset.lift);
    TONE.uLambert.value = preset.lambert;
    TONE.uSideK.value = preset.sideK;
    TONE.uTerm.value = preset.term;
    TONE.uBounce.value.set(...look.bounce);
    TONE.uSat.value = look.sat;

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

    // Camera pose (enable layer 1 for NOINK 2D cast + sky dome + spray)
    cam.layers.enable(1);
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
    this.sun.position.copy(tmpVec).addScaledVector(sunDir, 45);
    this.sun.target.position.copy(tmpVec);
    this.sun.target.updateMatrixWorld();

    // Car pose & wheel spin
    const cp = carPositionAt(f);
    this.carRig.group.position.set(cp.x, cp.y, cp.z);
    this.carRig.group.rotation.x = cp.tilt;
    for (const w of this.carRig.wheels) {
      w.rotation.x = -f * 0.35 * cp.speed;
    }

    // Water spray
    this.sprayGroup.visible = f >= 128 && f < 1150;
    this.sprayGroup.children.forEach((p, idx) => {
      const age = (f * 0.22 + idx * 0.35) % 1;
      p.position.set(cp.x + (idx % 2 === 0 ? -0.9 : 0.9) + (idx % 3 - 1) * 0.15, 0.15 + Math.sin(age * Math.PI) * 0.65, cp.z + 1.4 + age * 2.2);
      p.scale.setScalar(1 - age * 0.7);
    });

    // Billboard cast facing camera
    this.chettan.mesh.visible = f >= 261 && f < 759;
    this.chettan.mesh.lookAt(cam.position.x, this.chettan.mesh.position.y, cam.position.z);
    this.driver.mesh.visible = f < 128;
    this.driver.mesh.lookAt(cam.position.x, this.driver.mesh.position.y, cam.position.z);

    // Cutaway visibility (f1150..f1850)
    this.cutawayGroup.visible = f >= 1150 && f < 1850;
    this.uniformSandGroup.visible = f < 1441;
    this.packedSandGroup.visible = f >= 1441;
    const capGlow = f >= 1650 ? 1.0 + Math.sin(f * 0.25) * 0.35 : 0.08;
    this.capillaryMat.color.setRGB(0.2 * capGlow, 1.4 * capGlow, 2.2 * capGlow);

    return tmpVec.clone();
  }
}
