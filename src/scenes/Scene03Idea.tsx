import React from "react";
import { PaperCharacter } from "../components/PaperCharacter";
import {
  Caption,
  PALETTE,
  PaperSceneBase,
} from "../components/PaperSceneBase";
import { PaperLightbulb } from "../components/PaperProps";

/**
 * Scene 3 (10-15s) — The Idea.
 * A glowing lightbulb cutout pops above the founder's head; he snaps from
 * slumped to wide-eyed. Camera pushes in on the bulb.
 */
export const Scene03Idea: React.FC = () => {
  return (
    <PaperSceneBase
      mood="warm"
      backdropColor="#f0e6d0"
      camera={{
        from: [0.0, 0.6, 7.6],
        to: [0.1, 1.0, 5.4],
        lookFrom: [0, 0.2, 0],
        lookTo: [0, 0.9, 0],
      }}
      overlay={
        <Caption text="THEN IT CLICKED." from={26} accent={PALETTE.gold} />
      }
    >
      <PaperCharacter
        seed="founder-s3"
        role="founder"
        expression="idea"
        position={[0, -1.6, 0.3]}
        scale={1.0}
        gesture={0.35}
      >
        {/* The bulb is parented to the character so it rides the body sway. */}
        {/* Sits just above the head, which tops out around y = 1.4. */}
        <PaperLightbulb position={[0.1, 2.35, 0.3]} from={14} />
      </PaperCharacter>
    </PaperSceneBase>
  );
};
