/**
 * Articulated Rick's-Clips-style 2D Puppet Rig for Balaraman (@keralainframe).
 * Purely stateless, closed-form keyframe evaluation over timeline time `t`
 * so HyperFrames scrubbing, random-access snapshots, Studio preview, and 60fps
 * delivery renders produce 100% deterministic, fluid animation at every frame.
 */
(function (global) {
  "use strict";

  const SVG_NS = "http://www.w3.org/2000/svg";
  const INK = "#111111";
  const SKIN = "#E8B89A";
  const SKIN_SHADE = "#D39D7E";
  const COAT = "#042F2E";
  const COAT_LIGHT = "#0B463F";
  const GOLD = "#F2A51C";

  // Neutral hip center in viewBox (0 0 480 575): (240, 256)
  // Neck anchor at neutral: (240, 20)
  const HIP_X0 = 240;
  const HIP_Y0 = 256;
  const NECK_Y0 = 20;
  const GROUND_Y = 496;
  const ARM_LEN_BASE = 152;

  // Sign convention for solveLimbBezier:
  //   angDeg: 0 = straight down (+Y), negative = left (-X), positive = right (+X), ±180 = straight up (-Y)
  //   Left arm pointing left (-90.. -130): negative bend = natural elbow down!
  //   Right arm pointing right (+90.. +130): positive bend = natural elbow down!
  //   Right arm akimbo (-4 deg to hip): negative bend (-62) = elbow bows outward right!
  //   Left arm akimbo (+4 deg to hip): positive bend (+62) = elbow bows outward left!
  const PRESETS = {
    neutral: {
      lean: 1.5, hipX: 0, squat: 0, shLift: 0, headTilt: -1, headNod: 0,
      lArmAng: -22, lLen: 0.90, lBend: -28, lHand: "open", lHandRot: 6,
      rArmAng: -3,  rLen: 0.90, rBend: -64, rHand: "akimbo", rHandRot: 0,
      lFootX: -4, rFootX: 4, lFootLift: 0, rFootLift: 0
    },
    question_open: {
      lean: -4, hipX: -8, squat: -3, shLift: -5, headTilt: -7, headNod: -2,
      lArmAng: -88, lLen: 0.92, lBend: -42, lHand: "open", lHandRot: -8,
      rArmAng: -3,  rLen: 0.90, rBend: -64, rHand: "akimbo", rHandRot: 0,
      lFootX: -8, rFootX: 4, lFootLift: 0, rFootLift: 0
    },
    shrug_wide: {
      lean: 1, hipX: 0, squat: -7, shLift: -13, headTilt: 7, headNod: -4,
      lArmAng: -92, lLen: 0.88, lBend: -54, lHand: "open", lHandRot: -14,
      rArmAng: 92,  rLen: 0.88, rBend: 54,  rHand: "open", rHandRot: 14,
      lFootX: -10, rFootX: 10, lFootLift: 0, rFootLift: 0
    },
    point_left: {
      lean: -7, hipX: -12, squat: 4, shLift: 0, headTilt: -5, headNod: 2,
      lArmAng: -104, lLen: 0.92, lBend: -32, lHand: "point", lHandRot: -4,
      rArmAng: 54,   rLen: 0.86, rBend: 44,  rHand: "open", rHandRot: 10,
      lFootX: -14, rFootX: 6, lFootLift: 0, rFootLift: 0
    },
    point_left_up: {
      lean: -6, hipX: -10, squat: -2, shLift: -4, headTilt: -6, headNod: -3,
      lArmAng: -128, lLen: 0.96, lBend: -34, lHand: "point", lHandRot: -4,
      rArmAng: -3,   rLen: 0.90, rBend: -64, rHand: "akimbo", rHandRot: 0,
      lFootX: -10, rFootX: 8, lFootLift: 0, rFootLift: 0
    },
    point_right: {
      lean: 7, hipX: 12, squat: 4, shLift: 0, headTilt: 5, headNod: 2,
      lArmAng: 3,   lLen: 0.90, lBend: 64,  lHand: "akimbo", lHandRot: 0,
      rArmAng: 104, rLen: 0.92, rBend: 32,  rHand: "point", rHandRot: 4,
      lFootX: -6, rFootX: 14, lFootLift: 0, rFootLift: 0
    },
    point_right_up: {
      lean: 6, hipX: 10, squat: -2, shLift: -4, headTilt: 6, headNod: -3,
      lArmAng: 3,   lLen: 0.90, lBend: 64,  lHand: "akimbo", lHandRot: 0,
      rArmAng: 128, rLen: 0.96, rBend: 34,  rHand: "point", rHandRot: 4,
      lFootX: -8, rFootX: 10, lFootLift: 0, rFootLift: 0
    },
    think_chin: {
      lean: -3, hipX: -5, squat: 2, shLift: -2, headTilt: 7, headNod: 3,
      lArmAng: 3,   lLen: 0.90, lBend: 64,  lHand: "akimbo", lHandRot: 0,
      rArmAng: 176, rLen: 0.72, rBend: 78,  rHand: "think", rHandRot: 14,
      lFootX: -4, rFootX: 6, lFootLift: 0, rFootLift: 0
    },
    chop_verdict: {
      lean: -5, hipX: -6, squat: 8, shLift: 3, headTilt: -3, headNod: 5,
      lArmAng: -64, lLen: 0.94, lBend: -34, lHand: "chop", lHandRot: -8,
      rArmAng: -3,  rLen: 0.90, rBend: -64, rHand: "akimbo", rHandRot: 0,
      lFootX: -10, rFootX: 10, lFootLift: 0, rFootLift: 0
    },
    dismiss_wave: {
      lean: 4, hipX: 8, squat: 0, shLift: -3, headTilt: -7, headNod: -2,
      lArmAng: -78, lLen: 0.92, lBend: -44, lHand: "chop", lHandRot: 14,
      rArmAng: -3,  rLen: 0.90, rBend: -64, rHand: "akimbo", rHandRot: 0,
      lFootX: -6, rFootX: 6, lFootLift: 0, rFootLift: 0
    },
    marco_impact: {
      lean: -8, hipX: -12, squat: 12, shLift: 2, headTilt: -4, headNod: 4,
      lArmAng: -118, lLen: 0.96, lBend: -30, lHand: "point", lHandRot: -2,
      rArmAng: 58,   rLen: 0.88, rBend: 48,  rHand: "fist", rHandRot: 12,
      lFootX: -18, rFootX: 16, lFootLift: 0, rFootLift: 0
    },
    slump_setback: {
      lean: -6, hipX: -4, squat: 14, shLift: 7, headTilt: -9, headNod: 8,
      lArmAng: -20, lLen: 0.92, lBend: -20, lHand: "open", lHandRot: 14,
      rArmAng: 20,  rLen: 0.92, rBend: 20,  rHand: "open", rHandRot: -14,
      lFootX: -6, rFootX: 6, lFootLift: 0, rFootLift: 0
    },
    brace_fist: {
      lean: 0, hipX: 0, squat: 11, shLift: -3, headTilt: 0, headNod: 3,
      lArmAng: -110, lLen: 0.90, lBend: -52, lHand: "fist", lHandRot: -12,
      rArmAng: 110,  rLen: 0.90, rBend: 52,  rHand: "fist", rHandRot: 12,
      lFootX: -20, rFootX: 20, lFootLift: 0, rFootLift: 0
    },
    double_present: {
      lean: 0, hipX: 0, squat: -3, shLift: -4, headTilt: 2, headNod: -2,
      lArmAng: -96, lLen: 0.94, lBend: -42, lHand: "open", lHandRot: -10,
      rArmAng: 96,  rLen: 0.94, rBend: 42,  rHand: "open", rHandRot: 10,
      lFootX: -12, rFootX: 12, lFootLift: 0, rFootLift: 0
    },
    cta_invite: {
      lean: 3, hipX: 6, squat: 2, shLift: -2, headTilt: 4, headNod: 2,
      lArmAng: 3,   lLen: 0.90, lBend: 64,  lHand: "akimbo", lHandRot: 0,
      rArmAng: 100, rLen: 0.94, rBend: 42,  rHand: "open", rHandRot: 8,
      lFootX: -8, rFootX: 10, lFootLift: 0, rFootLift: 0
    },
    count_one: {
      lean: -4, hipX: -6, squat: 0, shLift: -4, headTilt: -4, headNod: -1,
      lArmAng: -130, lLen: 0.90, lBend: -52, lHand: "point", lHandRot: -8,
      rArmAng: -3,   rLen: 0.90, rBend: -64, rHand: "akimbo", rHandRot: 0,
      lFootX: -6, rFootX: 6, lFootLift: 0, rFootLift: 0
    },
    count_two: {
      lean: 4, hipX: 6, squat: -2, shLift: -4, headTilt: 4, headNod: -1,
      lArmAng: 3,   lLen: 0.90, lBend: 64,  lHand: "akimbo", lHandRot: 0,
      rArmAng: 130, rLen: 0.90, rBend: 52,  rHand: "point", rHandRot: 8,
      lFootX: -6, rFootX: 6, lFootLift: 0, rFootLift: 0
    }
  };

  const EASES = {
    linear: (t) => t,
    inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
    outCubic: (t) => 1 - Math.pow(1 - t, 3),
    outQuart: (t) => 1 - Math.pow(1 - t, 4),
    outBack: (t) => {
      const c1 = 1.45, c3 = c1 + 1;
      return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    }
  };

  function resolveEase(nameOrStr) {
    if (!nameOrStr) return EASES.outCubic;
    if (nameOrStr === "none" || nameOrStr === "linear") return EASES.linear;
    if (nameOrStr.indexOf("inOut") >= 0) return EASES.inOut;
    if (nameOrStr.indexOf("back") >= 0) return EASES.outBack;
    if (nameOrStr.indexOf("power4") >= 0) return EASES.outQuart;
    return EASES.outCubic;
  }

  function el(tag, attrs, parent) {
    const node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      for (const k in attrs) node.setAttribute(k, String(attrs[k]));
    }
    if (parent) parent.appendChild(node);
    return node;
  }

  function rotPt(lx, ly, rad, cx, cy) {
    const c = Math.cos(rad);
    const s = Math.sin(rad);
    return [cx + lx * c - ly * s, cy + lx * s + ly * c];
  }

  function buildHandMarkup(parent, sideSign) {
    const g = el("g", { transform: `scale(${sideSign} 1)` }, parent);

    // 1. fist
    const fist = el("g", { "data-hand": "fist" }, g);
    el("rect", {
      x: -16, y: -4, width: 32, height: 32, rx: 14,
      fill: SKIN, stroke: INK, "stroke-width": 4.5
    }, fist);
    el("path", {
      d: "M -13,8 Q 0,14 14,7 M -6,-1 L -6,8 M 3,-1 L 3,8",
      stroke: INK, "stroke-width": 3, fill: "none", "stroke-linecap": "round"
    }, fist);
    el("path", {
      d: "M 10,2 Q 22,5 17,18 Q 10,22 3,16 Z",
      fill: SKIN_SHADE, stroke: INK, "stroke-width": 4, "stroke-linejoin": "round"
    }, fist);

    // 2. open / splayed palm
    const open = el("g", { "data-hand": "open", visibility: "hidden" }, g);
    el("path", {
      d: "M -11,-2 C -14,6 -16,16 -14,22 L -19,36 C -20,40 -14,42 -12,38 L -8,25 " +
         "L -6,42 C -6,46 0,46 1,42 L 2,25 " +
         "L 7,40 C 8,44 14,43 13,38 L 9,23 " +
         "L 16,28 C 20,30 23,26 20,21 L 12,11 C 12,4 10,-2 6,-3 Z",
      fill: SKIN, stroke: INK, "stroke-width": 4.2, "stroke-linejoin": "round", "stroke-linecap": "round"
    }, open);
    el("path", {
      d: "M -12,8 C -23,11 -26,20 -20,23 C -16,24 -13,18 -11,14",
      fill: SKIN, stroke: INK, "stroke-width": 4, "stroke-linecap": "round", "stroke-linejoin": "round"
    }, open);

    // 3. point (index finger extended cleanly forward)
    const point = el("g", { "data-hand": "point", visibility: "hidden" }, g);
    el("path", {
      d: "M -12,-2 C -14,8 -13,18 -9,22 L -6,46 C -5,51 2,51 3,45 L 4,22 " +
         "C 11,22 16,17 15,9 C 14,2 10,-3 4,-3 Z",
      fill: SKIN, stroke: INK, "stroke-width": 4.2, "stroke-linejoin": "round", "stroke-linecap": "round"
    }, point);
    el("path", {
      d: "M 5,10 Q 13,11 13,18 M -10,8 C -19,10 -19,18 -11,19",
      fill: SKIN_SHADE, stroke: INK, "stroke-width": 3.8, "stroke-linecap": "round"
    }, point);

    // 4. chop (firm blade hand)
    const chop = el("g", { "data-hand": "chop", visibility: "hidden" }, g);
    el("path", {
      d: "M -10,-2 L -12,34 C -12,42 10,43 12,34 L 12,10 C 12,2 8,-3 0,-3 Z",
      fill: SKIN, stroke: INK, "stroke-width": 4.2, "stroke-linejoin": "round"
    }, chop);
    el("path", {
      d: "M -4,14 L -4,35 M 4,14 L 4,34 M -11,6 C -21,8 -22,18 -14,21",
      fill: "none", stroke: INK, "stroke-width": 3.5, "stroke-linecap": "round"
    }, chop);

    // 5. akimbo (hip-resting rounded fist/mitten)
    const akimbo = el("g", { "data-hand": "akimbo", visibility: "hidden" }, g);
    el("ellipse", {
      cx: 0, cy: 10, rx: 14, ry: 14,
      fill: SKIN, stroke: INK, "stroke-width": 4.4
    }, akimbo);
    el("path", {
      d: "M -7,10 Q 0,15 7,10",
      stroke: INK, "stroke-width": 3.2, fill: "none", "stroke-linecap": "round"
    }, akimbo);

    // 6. think (curled thoughtful thumb-and-index near chin)
    const think = el("g", { "data-hand": "think", visibility: "hidden" }, g);
    el("path", {
      d: "M -13,-2 C -15,10 -12,24 -4,28 L 4,40 C 8,44 13,40 10,34 L 5,23 " +
         "C 14,20 16,11 12,2 C 9,-3 0,-4 -13,-2 Z",
      fill: SKIN, stroke: INK, "stroke-width": 4.2, "stroke-linejoin": "round"
    }, think);
    el("path", {
      d: "M -10,12 C -20,16 -18,28 -7,28",
      fill: SKIN_SHADE, stroke: INK, "stroke-width": 3.8, "stroke-linecap": "round"
    }, think);

    return g;
  }

  function setHandType(handGroup, type) {
    const nodes = handGroup.querySelectorAll("[data-hand]");
    const valid = ["fist", "open", "point", "chop", "akimbo", "think"];
    const target = valid.indexOf(type) >= 0 ? type : "open";
    for (let i = 0; i < nodes.length; i++) {
      nodes[i].setAttribute("visibility", nodes[i].getAttribute("data-hand") === target ? "visible" : "hidden");
    }
  }

  function solveLimbBezier(sx, sy, angDeg, len, bendDeg, torsoLeanRad) {
    const ang = (angDeg * Math.PI) / 180 + torsoLeanRad * 0.24;
    const wx = sx + Math.sin(ang) * len;
    const wy = sy + Math.cos(ang) * len;
    const dx = wx - sx;
    const dy = wy - sy;
    const dist = Math.max(1, Math.hypot(dx, dy));
    const ux = dx / dist;
    const uy = dy / dist;
    const nx = -uy;
    const ny = ux;
    const mx = (sx + wx) * 0.5;
    const my = (sy + wy) * 0.5;
    const bendOffset = Math.sin((bendDeg * Math.PI) / 180) * len * 0.46;
    const cx = mx + nx * bendOffset;
    const cy = my + ny * bendOffset;
    const tipAngleDeg = (Math.atan2(wy - cy, wx - cx) * 180) / Math.PI - 90;
    return {
      d: `M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${wx.toFixed(1)} ${wy.toFixed(1)}`,
      wx, wy, tipAngleDeg
    };
  }

  function mount(rigEl, tl, totalDur, opts) {
    if (!rigEl) return null;
    const headEl = rigEl.querySelector("#bal-head") || rigEl.querySelector(".bal-head-wrap");
    const svg = rigEl.querySelector(".bal-body-svg");
    if (!headEl || !svg) return null;

    const svgStyle = getComputedStyle(svg);
    const svgW = parseFloat(svgStyle.width) || 480;
    const svgH = parseFloat(svgStyle.height) || 575;
    const svgScale = Math.min(svgW / 480, svgH / 575);

    svg.setAttribute("viewBox", "0 0 480 575");
    svg.setAttribute("preserveAspectRatio", "xMidYMin meet");
    svg.innerHTML = "";

    // Ground contact shadow
    const shadow = el("ellipse", {
      cx: 240, cy: 508, rx: 102, ry: 15,
      fill: "rgba(17,17,17,0.16)"
    }, svg);

    // Legs
    const legLPath = el("path", {
      stroke: INK, "stroke-width": 14, "stroke-linecap": "round", "stroke-linejoin": "round", fill: "none"
    }, svg);
    const shoeL = el("ellipse", { cx: 162, cy: 498, rx: 35, ry: 14, fill: INK }, svg);

    const legRPath = el("path", {
      stroke: INK, "stroke-width": 14, "stroke-linecap": "round", "stroke-linejoin": "round", fill: "none"
    }, svg);
    const shoeR = el("ellipse", { cx: 318, cy: 498, rx: 35, ry: 14, fill: INK }, svg);

    // Left arm
    const armLGroup = el("g", { id: "bal-arm-l" }, svg);
    const armLPath = el("path", {
      stroke: INK, "stroke-width": 13.5, "stroke-linecap": "round", "stroke-linejoin": "round", fill: "none"
    }, armLGroup);
    const handLWrap = el("g", {}, armLGroup);
    const handLInner = buildHandMarkup(handLWrap, -1);

    // Capsule Torso group
    const torsoGrp = el("g", { id: "bal-torso" }, svg);
    el("rect", {
      x: -24, y: -248, width: 48, height: 52, rx: 15,
      fill: SKIN, stroke: INK, "stroke-width": 6
    }, torsoGrp);
    el("path", {
      d: "M -18,-238 Q 0,-228 18,-238",
      stroke: SKIN_SHADE, "stroke-width": 4, fill: "none", "stroke-linecap": "round"
    }, torsoGrp);
    el("path", {
      d: "M -76,-184 C -84,-154 -88,-54 -72,4 C -60,22 60,22 72,4 C 88,-54 84,-154 76,-184 C 66,-210 38,-216 0,-216 C -38,-216 -66,-210 -76,-184 Z",
      fill: COAT, stroke: INK, "stroke-width": 7, "stroke-linejoin": "round"
    }, torsoGrp);
    el("path", {
      d: "M -62,-176 C -68,-140 -70,-54 -58,-8",
      stroke: COAT_LIGHT, "stroke-width": 10, "stroke-linecap": "round", fill: "none", opacity: 0.85
    }, torsoGrp);
    el("path", {
      d: "M -32,-211 Q 0,-168 32,-211",
      stroke: GOLD, "stroke-width": 7, fill: "none", "stroke-linecap": "round"
    }, torsoGrp);
    el("path", {
      d: "M 0,-182 L 0,-105",
      stroke: GOLD, "stroke-width": 4, "stroke-linecap": "round", opacity: 0.9
    }, torsoGrp);
    el("circle", { cx: 0, cy: -158, r: 3.5, fill: GOLD }, torsoGrp);
    el("circle", { cx: 0, cy: -134, r: 3.5, fill: GOLD }, torsoGrp);
    el("path", {
      d: "M 22,-130 L 48,-130",
      stroke: GOLD, "stroke-width": 4, "stroke-linecap": "round", opacity: 0.75
    }, torsoGrp);

    // Right arm (over torso)
    const armRGroup = el("g", { id: "bal-arm-r" }, svg);
    const armRPath = el("path", {
      stroke: INK, "stroke-width": 13.5, "stroke-linecap": "round", "stroke-linejoin": "round", fill: "none"
    }, armRGroup);
    const handRWrap = el("g", {}, armRGroup);
    const handRInner = buildHandMarkup(handRWrap, 1);

    const startPreset = (opts && opts.initialPose) ? PRESETS[opts.initialPose] : PRESETS.neutral;
    const basePose = Object.assign({
      rigX: 0,
      rigY: 0,
      walkPhase: 0,
      walkMix: 0,
      lHand: "open",
      rHand: "akimbo"
    }, startPreset);

    // Pure stateless keyframe tracks per numeric channel
    const NUM_KEYS = [
      "rigX", "rigY", "walkPhase", "walkMix",
      "lean", "hipX", "squat", "shLift", "headTilt", "headNod",
      "lArmAng", "lLen", "lBend", "lHandRot",
      "rArmAng", "rLen", "rBend", "rHandRot",
      "lFootX", "rFootX", "lFootLift", "rFootLift"
    ];
    const tracks = {};
    NUM_KEYS.forEach((k) => { tracks[k] = []; });

    function evalTrack(key, t) {
      const segs = tracks[key];
      let val = basePose[key];
      for (let i = 0; i < segs.length; i++) {
        const s = segs[i];
        if (t <= s.t0) break;
        if (t >= s.t1) {
          val = s.v1;
        } else {
          const p = (t - s.t0) / Math.max(0.0001, s.t1 - s.t0);
          val = s.v0 + (s.v1 - s.v0) * s.ease(p);
          break;
        }
      }
      return val;
    }

    function pushSegment(key, t0, dur, v1, easeFn) {
      const d = Math.max(0.001, dur);
      const t1 = t0 + d;
      const v0 = evalTrack(key, t0);
      // Trim or replace any trailing segments starting after t0 on this track
      const segs = tracks[key];
      while (segs.length > 0 && segs[segs.length - 1].t0 >= t0) {
        segs.pop();
      }
      if (segs.length > 0 && segs[segs.length - 1].t1 > t0) {
        segs[segs.length - 1].t1 = t0;
        segs[segs.length - 1].v1 = v0;
      }
      segs.push({ t0, t1, v0, v1, ease: easeFn });
    }

    const handEventsL = [{ t: 0, type: basePose.lHand }];
    const handEventsR = [{ t: 0, type: basePose.rHand }];

    function resolveHand(events, t) {
      let cur = events[0].type;
      for (let i = 1; i < events.length; i++) {
        if (t >= events[i].t) cur = events[i].type;
        else break;
      }
      return cur;
    }

    function render(t) {
      const p = {};
      for (let i = 0; i < NUM_KEYS.length; i++) {
        const k = NUM_KEYS[i];
        p[k] = evalTrack(k, t);
      }

      // Continuous subtle organic breathing & weight drift
      const breath = Math.sin(t * 2.45) * 2.5;
      const swayDeg = Math.sin(t * 1.45) * 1.35;
      const headCounter = Math.sin(t * 1.45 - 0.6) * 1.5;

      const walkMix = p.walkMix;
      const wp = p.walkPhase;
      const walkBob = walkMix * Math.abs(Math.sin(wp)) * 14;
      const walkStrideL = walkMix * Math.sin(wp) * 52;
      const walkStrideR = walkMix * Math.sin(wp + Math.PI) * 52;
      const walkLiftL = walkMix * Math.max(0, Math.sin(wp)) * 26;
      const walkLiftR = walkMix * Math.max(0, Math.sin(wp + Math.PI)) * 26;
      const walkArmSwing = walkMix * Math.sin(wp) * 34;

      const hipCx = HIP_X0 + p.hipX;
      const hipCy = HIP_Y0 + p.squat + breath - walkBob;
      const leanDeg = p.lean + swayDeg + walkMix * 6.5;
      const leanRad = (leanDeg * Math.PI) / 180;

      torsoGrp.setAttribute("transform", `translate(${hipCx.toFixed(2)} ${hipCy.toFixed(2)}) rotate(${leanDeg.toFixed(2)})`);
      gsap.set(rigEl, { x: p.rigX, y: p.rigY });

      const [neckX, neckY] = rotPt(0, NECK_Y0 - HIP_Y0, leanRad, hipCx, hipCy);
      const headDx = (neckX - HIP_X0) * svgScale;
      const headDy = (neckY - NECK_Y0) * svgScale + p.headNod + breath * 0.45 * svgScale;
      const headRot = leanDeg * 0.58 + p.headTilt + headCounter;
      gsap.set(headEl, { x: headDx, y: headDy, rotation: headRot });

      // Legs
      const [hipLX, hipLY] = rotPt(-34, -4, leanRad, hipCx, hipCy);
      const [hipRX, hipRY] = rotPt(34, -4, leanRad, hipCx, hipCy);

      const footLX = 186 + p.lFootX + walkStrideL;
      const footLY = GROUND_Y - p.lFootLift - walkLiftL;
      const footRX = 294 + p.rFootX + walkStrideR;
      const footRY = GROUND_Y - p.rFootLift - walkLiftR;

      const kneeBendL = -10 - Math.max(0, p.squat) * 0.9 - walkLiftL * 0.75;
      const kneeBendR = 10 + Math.max(0, p.squat) * 0.9 + walkLiftR * 0.75;
      const legLCtrlX = (hipLX + footLX) * 0.5 + kneeBendL;
      const legLCtrlY = (hipLY + footLY) * 0.5 - 6;
      const legRCtrlX = (hipRX + footRX) * 0.5 + kneeBendR;
      const legRCtrlY = (hipRY + footRY) * 0.5 - 6;

      legLPath.setAttribute("d", `M ${hipLX.toFixed(1)} ${hipLY.toFixed(1)} Q ${legLCtrlX.toFixed(1)} ${legLCtrlY.toFixed(1)} ${footLX.toFixed(1)} ${(footLY - 6).toFixed(1)}`);
      legRPath.setAttribute("d", `M ${hipRX.toFixed(1)} ${hipRY.toFixed(1)} Q ${legRCtrlX.toFixed(1)} ${legRCtrlY.toFixed(1)} ${footRX.toFixed(1)} ${(footRY - 6).toFixed(1)}`);

      shoeL.setAttribute("cx", (footLX - 18).toFixed(1));
      shoeL.setAttribute("cy", (footLY + 2).toFixed(1));
      shoeL.setAttribute("transform", `rotate(${(walkLiftL * 0.75).toFixed(1)} ${(footLX - 18).toFixed(1)} ${(footLY + 2).toFixed(1)})`);
      shoeR.setAttribute("cx", (footRX + 18).toFixed(1));
      shoeR.setAttribute("cy", (footRY + 2).toFixed(1));
      shoeR.setAttribute("transform", `rotate(${(-walkLiftR * 0.75).toFixed(1)} ${(footRX + 18).toFixed(1)} ${(footRY + 2).toFixed(1)})`);

      shadow.setAttribute("cx", (HIP_X0 + p.hipX * 0.55).toFixed(1));
      shadow.setAttribute("rx", (96 + Math.abs(footRX - footLX) * 0.16 - walkBob * 0.75).toFixed(1));

      // Arms
      const [shLX, shLY] = rotPt(-78, -148 + p.shLift, leanRad, hipCx, hipCy);
      const [shRX, shRY] = rotPt(78, -148 + p.shLift, leanRad, hipCx, hipCy);

      const armL = solveLimbBezier(
        shLX, shLY,
        p.lArmAng + swayDeg * 0.6 + walkArmSwing,
        ARM_LEN_BASE * p.lLen,
        p.lBend,
        leanRad
      );
      const armR = solveLimbBezier(
        shRX, shRY,
        p.rArmAng - swayDeg * 0.6 - walkArmSwing,
        ARM_LEN_BASE * p.rLen,
        p.rBend,
        leanRad
      );

      armLPath.setAttribute("d", armL.d);
      armRPath.setAttribute("d", armR.d);

      handLWrap.setAttribute("transform", `translate(${armL.wx.toFixed(1)} ${armL.wy.toFixed(1)}) rotate(${(armL.tipAngleDeg + p.lHandRot).toFixed(1)})`);
      handRWrap.setAttribute("transform", `translate(${armR.wx.toFixed(1)} ${armR.wy.toFixed(1)}) rotate(${(armR.tipAngleDeg + p.rHandRot).toFixed(1)})`);

      setHandType(handLInner, resolveHand(handEventsL, t));
      setHandType(handRInner, resolveHand(handEventsR, t));
    }

    // Pure time-driver tween from 0 -> totalDur
    const driver = { t: 0 };
    tl.fromTo(driver, { t: 0 }, {
      t: totalDur,
      duration: totalDur,
      ease: "none",
      onUpdate: function () { render(driver.t); }
    }, 0);

    function act(at, target, opts) {
      const cfg = opts || {};
      const dur = cfg.dur !== undefined ? cfg.dur : 0.42;
      const armEase = resolveEase(cfg.ease || "power3.out");
      const spec = typeof target === "string"
        ? Object.assign({}, PRESETS[target] || PRESETS.neutral, cfg.override || {})
        : Object.assign({}, target);

      if (spec.lHand) {
        handEventsL.push({ t: at + dur * 0.22, type: spec.lHand });
        handEventsL.sort((a, b) => a.t - b.t);
      }
      if (spec.rHand) {
        handEventsR.push({ t: at + dur * 0.22, type: spec.rHand });
        handEventsR.sort((a, b) => a.t - b.t);
      }

      // Staggered overlapping follow-through: Body/Hips -> Arms -> Head
      ["lean", "hipX", "squat", "shLift", "lFootX", "rFootX", "lFootLift", "rFootLift"].forEach((k) => {
        if (spec[k] !== undefined) pushSegment(k, at, dur, spec[k], EASES.inOut);
      });
      ["lArmAng", "lLen", "lBend", "lHandRot", "rArmAng", "rLen", "rBend", "rHandRot"].forEach((k) => {
        if (spec[k] !== undefined) pushSegment(k, at + 0.025, dur * 0.96, spec[k], armEase);
      });
      ["headTilt", "headNod"].forEach((k) => {
        if (spec[k] !== undefined) pushSegment(k, at + 0.055, dur * 1.08, spec[k], EASES.outBack);
      });
    }

    let walkAccum = 0;
    function walkTo(at, toX, toY, dur, steps, endPose) {
      const nSteps = steps || 3;
      const d = dur || 0.55;
      walkAccum += nSteps * Math.PI;
      pushSegment("rigX", at, d, toX, EASES.inOut);
      pushSegment("rigY", at, d, toY, EASES.inOut);
      pushSegment("walkMix", at, Math.min(0.10, d * 0.2), 1, EASES.outCubic);
      pushSegment("walkPhase", at, d, walkAccum, EASES.linear);
      pushSegment("walkMix", at + d - Math.min(0.12, d * 0.25), Math.min(0.12, d * 0.25), 0, EASES.inOut);
      if (endPose) {
        act(at + d * 0.72, endPose, { dur: 0.34 });
      }
    }

    render(0);

    return {
      act,
      walkTo,
      render,
      PRESETS
    };
  }

  global.BalaramanRig = {
    mount,
    PRESETS
  };
})(window);
