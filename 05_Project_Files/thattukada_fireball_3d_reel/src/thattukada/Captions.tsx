import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import voTimeline from "../../audio/vo_timeline.json";

type Cue = { a: number; b: number; text: string; speaker: string; beat: number };
const CUES: Cue[] = voTimeline.captions;

function renderMixedTokens(text: string): React.ReactNode {
  const parts = text.split(/([A-Za-z0-9.,°%-]+)/g);
  return parts.map((part, idx) => {
    if (!part) return null;
    if (/^[A-Za-z0-9.,°%-]+$/.test(part) && /[A-Za-z0-9]/.test(part)) {
      return (
        <span
          key={idx}
          style={{
            fontFamily: "'Montserrat', 'Arial Black', 'Segoe UI', sans-serif",
            fontWeight: 900,
            letterSpacing: "0.02em",
            paddingLeft: "0.06em",
            paddingRight: "0.06em",
            color: "#FFD54F",
          }}
        >
          {part}
        </span>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const cue = CUES.find((c) => f >= c.a && f < c.b);
  if (!cue) return null;

  const age = f - cue.a;
  const popScale = age === 0 ? 0.92 : age <= 2 ? 1.05 : 1.0;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <style>{`
        @font-face {
          font-family: 'KalkandamNupuram';
          src: url('${staticFile("fonts/Nupuram-Black.ttf")}') format('truetype');
          font-weight: 900;
          font-style: normal;
        }
        @font-face {
          font-family: 'KalkandamBaloo';
          src: url('${staticFile("fonts/BalooChettan2[wght].ttf")}') format('truetype');
          font-weight: 800;
          font-style: normal;
        }
      `}</style>
      <div
        style={{
          position: "absolute",
          left: 58,
          right: 58,
          top: "67%",
          transform: `translateY(-50%) scale(${popScale})`,
          textAlign: "center",
          fontFamily: "'KalkandamNupuram', 'KalkandamBaloo', 'Montserrat', 'Arial Black', sans-serif",
          fontWeight: 900,
          fontSize: 58,
          lineHeight: 1.24,
          color: cue.speaker === "shaji" ? "#FFE484" : cue.speaker === "unni" ? "#A8FFD4" : "#FFFFFF",
          paintOrder: "stroke fill",
          WebkitTextStroke: "11px #000000",
          textShadow:
            "0 5px 12px rgba(0,0,0,0.95), 0 0 6px rgba(0,0,0,0.98), -3px -3px 0 #000, 3px -3px 0 #000, -3px 3px 0 #000, 3px 3px 0 #000",
        }}
      >
        {renderMixedTokens(cue.text)}
      </div>
    </AbsoluteFill>
  );
};
