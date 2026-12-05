import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import * as THREE from "three";
import { SushrutaWorld } from "./world";
import { InkPass, noInkFallback } from "./ink";
import { GradeEffect, GRADES } from "./grade";
import { drawCharacterCanvas, OUTFITS } from "./toon";

const CoverScene: React.FC = () => {
  const { camera, scene } = useThree();
  const world = React.useMemo(() => new SushrutaWorld(scene), [scene]);
  const fx = React.useMemo(
    () => ({
      ink: new InkPass(scene, camera as THREE.PerspectiveCamera),
      bloom: new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.55, luminanceThreshold: 1.0, mipmapBlur: true }),
      tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
      grade: new GradeEffect(GRADES.xray, 1),
    }),
    [camera, scene]
  );

  // Use Shot 12 (X-Ray Ant Head Latch after flash, cleanly tilted so badge sits below top pill)
  world.update(12, 1420, camera as THREE.PerspectiveCamera, scene);
  (camera as THREE.PerspectiveCamera).position.set(28.0, 2.1, 5.2);
  (camera as THREE.PerspectiveCamera).lookAt(28.0, 1.85, 0);
  noInkFallback(world.root);

  return (
    <EffectComposer multisampling={4}>
      <primitive object={fx.ink} dispose={null} />
      <primitive object={fx.bloom} dispose={null} />
      <primitive object={fx.tone} />
      <primitive object={fx.grade} dispose={null} />
    </EffectComposer>
  );
};

function characterDataUrl(role: "rival" | "sushruta", expr: "purple_rage" | "calm_closed", prop: "needle" | "jar") {
  if (typeof document === "undefined") return "";
  const c = drawCharacterCanvas(OUTFITS[role], {
    expr,
    mode: "stand",
    prop,
    facing: role === "rival" ? 1 : -1,
    leanDeg: role === "rival" ? -4 : 2,
    f: 10,
  });
  return c.toDataURL("image/png");
}

export const CoverPoster: React.FC = () => {
  const rivalUrl = React.useMemo(() => characterDataUrl("rival", "purple_rage", "needle"), []);
  const sushrutaUrl = React.useMemo(() => characterDataUrl("sushruta", "calm_closed", "jar"), []);

  return (
    <AbsoluteFill style={{ backgroundColor: "#041E16", overflow: "hidden" }}>
      <style>{`
        @font-face {
          font-family: 'KalkandamNupuram';
          src: url('${staticFile("fonts/Nupuram-Black.ttf")}') format('truetype');
          font-weight: 900;
          font-style: normal;
        }
      `}</style>

      <AbsoluteFill>
        <ThreeCanvas width={1080} height={1920} shadows dpr={[1, 1]}>
          <CoverScene />
        </ThreeCanvas>
      </AbsoluteFill>

      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(4,30,22,0.92) 0%, rgba(26,34,116,0.58) 42%, rgba(26,34,116,0.32) 62%, rgba(4,30,22,0.94) 100%)",
        }}
      />

      {/* Profile-Grid Safe Zone Container (Y = 285..1635px) */}
      <div
        style={{
          position: "absolute",
          top: 295,
          left: 48,
          right: 48,
          height: 1330,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "space-between",
          paddingTop: 24,
          paddingBottom: 24,
        }}
      >
        {/* Top Brand Pill */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            padding: "10px 26px 10px 14px",
            borderRadius: 999,
            backgroundColor: "rgba(4, 30, 22, 0.88)",
            border: "2.5px solid #F2A51C",
            boxShadow: "0 8px 24px rgba(0,0,0,0.55)",
          }}
        >
          <Img
            src={staticFile("images/insta_dp.png")}
            style={{ width: 46, height: 46, borderRadius: "50%", objectFit: "cover" }}
          />
          <span
            style={{
              fontFamily: "'Montserrat', 'Arial Black', sans-serif",
              fontWeight: 900,
              fontSize: 28,
              color: "#FFF6E0",
              letterSpacing: "0.03em",
            }}
          >
            @keralainframe
          </span>
        </div>

        {/* Hero Headline */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16, textAlign: "center" }}>
          <div
            style={{
              fontFamily: "'KalkandamNupuram', sans-serif",
              fontWeight: 900,
              fontSize: 94,
              lineHeight: 1.08,
              color: "#FFFFFF",
              paintOrder: "stroke fill",
              WebkitTextStroke: "14px #041E16",
              textShadow: "0 8px 24px rgba(0,0,0,0.9)",
            }}
          >
            മുറിവ് തുന്നാൻ
          </div>

          <div
            style={{
              backgroundColor: "#F2A51C",
              padding: "12px 36px",
              borderRadius: 22,
              border: "5px solid #1B1620",
              boxShadow: "0 12px 30px rgba(0,0,0,0.65)",
              transform: "rotate(-1.5deg)",
            }}
          >
            <span
              style={{
                fontFamily: "'KalkandamNupuram', sans-serif",
                fontWeight: 900,
                fontSize: 84,
                color: "#041E16",
                lineHeight: 1.15,
              }}
            >
              ജീവനുള്ള ഉറുമ്പ്!
            </span>
          </div>

          <div
            style={{
              marginTop: 10,
              padding: "8px 24px",
              borderRadius: 999,
              backgroundColor: "rgba(27, 22, 32, 0.88)",
              border: "2px solid rgba(255,255,255,0.28)",
              fontFamily: "'Montserrat', 'Arial Black', sans-serif",
              fontWeight: 800,
              fontSize: 26,
              color: "#FFD54F",
              letterSpacing: "0.08em",
            }}
          >
            600 BCE · THE FIRST SURGICAL STAPLER
          </div>
        </div>

        {/* Dual Bean-Head Showdown */}
        <div
          style={{
            position: "relative",
            width: "100%",
            height: 540,
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            paddingLeft: 10,
            paddingRight: 10,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 420 }}>
            <div
              style={{
                padding: "6px 18px",
                borderRadius: 12,
                backgroundColor: "#D62E2E",
                border: "3px solid #1B1620",
                color: "#FFFFFF",
                fontFamily: "'Montserrat', 'Arial Black', sans-serif",
                fontWeight: 900,
                fontSize: 26,
                marginBottom: -20,
                zIndex: 2,
              }}
            >
              THREAD: RIPPED!
            </div>
            {rivalUrl ? (
              <img src={rivalUrl} style={{ height: 480, objectFit: "contain", filter: "drop-shadow(0 12px 24px rgba(0,0,0,0.75))" }} />
            ) : null}
          </div>

          <div
            style={{
              position: "absolute",
              left: "50%",
              top: "42%",
              transform: "translate(-50%, -50%) rotate(-6deg)",
              width: 106,
              height: 106,
              borderRadius: "50%",
              backgroundColor: "#F2A51C",
              border: "5px solid #1B1620",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: "'Montserrat', 'Arial Black', sans-serif",
              fontWeight: 900,
              fontSize: 44,
              color: "#041E16",
              boxShadow: "0 10px 24px rgba(0,0,0,0.75)",
              zIndex: 5,
            }}
          >
            VS
          </div>

          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 420 }}>
            <div
              style={{
                padding: "6px 18px",
                borderRadius: 12,
                backgroundColor: "#149B8E",
                border: "3px solid #1B1620",
                color: "#FFFFFF",
                fontFamily: "'Montserrat', 'Arial Black', sans-serif",
                fontWeight: 900,
                fontSize: 26,
                marginBottom: -20,
                zIndex: 2,
              }}
            >
              ANT LOCK: SEALED!
            </div>
            {sushrutaUrl ? (
              <img src={sushrutaUrl} style={{ height: 480, objectFit: "contain", filter: "drop-shadow(0 12px 24px rgba(0,0,0,0.75))" }} />
            ) : null}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
