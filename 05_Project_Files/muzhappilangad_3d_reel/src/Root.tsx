import React from "react";
import { Composition } from "remotion";
import { BeachShort, BEACH_TOTAL_FRAMES } from "./beach/Beach";
import { FPS } from "./beach/story";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="MuzhappilangadShort"
      component={BeachShort}
      durationInFrames={BEACH_TOTAL_FRAMES}
      fps={FPS}
      width={1080}
      height={1920}
    />
  );
};
