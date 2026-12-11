import React from "react";
import { Composition } from "remotion";
import { CacheStampede, stampedeClock, stampedeTotalFrames } from "./CacheStampede";

export const Root: React.FC = () => (
  <Composition
    id="E03CacheStampede"
    component={CacheStampede}
    width={1920}
    height={1080}
    fps={stampedeClock.fps}
    durationInFrames={stampedeTotalFrames}
  />
);
