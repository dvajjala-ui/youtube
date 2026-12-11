import React from "react";
import { Composition } from "remotion";
import { TajpouriaProto } from "./Composition";
import manifest from "./data/audio_manifest.json";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="TajpouriaProto"
      component={TajpouriaProto}
      durationInFrames={manifest.totalFrames}
      fps={manifest.fps}
      width={1280}
      height={720}
    />
  );
};
