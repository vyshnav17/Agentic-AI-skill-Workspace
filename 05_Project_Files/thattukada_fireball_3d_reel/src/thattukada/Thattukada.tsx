import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { ThattukadaWorld } from "./world";
import { InkPass, noInkFallback } from "./ink";
import { LensBlur } from "./lensblur";
import { WhipBlurEffect } from "./whipblur";
import { GradeEffect, GRADES } from "./grade";
import { TOTAL, dofAt, lightAt, whipAt } from "./story";
import { Captions } from "./Captions";
import { Branding } from "./Branding";

const makeBloom = () =>
  new BloomEffect({
    blendFunction: BlendFunction.ADD,
    intensity: 0.52,
    luminanceThreshold: 1.0,
    luminanceSmoothing: 0.2,
    mipmapBlur: true,
    levels: 6,
    radius: 0.6,
  });

const fwd = new THREE.Vector3();
const fpt = new THREE.Vector3();

const Inner: React.FC = () => {
  const f = useCurrentFrame();
  const { camera, scene } = useThree();
  const world = useMemo(() => new ThattukadaWorld(scene), [scene]);
  const target = useMemo(() => new THREE.Vector3(), []);

  const fx = useMemo(
    () => ({
      ink: new InkPass(scene, camera as THREE.PerspectiveCamera),
      lens: new LensBlur({ maxCoC: 20, nearScale: 1.2 }),
      bloom: makeBloom(),
      whip: new WhipBlurEffect(),
      tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
      grade: new GradeEffect(GRADES.storm, 1),
    }),
    [camera, scene]
  );

  useEffect(
    () => () => {
      if (typeof (fx.ink as unknown as { dispose?: () => void }).dispose === "function") {
        (fx.ink as unknown as { dispose: () => void }).dispose();
      }
    },
    [fx]
  );

  const cam = camera as THREE.PerspectiveCamera;
  target.copy(world.update(f, cam, scene));
  noInkFallback(world.root);

  const d = dofAt(f);
  cam.getWorldDirection(fwd);
  fpt.copy(target);
  fx.lens.focus = Math.max(0.4, fpt.sub(cam.position).dot(fwd));
  fx.lens.cInf = d;

  const whip = whipAt(f);
  fx.whip.setWhip(whip.dx, whip.dy, whip.px);
  fx.grade.setLight(lightAt(f));

  // Strict Composer Order: Edge-Ink -> DOF -> HDR Bloom -> Motion-Blur Whip -> Neutral Tone Map + Grade + Vignette
  return (
    <EffectComposer multisampling={0}>
      <primitive object={fx.ink} dispose={null} />
      <primitive object={fx.lens.pre} dispose={null} />
      <primitive object={fx.lens.main} dispose={null} />
      <primitive object={fx.bloom} dispose={null} />
      <primitive object={fx.whip} dispose={null} />
      <primitive object={fx.tone} />
      <primitive object={fx.grade} dispose={null} />
    </EffectComposer>
  );
};

export const ThattukadaShort: React.FC = () => {
  const { width, height } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: "#16205E" }}>
      <Audio src={staticFile("soundtrack.wav")} />
      <ThreeCanvas width={width} height={height} shadows dpr={[1, 1]}>
        <Inner />
      </ThreeCanvas>
      <Captions />
      <Branding />
    </AbsoluteFill>
  );
};

export const THATTUKADA_TOTAL_FRAMES = TOTAL;
