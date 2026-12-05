import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";

type Cue = { a: number; b: number; text: string };

const CUES: Cue[] = [
  { a: 0,    b: 66,   text: "ബീച്ചിലേക്ക് വണ്ടി ഇറക്കിയാ" },
  { a: 66,   b: 128,  text: "ടയർ മണലിൽ താണു ആപ്പിലാവും..." },
  { a: 128,  b: 205,  text: "പക്ഷെ ഈ 4 KM ബീച്ചിൽ" },
  { a: 205,  b: 261,  text: "ചെക്കന്മാർ 100-ലാ പറക്കണേ!" },
  { a: 261,  b: 363,  text: "കണ്ണൂർ മുഴപ്പിലങ്ങാട് Drive-in Beach" },
  { a: 363,  b: 434,  text: "ഏഷ്യയിലെ ഏറ്റവും വലിയ Drive-in Beach!" },
  { a: 434,  b: 621,  text: "കരയിൽ നിക്കണ ചേട്ടൻ തലേൽ കൈ വെക്കും..." },
  { a: 621,  b: 759,  text: "\"വണ്ടി പുതഞ്ഞ് സീൻ ആവും, JCB വിളിക്കേണ്ടി വരും!\"" },
  { a: 759,  b: 921,  text: "ലൂസ് മണലിന് കാറിന്റെ weight താങ്ങാൻ പറ്റില്ല" },
  { a: 921,  b: 1024, text: "പക്ഷെ ഇവൻ accelerator ചവിട്ടി... താഴണില്ല!" },
  { a: 1024, b: 1150, text: "ഹൈവേയിൽ പോണ പോലെ കിടുവായിട്ട് പറക്കണു!" },
  { a: 1150, b: 1265, text: "ഉഡായിപ്പല്ല, വേറെ ലെവൽ physics ഉണ്ടേ!" },
  { a: 1265, b: 1441, text: "സാധാരണ മണലിൽ ഇടയിൽ full gap" },
  { a: 1441, b: 1650, text: "ഇവിടെ മണലും കക്കേടെ പൊടിയും tightly locked!" },
  { a: 1650, b: 1850, text: "Low Tide നനവിൽ Capillary Tension!" },
  { a: 1850, b: 2058, text: "Natural കരിങ്കൽ barrier തിരമാലയെ തടയും!" },
  { a: 2058, b: 2170, text: "ഉണങ്ങിയ മണലിൽ വണ്ടി ഇന്നും ആപ്പിലാവും..." },
  { a: 2170, b: 2334, text: "പക്ഷെ ഈ 4 KM-ൽ കടൽ തന്നെ ഒരു highway!" },
];

export const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const cue = CUES.find((c) => f >= c.a && f < c.b);
  if (!cue) return null;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <style>{`
        @font-face {
          font-family: 'NotoSansMalayalam';
          src: url('${staticFile("fonts/NotoSansMalayalam-Bold.ttf")}') format('truetype');
          font-weight: 700;
          font-style: normal;
        }
      `}</style>
      <div
        style={{
          position: "absolute",
          left: 72,
          right: 72,
          bottom: 390,
          textAlign: "center",
          fontFamily: "'NotoSansMalayalam', sans-serif",
          fontWeight: 700,
          fontSize: 48,
          lineHeight: 1.3,
          color: "#FFFFFF",
          textShadow: "0 4px 12px rgba(0,0,0,0.92), 0 0 4px rgba(0,0,0,0.95)",
        }}
      >
        {cue.text}
      </div>
    </AbsoluteFill>
  );
};
