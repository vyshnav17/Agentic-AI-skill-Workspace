import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { NalukettuWorld } from "./world";
import { InkPass, noInkFallback } from "./ink";
import { LensBlur } from "./lensblur";
import { WhipBlurEffect } from "./whipblur";
import { GradeEffect, GRADES } from "./grade";
import { TOTAL, SHOTS, layersAt, dofAt, whipAt } from "./story";
import { Captions } from "./Captions";
import { Branding } from "./Branding";

const makeBloom = () =>
  new BloomEffect({
    blendFunction: BlendFunction.ADD,
    intensity: 0.5,
    luminanceThreshold: 1.0,
    luminanceSmoothing: 0.2,
    mipmapBlur: true,
    levels: 6,
    radius: 0.58,
  });

const fwd = new THREE.Vector3();
const fpt = new THREE.Vector3();

const Inner: React.FC<{ id: number }> = ({ id }) => {
  const f = useCurrentFrame();
  const { camera, scene } = useThree();
  const world = useMemo(() => new NalukettuWorld(scene), [scene]);
  const target = useMemo(() => new THREE.Vector3(), []);

  const fx = useMemo(
    () => ({
      ink: new InkPass(scene, camera as THREE.PerspectiveCamera),
      lens: new LensBlur({ maxCoC: 20, nearScale: 1.2 }),
      bloom: makeBloom(),
      whip: new WhipBlurEffect(),
      tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
      grade: new GradeEffect(GRADES.day, 1),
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
  target.copy(world.update(id, f, cam, scene));
  noInkFallback(world.root);

  const d = dofAt(f);
  cam.getWorldDirection(fwd);
  fpt.copy(target);
  fx.lens.focus = Math.max(0.4, fpt.sub(cam.position).dot(fwd));
  fx.lens.cInf = d;

  const whip = whipAt(f);
  fx.whip.setWhip(whip.dx, whip.dy, whip.px);

  const lightKey = (SHOTS[id] ?? SHOTS[0]).light;
  fx.grade.setLight(lightKey);

  // Strict Composer Order:
  // 1) Edge-Detect Ink Pass -> 2) Depth-of-Field Pass -> 3) HDR Bloom -> 4) Motion-Blur Whip -> 5) Neutral Tone Map + Grade + Vignette
  return (
    <EffectComposer multisampling={4}>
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

export const NalukettuShort: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const layers = layersAt(f);

  return (
    <AbsoluteFill style={{ backgroundColor: "#1A2274" }}>
      <Audio src={staticFile("soundtrack.wav")} />
      {layers.map((layer, idx) => (
        <AbsoluteFill key={idx} style={{ opacity: layer.alpha }}>
          <ThreeCanvas width={width} height={height} shadows dpr={[1, 1]}>
            <Inner id={layer.id} />
          </ThreeCanvas>
        </AbsoluteFill>
      ))}
      <Captions />
      <Branding />
    </AbsoluteFill>
  );
};

export const NALUKETTU_TOTAL_FRAMES = TOTAL;
