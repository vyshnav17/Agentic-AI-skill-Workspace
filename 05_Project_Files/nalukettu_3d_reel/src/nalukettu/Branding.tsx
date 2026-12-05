import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import voTimeline from "../../audio/vo_timeline.json";

const CTA_START = voTimeline.cta_start_frame ?? 1885;

export const Branding: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();

  const ctaProgress = f >= CTA_START
    ? spring({ frame: f - CTA_START, fps, config: { damping: 14, stiffness: 180, mass: 0.7 } })
    : 0;
  const wmOpacity = interpolate(f, [CTA_START - 6, CTA_START + 4], [0.85, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <style>{`
        @font-face {
          font-family: 'KalkandamNupuram';
          src: url('${staticFile("fonts/Nupuram-Black.ttf")}') format('truetype');
          font-weight: 900;
          font-style: normal;
        }
      `}</style>

      {/* Subtle persistent @keralainframe watermark (top-left, clear of 3D focal center and bottom safe zone) */}
      {wmOpacity > 0.01 && (
        <div
          style={{
            position: "absolute",
            top: 58,
            left: 44,
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "8px 16px 8px 10px",
            borderRadius: 999,
            backgroundColor: "rgba(4, 30, 22, 0.52)",
            border: "1.5px solid rgba(242, 165, 28, 0.55)",
            boxShadow: "0 4px 12px rgba(0,0,0,0.45)",
            opacity: wmOpacity,
          }}
        >
          <Img
            src={staticFile("images/insta_dp.png")}
            style={{ width: 34, height: 34, borderRadius: "50%", objectFit: "cover" }}
          />
          <span
            style={{
              fontFamily: "'Montserrat', 'Segoe UI', sans-serif",
              fontWeight: 800,
              fontSize: 23,
              letterSpacing: "0.02em",
              color: "#FFF6E0",
              textShadow: "0 1px 4px rgba(0,0,0,0.85)",
            }}
          >
            @keralainframe
          </span>
        </div>
      )}

      {/* End Follow Page CTA Card (pops cleanly at f >= 1885 over serene courtyard payoff, above Y=1630 safe zone) */}
      {f >= CTA_START && (
        <div
          style={{
            position: "absolute",
            left: 84,
            right: 84,
            top: "63%",
            transform: `translateY(-50%) scale(${interpolate(ctaProgress, [0, 1], [0.8, 1])})`,
            opacity: interpolate(ctaProgress, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 14,
            padding: "24px 28px",
            borderRadius: 28,
            backgroundColor: "rgba(4, 30, 22, 0.90)",
            border: "3px solid #F2A51C",
            boxShadow: "0 16px 40px rgba(0,0,0,0.72)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <Img
              src={staticFile("images/insta_dp.png")}
              style={{
                width: 68,
                height: 68,
                borderRadius: 16,
                border: "2px solid #F2A51C",
                objectFit: "cover",
              }}
            />
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span
                style={{
                  fontFamily: "'KalkandamNupuram', sans-serif",
                  fontWeight: 900,
                  fontSize: 34,
                  color: "#FFFFFF",
                  lineHeight: 1.2,
                }}
              >
                ഇതുപോലത്തെ സീൻ കഥകൾക്ക്
              </span>
              <span
                style={{
                  fontFamily: "'Montserrat', 'Arial Black', sans-serif",
                  fontWeight: 800,
                  fontSize: 24,
                  color: "#FFD54F",
                }}
              >
                @keralainframe
              </span>
            </div>
          </div>

          <div
            style={{
              marginTop: 4,
              padding: "12px 34px",
              borderRadius: 999,
              backgroundColor: "#F2A51C",
              color: "#041E16",
              fontFamily: "'Montserrat', 'Arial Black', sans-serif",
              fontWeight: 900,
              fontSize: 28,
              letterSpacing: "0.04em",
              boxShadow: "0 4px 14px rgba(242,165,28,0.45)",
            }}
          >
            FOLLOW FOR MORE →
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
