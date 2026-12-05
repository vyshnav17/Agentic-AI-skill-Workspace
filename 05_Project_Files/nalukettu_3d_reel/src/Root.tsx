import React from "react";
import { Composition, Still } from "remotion";
import { NalukettuShort, NALUKETTU_TOTAL_FRAMES } from "./nalukettu/Nalukettu";
import { CoverPoster } from "./nalukettu/CoverPoster";
import { FPS } from "./nalukettu/story";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="NalukettuShort"
        component={NalukettuShort}
        durationInFrames={NALUKETTU_TOTAL_FRAMES}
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
