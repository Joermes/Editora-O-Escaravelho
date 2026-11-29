import React from "react";
import { Composition } from "remotion";
import { Vinheta } from "./Vinheta";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* Reels / Stories (9:16) */}
      <Composition
        id="Vinheta"
        component={Vinheta}
        durationInFrames={120}
        fps={30}
        width={1080}
        height={1920}
      />
      {/* Feed (4:5) */}
      <Composition
        id="VinhetaFeed"
        component={Vinheta}
        durationInFrames={120}
        fps={30}
        width={1080}
        height={1350}
      />
    </>
  );
};
