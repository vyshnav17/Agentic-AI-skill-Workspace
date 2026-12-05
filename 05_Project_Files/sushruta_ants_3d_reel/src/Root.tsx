import React from "react";
import { Composition, Still } from "remotion";
import { SushrutaShort, SUSHRUTA_TOTAL_FRAMES } from "./sushruta/Sushruta";
import { CoverPoster } from "./sushruta/CoverPoster";
import { FPS } from "./sushruta/story";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="SushrutaAntsShort"
        component={SushrutaShort}
        durationInFrames={SUSHRUTA_TOTAL_FRAMES}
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
