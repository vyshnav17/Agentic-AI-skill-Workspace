import React from "react";
import { Composition, Still } from "remotion";
import { ThattukadaShort, THATTUKADA_TOTAL_FRAMES } from "./thattukada/Thattukada";
import { CoverPoster } from "./thattukada/CoverPoster";
import { FPS } from "./thattukada/story";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="ThattukadaShort"
        component={ThattukadaShort}
        durationInFrames={THATTUKADA_TOTAL_FRAMES}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Still
        id="CoverPoster"
        component={CoverPoster}
        width={1080}
        height={1920}
      />
    </>
  );
};
