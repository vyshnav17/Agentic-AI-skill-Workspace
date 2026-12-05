import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import * as THREE from "three";
import { ThattukadaWorld } from "./world";
import { InkPass, noInkFallback } from "./ink";
import { GradeEffect, GRADES } from "./grade";
import { drawCharacterCanvas, OUTFITS } from "./toon";

const CoverScene: React.FC = () => {
  const { camera, scene } = useThree();
  const world = React.useMemo(() => new ThattukadaWorld(scene), [scene]);
  const fx = React.useMemo(
    () => ({
      ink: new InkPass(scene, camera as THREE.PerspectiveCamera),
      bloom: new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.65, luminanceThreshold: 1.0, mipmapBlur: true }),
      tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
      grade: new GradeEffect(GRADES.golden, 1),
    }),
    [camera, scene]
  );

  // Frame 6080: 20ft HDR Fireball erupting over Shaji Star Fast Food (hide 3D cast so 2D VS foreground stays clean)
  world.update(6080, camera as THREE.PerspectiveCamera, scene);
  world.shaji.group.visible = false;
  world.unni.group.visible = false;
  world.crowd.forEach((c) => {
    c.group.visible = false;
  });
  noInkFallback(world.root);

  return (
    <EffectComposer multisampling={0}>
      <primitive object={fx.ink} dispose={null} />
      <primitive object={fx.bloom} dispose={null} />
      <primitive object={fx.tone} />
      <primitive object={fx.grade} dispose={null} />
    </EffectComposer>
  );
};

function characterDataUrl(
  role: "shaji" | "unni",
  expr: "charred" | "calm_closed",
  prop: "blue_bucket" | "pazhampori"
) {
  if (typeof document === "undefined") return "";
  const c = drawCharacterCanvas(OUTFITS[role], {
    expr,
    mode: role === "unni" ? "bite" : "stand",
    prop,
    facing: role === "shaji" ? 1 : -1,
    leanDeg: role === "shaji" ? -4 : 2,
    f: 12,
  });
  return c.toDataURL("image/png");
}

export const CoverPoster: React.FC = () => {
  const shajiUrl = React.useMemo(() => characterDataUrl("shaji", "charred", "blue_bucket"), []);
  const unniUrl = React.useMemo(() => characterDataUrl("unni", "calm_closed", "pazhampori"), []);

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

      {/* 3D Fireball Backdrop */}
      <AbsoluteFill>
        <ThreeCanvas width={1080} height={1920} shadows dpr={[1, 1]}>
          <CoverScene />
        </ThreeCanvas>
      </AbsoluteFill>

      {/* Emerald-Indigo Gradient Scrim so Typography Pops Inside 4:5 Profile Grid Safe Zone (Y=285..1635) */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(4,30,22,0.92) 0%, rgba(4,30,22,0.72) 38%, rgba(26,34,116,0.22) 60%, rgba(4,30,22,0.95) 100%)",
        }}
      />

      {/* Profile-Grid Safe Zone Container (Y = 285..1635px) */}
      <div
        style={{
          position: "absolute",
          top: 295,
          left: 44,
          right: 44,
          height: 1330,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "space-between",
          paddingTop: 22,
          paddingBottom: 22,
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

        {/* Hero Malayalam Headline + Gold Highlight Pill */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16, textAlign: "center" }}>
          <div
            style={{
              fontFamily: "'KalkandamNupuram', sans-serif",
              fontWeight: 900,
              fontSize: 88,
              lineHeight: 1.12,
              color: "#FFFFFF",
              paintOrder: "stroke fill",
              WebkitTextStroke: "14px #041E16",
              textShadow: "0 8px 24px rgba(0,0,0,0.92)",
            }}
          >
            കത്തുന്ന എണ്ണയിൽ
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
              വെള്ളം ഒഴിച്ചാൽ?
            </span>
          </div>

          <div
            style={{
              marginTop: 10,
              padding: "8px 24px",
              borderRadius: 999,
              backgroundColor: "rgba(27, 22, 32, 0.90)",
              border: "2px solid rgba(255,213,79,0.45)",
              fontFamily: "'Montserrat', 'Arial Black', sans-serif",
              fontWeight: 800,
              fontSize: 25,
              color: "#FFD54F",
              letterSpacing: "0.06em",
            }}
          >
            OIL 0.92 vs WATER 1.0 · 1,700× STEAM
          </div>
        </div>

        {/* Dual Bean-Head Showdown (Inside Safe Zone Bottom) */}
        <div
          style={{
            position: "relative",
            width: "100%",
            height: 540,
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            paddingLeft: 8,
            paddingRight: 8,
          }}
        >
          {/* Left: Soot-Charred Shaji */}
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
                fontSize: 25,
                marginBottom: -46,
                zIndex: 2,
              }}
            >
              WATER BUCKET · 20FT 🔥
            </div>
            {shajiUrl ? (
              <img src={shajiUrl} style={{ height: 550, objectFit: "contain", filter: "drop-shadow(0 12px 24px rgba(0,0,0,0.8))" }} />
            ) : null}
          </div>

          {/* Center VS Badge */}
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

          {/* Right: Calm Pazhampori Unni */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 420 }}>
            <div
              style={{
                padding: "6px 18px",
                borderRadius: 12,
                backgroundColor: "#149B8E",
                border: "3px solid #1B1620",
                color: "#FFFFFF",
                fontFamily: "'KalkandamNupuram', 'Montserrat', sans-serif",
                fontWeight: 900,
                fontSize: 25,
                marginBottom: -46,
                zIndex: 2,
              }}
            >
              ദോശക്കല്ല് · സമാധാനം
            </div>
            {unniUrl ? (
              <img src={unniUrl} style={{ height: 550, objectFit: "contain", filter: "drop-shadow(0 12px 24px rgba(0,0,0,0.8))" }} />
            ) : null}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
