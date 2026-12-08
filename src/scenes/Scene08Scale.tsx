import React from "react";
import {
  Caption,
  PALETTE,
  PaperSceneBase,
} from "../components/PaperSceneBase";
import {
  GrowthArrow,
  PaperBarChart,
} from "../components/PaperProps";
import { StreetBackdrop } from "../components/environments/StreetBackdrop";
import { PaperCharacter } from "../components/PaperCharacter";

/**
 * Scene 8 (35-40s) — Rapid Scale.
 * Skyscrapers and a staircase of bars expand across the full 16:9 frame
 * while a crowd of silhouette cutouts fills the foreground.
 * Camera pulls back wide to reveal the scale.
 */
export const Scene08Scale: React.FC = () => {
  return (
    <PaperSceneBase
      mood="warm"
      backdropColor="#f1e3c8"
      floorY={-2.6}
      camera={{
        // Starts already fairly wide so the chart never crops, then keeps
        // pulling back to reveal the full skyline and crowd.
        from: [-0.4, 0.1, 8.2],
        to: [0.3, 0.8, 11.2],
        lookFrom: [0, -0.5, 0],
        lookTo: [0, 0.1, 0],
      }}
      overlay={<Caption text="THEN IT SCALED." from={20} accent={PALETTE.gold} />}
    >
      <StreetBackdrop baseY={-2.6} />

      <PaperBarChart
        seed="s8-chart"
        position={[0, -2.05, 0.3]}
        bars={[
          { h: 0.85, delay: 6 },
          { h: 1.4, delay: 14 },
          { h: 2.0, delay: 22 },
          { h: 2.7, delay: 30 },
          { h: 3.45, delay: 38 },
        ]}
        barWidth={0.62}
        gap={0.3}
      />

      <GrowthArrow
        from={44}
        duration={44}
        position={[-2.6, -1.9, 0.9]}
        angle={0.58}
        length={5.0}
        seed="s8-arrow"
      />

      {/* Crowd silhouettes in the foreground, entering in a ripple. */}
      {[-3.6, -2.7, 2.7, 3.6].map((x, i) => (
        <PaperCharacter
          key={x}
          seed={`crowd-s8-${i}`}
          role="crowd"
          expression="neutral"
          position={[x, -2.05, 1.5]}
          scale={0.62}
          facing={x < 0 ? 1 : -1}
          enterAt={28 + i * 6}
          gesture={0.2}
        />
      ))}
    </PaperSceneBase>
  );
};
