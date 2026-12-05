// Real 3D GIS Terrain Engine (4-LOD Hi-Res: India z6 -> Kerala z8 -> Kannur z11 -> Othayammadam z14)
(function () {
  const DATA = window.DOC_DATA;
  const W = 1080, H = 1920;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setSize(W, H);
  renderer.setPixelRatio(1);
  renderer.setClearColor(0x0b0708, 1);
  const maxAniso = renderer.capabilities.getMaxAnisotropy ? renderer.capabilities.getMaxAnisotropy() : 4;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(44, W / H, 0.2, 8000);
  scene.add(new THREE.AmbientLight(0xffffff, 1.05));
  const dirLight = new THREE.DirectionalLight(0xffd6a5, 0.75);
  dirLight.position.set(180, 320, 160);
  scene.add(dirLight);

  const LON0 = 75.3038487, LAT0 = 11.9977277;
  function llToWorld(lon, lat) {
    const x = (lon - LON0) * 108.5;
    const z = -(lat - LAT0) * 111.0;
    return [x, z];
  }

  function decodeTerrarium(img, segs, scaleFactor) {
    const c = document.createElement('canvas');
    c.width = segs + 1;
    c.height = segs + 1;
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0, c.width, c.height);
    const px = ctx.getImageData(0, 0, c.width, c.height).data;
    const heights = new Float32Array(c.width * c.height);
    for (let i = 0; i < heights.length; i++) {
      const r = px[i * 4], g = px[i * 4 + 1], b = px[i * 4 + 2];
      const meters = (r * 256 + g + b / 256) - 32768;
      heights[i] = Math.max(0, meters / 1000) * scaleFactor;
    }
    return heights;
  }

  function buildTerrainLayer(meta, satImg, demImg, segs, elevScale, yOffset, tintHex) {
    const [west, south, east, north] = meta.bounds;
    const [x0, zNorth] = llToWorld(west, north);
    const [x1, zSouth] = llToWorld(east, south);
    const width = x1 - x0;
    const depth = zSouth - zNorth;

    const geo = new THREE.PlaneGeometry(width, depth, segs, segs);
    geo.rotateX(-Math.PI / 2);

    const heights = decodeTerrarium(demImg, segs, elevScale);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      pos.setY(i, heights[i]);
    }
    geo.computeVertexNormals();

    const tex = new THREE.Texture(satImg);
    tex.needsUpdate = true;
    tex.anisotropy = Math.min(8, maxAniso);
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;

    const mat = new THREE.MeshLambertMaterial({
      map: tex,
      color: tintHex,
      transparent: true,
      opacity: 1.0,
    });

    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set((x0 + x1) / 2, yOffset, (zNorth + zSouth) / 2);
    scene.add(mesh);
    return { mesh, mat };
  }

  function buildPolyOutline(geojson, yHeight, colorHex) {
    const group = new THREE.Group();
    const polys = geojson.type === 'Polygon' ? [geojson.coordinates] : geojson.coordinates;
    const mat = new THREE.LineBasicMaterial({ color: colorHex, transparent: true, opacity: 0.95 });
    for (const poly of polys) {
      for (const ring of poly) {
        const pts = [];
        for (const [lon, lat] of ring) {
          const [x, z] = llToWorld(lon, lat);
          pts.push(new THREE.Vector3(x, yHeight, z));
        }
        const geo = new THREE.BufferGeometry().setFromPoints(pts);
        group.add(new THREE.Line(geo, mat));
      }
    }
    scene.add(group);
    return { group, mat };
  }

  const beaconGroup = new THREE.Group();
  const ringGeo = new THREE.RingGeometry(0.18, 0.30, 48);
  ringGeo.rotateX(-Math.PI / 2);
  const ringMat = new THREE.MeshBasicMaterial({ color: 0xffb800, side: THREE.DoubleSide, transparent: true, opacity: 0.98 });
  const beaconRing = new THREE.Mesh(ringGeo, ringMat);
  beaconRing.position.y = 0.24;
  beaconGroup.add(beaconRing);

  const pillarGeo = new THREE.CylinderGeometry(0.035, 0.035, 1.8, 16);
  const pillarMat = new THREE.MeshBasicMaterial({ color: 0xff3b30, transparent: true, opacity: 0.92 });
  const pillar = new THREE.Mesh(pillarGeo, pillarMat);
  pillar.position.y = 1.05;
  beaconGroup.add(pillar);
  scene.add(beaconGroup);

  let layers = {};
  let keralaLine, kannurLine;
  let initialized = false;

  function loadImg(src) {
    return new Promise((res, rej) => {
      const im = new Image();
      im.onload = () => res(im);
      im.onerror = rej;
      im.src = src;
    });
  }

  async function initGIS() {
    const imgs = await Promise.all([
      loadImg('assets/macro_india_sat.jpg'),
      loadImg('assets/macro_india_dem.png'),
      loadImg('assets/kerala_z8_sat.jpg'),
      loadImg('assets/kerala_z8_dem.png'),
      loadImg('assets/mid_kannur_sat.jpg'),
      loadImg('assets/mid_kannur_dem.png'),
      loadImg('assets/micro_othayammadam_sat.jpg'),
      loadImg('assets/micro_othayammadam_dem.png'),
    ]);

    layers.macro = buildTerrainLayer(DATA.gis_meta[0], imgs[0], imgs[1], 96, 8.0, 0.0, 0xddbbb0);
    layers.kerala = buildTerrainLayer(DATA.gis_meta[1], imgs[2], imgs[3], 96, 5.0, 0.05, 0xead0c4);
    layers.mid = buildTerrainLayer(DATA.gis_meta[2], imgs[4], imgs[5], 96, 2.5, 0.11, 0xf5dfd2);
    layers.micro = buildTerrainLayer(DATA.gis_meta[3], imgs[6], imgs[7], 96, 1.2, 0.17, 0xfff0e6);

    keralaLine = buildPolyOutline(DATA.kerala_poly, 3.2, 0xff3b30);
    kannurLine = buildPolyOutline(DATA.kannur_poly, 1.8, 0xffb800);
    initialized = true;
  }

  function easeInOutCubic(x) {
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  }
  function clamp01(v) { return Math.max(0, Math.min(1, v)); }

  function projectToScreen(lon, lat, y = 0.5) {
    const [wx, wz] = llToWorld(lon, lat);
    const v = new THREE.Vector3(wx, y, wz);
    v.project(camera);
    return {
      x: (v.x * 0.5 + 0.5) * W,
      y: (-v.y * 0.5 + 0.5) * H,
      visible: v.z < 1.0
    };
  }

  function renderGIS(t) {
    if (!initialized) return renderer.domElement;

    const p = clamp01((t - 14.0) / 17.5);
    const e = easeInOutCubic(p);

    const altStart = 1150;
    const altEnd = 4.8;
    const alt = altStart * Math.pow(altEnd / altStart, e);

    const [kx, kz] = llToWorld(76.51, 10.35);
    const [knx, knz] = llToWorld(75.37, 11.87);
    let tx, tz;
    if (e < 0.45) {
      const k = easeInOutCubic(e / 0.45);
      tx = kx * (1 - k) + knx * k;
      tz = kz * (1 - k) + knz * k;
    } else {
      const k = easeInOutCubic((e - 0.45) / 0.55);
      tx = knx * (1 - k);
      tz = knz * (1 - k);
    }

    const tilt = e < 0.20 ? 0.04 : 0.04 + 0.88 * easeInOutCubic((e - 0.20) / 0.80);
    const camZ = tz + Math.sin(tilt) * alt * 0.85;
    const camY = Math.cos(tilt) * alt + 0.5;
    const camX = tx + Math.sin(e * Math.PI * 0.5) * alt * 0.12;

    camera.position.set(camX, camY, camZ);
    camera.lookAt(tx, 0.2, tz);
    camera.updateMatrixWorld();

    // 4-stage crisp LOD crossfade (keep micro hidden until camera is inside its bounds)
    const keralaOp = clamp01((e - 0.04) / 0.14);
    const midOp = clamp01((e - 0.24) / 0.16);
    const microOp = clamp01((e - 0.73) / 0.13);

    layers.macro.mesh.visible = keralaOp < 0.99;
    layers.kerala.mesh.visible = keralaOp > 0.01 && midOp < 0.99;
    layers.kerala.mat.opacity = keralaOp;
    layers.mid.mesh.visible = midOp > 0.01 && microOp < 0.99;
    layers.mid.mat.opacity = midOp;
    layers.micro.mesh.visible = microOp > 0.01;
    layers.micro.mat.opacity = microOp;

    keralaLine.group.visible = e < 0.72;
    keralaLine.mat.opacity = 0.95 * (1 - clamp01((e - 0.52) / 0.20));
    kannurLine.group.visible = e > 0.18 && e < 0.92;
    kannurLine.mat.opacity = clamp01((e - 0.18) / 0.15) * (1 - clamp01((e - 0.78) / 0.14));

    const pulse = 1.0 + 0.45 * Math.sin(t * 5.0);
    beaconRing.scale.set(pulse, pulse, pulse);
    beaconGroup.visible = e > 0.55;

    renderer.render(scene, camera);
    return renderer.domElement;
  }

  window.GIS_ENGINE = { initGIS, renderGIS, projectToScreen };
})();
