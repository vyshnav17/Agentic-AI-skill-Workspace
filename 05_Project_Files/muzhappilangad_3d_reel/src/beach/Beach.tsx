import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { BeachWorld } from "./world";
import { InkPass, noInkFallback } from "./ink";
import { LensBlur } from "./lensblur";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "./grade";
import { TOTAL, FLASH_AT, SHOTS, layersAt, dofAt } from "./story";
import { Captions } from "./Captions";

const makeBloom = () =>
  new BloomEffect({
    blendFunction: BlendFunction.ADD,
    intensity: 0.55,
    luminanceThreshold: 1.0,
    luminanceSmoothing: 0.2,
    mipmapBlur: true,
    levels: 6,
    radius: 0.6,
  });

const fwd = new THREE.Vector3();
const fpt = new THREE.Vector3();

const Inner: React.FC<{ id: number }> = ({ id }) => {
  const f = useCurrentFrame();
  const { camera, scene } = useThree();
  const world = useMemo(() => new BeachWorld(scene), [scene]);
  const target = useMemo(() => new THREE.Vector3(), []);

  const fx = useMemo(
    () => ({
      ink: new InkPass(scene, camera as THREE.PerspectiveCamera),
      lens: new LensBlur({ maxCoC: 24, nearScale: 1.2 }),
      bloom: makeBloom(),
      tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
      grade: new GradeEffect(GRADES.day, GRADE_STRENGTH.day),
    }),
    [camera, scene]
  );

  useEffect(() => () => { if (typeof (fx.ink as unknown as { dispose?: () => void }).dispose === "function") (fx.ink as unknown as { dispose: () => void }).dispose(); }, [fx]);

  const cam = camera as THREE.PerspectiveCamera;
  target.copy(world.update(id, f, cam, scene));
  noInkFallback(world.root);

  const d = dofAt(f);
  cam.getWorldDirection(fwd);
  fpt.copy(target);
  fx.lens.focus = Math.max(0.3, fpt.sub(cam.position).dot(fwd));
  fx.lens.cInf = d;

  const lightKey = (SHOTS[id] ?? SHOTS[0]).light;
  gradeFor(fx.grade, lightKey);

  return (
    <EffectComposer multisampling={4}>
      <primitive object={fx.ink} dispose={null} />
      <primitive object={fx.lens.pre} dispose={null} />
      <primitive object={fx.lens.main} dispose={null} />
      <primitive object={fx.bloom} dispose={null} />
      <primitive object={fx.tone} />
      <primitive object={fx.grade} dispose={null} />
    </EffectComposer>
  );
};

export const BeachShort: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const layers = layersAt(f);
  const flashAlpha = f >= FLASH_AT && f < FLASH_AT + 4 ? 1 - (f - FLASH_AT) / 4 : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0b1520" }}>
      <Audio src={staticFile("voice.wav")} />
      {layers.map((layer) => (
        <AbsoluteFill key={layer.id} style={{ opacity: layer.alpha }}>
          <ThreeCanvas width={width} height={height} shadows dpr={[1, 1]}>
            <Inner id={layer.id} />
          </ThreeCanvas>
        </AbsoluteFill>
      ))}
      {flashAlpha > 0 ? (
        <AbsoluteFill style={{ backgroundColor: "#ffffff", opacity: flashAlpha, pointerEvents: "none" }} />
      ) : null}
      <Captions />
    </AbsoluteFill>
  );
};

export const BEACH_TOTAL_FRAMES = TOTAL;
