import React from "react";
import { Composition } from "remotion";
import { TajpouriaProto } from "./Composition";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="TajpouriaProto"
      component={TajpouriaProto}
      durationInFrames={1800}
      fps={30}
      width={1280}
      height={720}
    />
  );
};
