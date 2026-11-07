import React from "react";
import { Composition } from "remotion";
import { AKFulfilmentCommercial, FPS, WIDTH, HEIGHT, DURATION } from "./AKFulfilmentCommercial";

export const RemotionRoot: React.FC = () => (
  <Composition
    id="AKFulfilment"
    component={AKFulfilmentCommercial}
    durationInFrames={DURATION}
    fps={FPS}
    width={WIDTH}
    height={HEIGHT}
  />
);
