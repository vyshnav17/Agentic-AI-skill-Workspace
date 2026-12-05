/**
 * Deterministic 60fps 2-bone kinematic rig for Lahel Vakkachan (@RicksClips3000 style).
 * Pure function of timeline state — 100% seek-safe for HyperFrames preview & render.
 * SVG viewBox: 520 x 840, ground line at y = 780, center x = 260.
 */
(function (global) {
  function deg2rad(d) {
    return (d * Math.PI) / 180;
  }

  function rotPt(px, py, cx, cy, angleRad) {
    var dx = px - cx;
    var dy = py - cy;
    var c = Math.cos(angleRad);
    var s = Math.sin(angleRad);
    return [cx + dx * c - dy * s, cy + dx * s + dy * c];
  }

  function twoBone(sx, sy, aDeg, bendDeg, len1, len2) {
    var r1 = deg2rad(aDeg);
    var r2 = deg2rad(aDeg + bendDeg);
    var ex = sx + Math.sin(r1) * len1;
    var ey = sy + Math.cos(r1) * len1;
    var hx = ex + Math.sin(r2) * len2;
    var hy = ey + Math.cos(r2) * len2;
    var cx = (sx + hx) * 0.5 + (ex - (sx + hx) * 0.5) * 1.18;
    var cy = (sy + hy) * 0.5 + (ey - (sy + hy) * 0.5) * 1.18;
    return {
      ex: ex,
      ey: ey,
      hx: hx,
      hy: hy,
      d:
        "M " +
        sx.toFixed(1) +
        " " +
        sy.toFixed(1) +
        " Q " +
        cx.toFixed(1) +
        " " +
        cy.toFixed(1) +
        " " +
        hx.toFixed(1) +
        " " +
        hy.toFixed(1),
    };
  }

  function buildRigMarkup() {
    return (
      '<div class="vak-head"><img src="assets/images/vakkachan_head.png" alt="Lahel Vakkachan" /></div>' +
      '<svg class="vak-svg" viewBox="0 0 520 840">' +
      '  <ellipse class="vak-shadow" cx="0" cy="0" rx="82" ry="14" fill="#111111" opacity="0.20" />' +
      '  <g class="vak-legs">' +
      '    <path class="leg-l-path" d="" stroke="#111111" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" fill="none" />' +
      '    <path class="shoe-l" d="M -22 6 Q -24 -14 -4 -14 L 14 -14 Q 34 -12 36 6 Z" fill="#111111" stroke="#111111" stroke-width="4" stroke-linejoin="round" />' +
      '    <path class="leg-r-path" d="" stroke="#111111" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" fill="none" />' +
      '    <path class="shoe-r" d="M -22 6 Q -24 -14 -4 -14 L 14 -14 Q 34 -12 36 6 Z" fill="#111111" stroke="#111111" stroke-width="4" stroke-linejoin="round" />' +
      '  </g>' +
      '  <path class="arm-l-path" d="" stroke="#111111" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" fill="none" />' +
      '  <circle class="hand-l" cx="0" cy="0" r="19" fill="#E8B89A" stroke="#111111" stroke-width="5" />' +
      '  <g class="vak-torso">' +
      '    <path d="M -58 -194 Q 0 -212 58 -194 L 74 -8 Q 0 12 -74 -8 Z" fill="#FFFFFF" stroke="#111111" stroke-width="7" stroke-linejoin="round" />' +
      '    <path d="M -30 -196 Q 0 -150 30 -196" stroke="#F2A51C" stroke-width="7" fill="none" stroke-linecap="round" />' +
      '    <path d="M 0 -174 L 0 -6" stroke="#D1CFC7" stroke-width="4" stroke-linecap="round" />' +
      '    <path d="M -46 -136 L -20 -136 L -20 -106 L -46 -106 Z" fill="none" stroke="#111111" stroke-width="3.5" stroke-linejoin="round" />' +
      '    <path d="M -70 -14 Q 0 2 70 -14 L 72 6 Q 0 20 -72 6 Z" fill="#064E3B" stroke="#111111" stroke-width="5" stroke-linejoin="round" />' +
      '  </g>' +
      '  <path class="arm-r-path" d="" stroke="#111111" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" fill="none" />' +
      '  <circle class="hand-r" cx="0" cy="0" r="19" fill="#E8B89A" stroke="#111111" stroke-width="5" />' +
      "</svg>"
    );
  }

  function createVakkachanRig(compId, tl, initial) {
    var rootEl = document.querySelector('[data-composition-id="' + compId + '"]');
    var rigEl = rootEl ? rootEl.querySelector(".vak-rig") : null;
    if (!rigEl) return null;

    if (!rigEl.querySelector(".vak-svg")) {
      rigEl.innerHTML = buildRigMarkup();
    }

    var headEl = rigEl.querySelector(".vak-head");
    var shadowEl = rigEl.querySelector(".vak-shadow");
    var torsoEl = rigEl.querySelector(".vak-torso");
    var legLEl = rigEl.querySelector(".leg-l-path");
    var legREl = rigEl.querySelector(".leg-r-path");
    var shoeLEl = rigEl.querySelector(".shoe-l");
    var shoeREl = rigEl.querySelector(".shoe-r");
    var armLEl = rigEl.querySelector(".arm-l-path");
    var handLEl = rigEl.querySelector(".hand-l");
    var armREl = rigEl.querySelector(".arm-r-path");
    var handREl = rigEl.querySelector(".hand-r");

    var state = Object.assign(
      {
        x: 0,
        y: 0,
        scale: 1,
        facing: 1,
        lean: 0,
        squash: 1,
        shrug: 0,
        walkPhase: 0,
        walkAmp: 0,
        headTilt: 0,
        headX: 0,
        headY: 0,
        armL: -24,
        elbowL: -35,
        armR: 24,
        elbowR: 35,
        legL: -10,
        kneeL: 4,
        legR: 10,
        kneeR: -4,
      },
      initial || {}
    );

    function draw() {
      var groundY = 780;
      var cx = 260;
      var jumpLift = Math.max(0, -state.y);
      var walkBob = state.walkAmp * Math.abs(Math.sin(state.walkPhase)) * 14;

      var sx = state.scale * (1 / Math.sqrt(Math.max(0.72, state.squash)));
      var sy = state.scale * state.squash;

      if (shadowEl) {
        var shScale = Math.max(0.45, 1 - jumpLift / 220);
        shadowEl.setAttribute(
          "transform",
          "translate(" +
            (cx + state.x).toFixed(1) +
            " " +
            (groundY + 6).toFixed(1) +
            ") scale(" +
            (shScale * state.scale).toFixed(3) +
            " " +
            state.scale.toFixed(3) +
            ")"
        );
        shadowEl.setAttribute("opacity", (0.20 * shScale).toFixed(3));
      }

      var hipY = groundY - 224 * sy + state.y - walkBob;
      var hipX = cx + state.x;
      var leanRad = deg2rad(state.lean);
      var torsoH = 200 * sy;
      var shCenter = rotPt(hipX, hipY - torsoH, hipX, hipY, leanRad);
      var shX = shCenter[0];
      var shY = shCenter[1] - state.shrug;

      var w = state.walkPhase;
      var amp = state.walkAmp;
      var strideL = amp * Math.sin(w) * 32;
      var strideR = amp * Math.sin(w + Math.PI) * 32;
      var kneeLiftL = amp * Math.max(0, Math.cos(w)) * 46;
      var kneeLiftR = amp * Math.max(0, Math.cos(w + Math.PI)) * 46;
      var armWalkL = amp * Math.sin(w + Math.PI) * 28;
      var armWalkR = amp * Math.sin(w) * 28;

      var hipL = rotPt(hipX - 30 * sx, hipY - 2, hipX, hipY, leanRad);
      var hipR = rotPt(hipX + 30 * sx, hipY - 2, hipX, hipY, leanRad);

      var legLen1 = 114 * sy;
      var legLen2 = 110 * sy;
      var lLeg = twoBone(
        hipL[0],
        hipL[1],
        state.legL + strideL,
        state.kneeL + kneeLiftL,
        legLen1,
        legLen2
      );
      var rLeg = twoBone(
        hipR[0],
        hipR[1],
        state.legR + strideR,
        state.kneeR - kneeLiftR,
        legLen1,
        legLen2
      );

      if (legLEl) legLEl.setAttribute("d", lLeg.d);
      if (legREl) legREl.setAttribute("d", rLeg.d);

      if (shoeLEl) {
        var shoeAngleL = (state.legL + strideL) * 0.4;
        shoeLEl.setAttribute(
          "transform",
          "translate(" +
            lLeg.hx.toFixed(1) +
            " " +
            lLeg.hy.toFixed(1) +
            ") rotate(" +
            shoeAngleL.toFixed(1) +
            ") scale(" +
            (-sx).toFixed(3) +
            " " +
            sy.toFixed(3) +
            ")"
        );
      }
      if (shoeREl) {
        var shoeAngleR = (state.legR + strideR) * 0.4;
        shoeREl.setAttribute(
          "transform",
          "translate(" +
            rLeg.hx.toFixed(1) +
            " " +
            rLeg.hy.toFixed(1) +
            ") rotate(" +
            shoeAngleR.toFixed(1) +
            ") scale(" +
            sx.toFixed(3) +
            " " +
            sy.toFixed(3) +
            ")"
        );
      }

      if (torsoEl) {
        torsoEl.setAttribute(
          "transform",
          "translate(" +
            hipX.toFixed(1) +
            " " +
            hipY.toFixed(1) +
            ") rotate(" +
            state.lean.toFixed(2) +
            ") scale(" +
            sx.toFixed(3) +
            " " +
            sy.toFixed(3) +
            ")"
        );
      }

      var shL = rotPt(hipX - 60 * sx, hipY - 172 * sy - state.shrug, hipX, hipY, leanRad);
      var shR = rotPt(hipX + 60 * sx, hipY - 172 * sy - state.shrug, hipX, hipY, leanRad);

      var armLen1 = 92 * state.scale;
      var armLen2 = 88 * state.scale;
      var lArm = twoBone(
        shL[0],
        shL[1],
        state.armL + armWalkL + state.lean * 0.35,
        state.elbowL,
        armLen1,
        armLen2
      );
      var rArm = twoBone(
        shR[0],
        shR[1],
        state.armR + armWalkR + state.lean * 0.35,
        state.elbowR,
        armLen1,
        armLen2
      );

      if (armLEl) armLEl.setAttribute("d", lArm.d);
      if (handLEl) {
        handLEl.setAttribute("cx", lArm.hx.toFixed(1));
        handLEl.setAttribute("cy", lArm.hy.toFixed(1));
        handLEl.setAttribute("r", (19 * state.scale).toFixed(1));
      }
      if (armREl) armREl.setAttribute("d", rArm.d);
      if (handREl) {
        handREl.setAttribute("cx", rArm.hx.toFixed(1));
        handREl.setAttribute("cy", rArm.hy.toFixed(1));
        handREl.setAttribute("r", (19 * state.scale).toFixed(1));
      }

      if (headEl) {
        var hxPos = shX + state.headX - 125;
        var hyPos = shY + state.headY - 266;
        var totalTilt = state.headTilt + state.lean * 0.45;
        headEl.style.transform =
          "translate(" +
          hxPos.toFixed(1) +
          "px, " +
          hyPos.toFixed(1) +
          "px) rotate(" +
          totalTilt.toFixed(2) +
          "deg) scale(" +
          (state.scale * state.facing).toFixed(3) +
          ", " +
          state.scale.toFixed(3) +
          ")";
      }
    }

    if (tl) {
      tl.eventCallback("onUpdate", draw);
    }

    function pose(at, dur, props, ease) {
      tl.to(state, Object.assign({ duration: dur, ease: ease || "power2.inOut" }, props), at);
    }

    function walk(at, dur, fromX, toX, steps) {
      var ph = (steps || 2) * Math.PI;
      tl.fromTo(
        state,
        { x: fromX, walkPhase: 0, walkAmp: 0, lean: -6 },
        { x: toX, walkPhase: ph, walkAmp: 1, lean: -3, duration: dur * 0.82, ease: "power1.inOut" },
        at
      );
      tl.to(state, { walkAmp: 0, lean: 0, duration: dur * 0.25, ease: "power2.out" }, at + dur * 0.78);
    }

    function hop(at, height, dur) {
      var d = dur || 0.44;
      tl.to(state, { squash: 0.87, y: 6, headY: 8, duration: d * 0.22, ease: "power2.in" }, at);
      tl.to(
        state,
        { squash: 1.11, y: -(height || 36), headY: -6, duration: d * 0.34, ease: "power2.out" },
        at + d * 0.22
      );
      tl.to(state, { squash: 0.88, y: 4, headY: 7, duration: d * 0.26, ease: "power2.in" }, at + d * 0.56);
      tl.to(state, { squash: 1.0, y: 0, headY: 0, duration: d * 0.24, ease: "power2.out" }, at + d * 0.82);
    }

    function talk(at, dur, tiltDeg) {
      var d = dur || 0.65;
      var t = tiltDeg || 9;
      tl.to(state, { headTilt: -t, lean: -3, shrug: 4, duration: d * 0.35, ease: "sine.inOut" }, at);
      tl.to(state, { headTilt: t * 0.8, lean: 2, shrug: 0, duration: d * 0.35, ease: "sine.inOut" }, at + d * 0.35);
      tl.to(state, { headTilt: 0, lean: 0, duration: d * 0.30, ease: "sine.out" }, at + d * 0.70);
    }

    function kick(at) {
      // Anticipation lean back + knee chamber -> snappy front-left kick -> smooth settle
      tl.to(state, { lean: 14, squash: 0.92, legL: -42, kneeL: 78, armL: -48, elbowL: -40, armR: 48, elbowR: 30, headTilt: -8, duration: 0.18, ease: "power2.in" }, at);
      tl.to(state, { lean: 18, squash: 1.04, legL: -96, kneeL: 12, armL: -70, elbowL: -20, armR: 58, elbowR: 18, headTilt: -10, duration: 0.14, ease: "power3.out" }, at + 0.18);
      tl.to(state, { lean: 0, squash: 1.0, legL: -10, kneeL: 4, armL: -24, elbowL: -35, armR: 24, elbowR: 35, headTilt: 0, duration: 0.34, ease: "power2.inOut" }, at + 0.36);
    }

    draw();
    return { state: state, draw: draw, pose: pose, walk: walk, hop: hop, talk: talk, kick: kick };
  }

  global.createVakkachanRig = createVakkachanRig;
})(window);
