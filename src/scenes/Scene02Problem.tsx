import React from "react";
import { PaperCharacter } from "../components/PaperCharacter";
import {
  Caption,
  PALETTE,
  PaperSceneBase,
  useSteppedFrame,
} from "../components/PaperSceneBase";
import { ExpenseBills, PaperDesk } from "../components/PaperProps";

/**
 * Scene 2 (5-10s) — The Problem.
 * Giant red-banded expense bills rain down and pile up around the founder.
 * Camera pulls back so the growing pile fills the 16:9 frame.
 */
export const Scene02Problem: React.FC = () => {
  const stepped = useSteppedFrame();

  // The founder shrinks away from the pile — arms creeping up defensively.
  const cower = 0.5 + Math.sin(stepped * 0.11) * 0.18;

  return (
    <PaperSceneBase
      mood="storm"
      backdropColor="#ded3c4"
      camera={{
        from: [0.2, -0.4, 6.0],
        to: [0.0, 0.3, 8.6],
        lookFrom: [0, -0.6, 0],
        lookTo: [0, -0.2, 0],
      }}
      overlay={
        <Caption text="THE BILLS DON'T WAIT." from={22} accent={PALETTE.red} />
      }
    >
      <PaperDesk position={[0, -1.6, -0.2]} width={3.0} />
      <ExpenseBills count={16} from={4} seed="bills-s2" />

      <PaperCharacter
        seed="founder-s2"
        role="founder"
        expression="stressed"
        position={[0, -1.45, 0.25]}
        scale={0.9}
        leftArmAngle={1.1 + cower}
        rightArmAngle={1.1 + cower}
      />
    </PaperSceneBase>
  );
};
