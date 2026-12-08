import React from "react";
import { PaperCharacter } from "../components/PaperCharacter";
import {
  Caption,
  PALETTE,
  PaperConfetti,
  PaperSceneBase,
} from "../components/PaperSceneBase";
import { GrowthArrow, PaperBarChart } from "../components/PaperProps";

/**
 * Scene 5 (20-25s) — First Traction.
 * A small green bar chart sprouts up and the founder throws his arms in
 * the air. Camera tilts up with the growing bars.
 */
export const Scene05Traction: React.FC = () => {
  return (
    <PaperSceneBase
      mood="warm"
      backdropColor="#eef0e2"
      camera={{
        from: [0.4, -0.5, 7.0],
        to: [0.2, 0.35, 8.0],
        lookFrom: [0.3, -1.0, 0],
        lookTo: [0.3, -0.1, 0],
      }}
      overlay={
        <Caption text="FIRST REAL CUSTOMERS." from={30} accent={PALETTE.green} />
      }
    >
      <PaperBarChart
        seed="s5"
        position={[1.25, -1.95, 0]}
        bars={[
          { h: 0.7, delay: 8 },
          { h: 1.15, delay: 18 },
          { h: 1.7, delay: 28 },
          { h: 2.35, delay: 38 },
        ]}
        barWidth={0.52}
        gap={0.22}
      />

      <GrowthArrow
        from={44}
        duration={36}
        position={[0.0, -1.7, 0.7]}
        angle={0.56}
        length={2.9}
        seed="s5-arrow"
      />

      <PaperCharacter
        seed="founder-s5"
        role="founder"
        expression="celebrating"
        position={[-1.25, -1.7, 0.4]}
        scale={0.88}
        gesture={0.5}
        talking
      />

      <PaperConfetti from={40} count={18} seed="s5-confetti" />
    </PaperSceneBase>
  );
};
