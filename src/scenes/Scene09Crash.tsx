import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { PaperArrow } from "../PaperCutoutMesh";
import { PaperCharacter } from "../components/PaperCharacter";
import {
  Caption,
  PALETTE,
  PaperSceneBase,
  useSteppedFrame,
} from "../components/PaperSceneBase";
import { PaperSkyline, StormCloud } from "../components/PaperProps";

/**
 * Scene 9 (40-45s) — Market Crash.
 * A storm cloud rolls in, the chart arrow swings down into the red and
 * the founder is knocked back. Camera shakes on the dip.
 */

/** Arrow that rotates from rising to plunging downward. */
const CrashArrow: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const dip = spring({
    frame: frame - 34,
    fps,
    config: { damping: 24, stiffness: 120, mass: 1 },
    durationInFrames: 34,
  });

  const angle = interpolate(dip, [0, 1], [0.35, -0.85]);
  const y = interpolate(dip, [0, 1], [0.1, -1.1]);
  const shudder = 0;

  return (
    <group position={[-1.3, y, 0.7]} rotation={[0, 0, angle + shudder]}>
      <PaperArrow
        length={3.9}
        width={0.26}
        color={PALETTE.red}
        seed="crash-arrow"
        thickness={0.09}
        border={0.05}
      />
    </group>
  );
};

export const Scene09Crash: React.FC = () => {
  const frame = useCurrentFrame();
  const stepped = useSteppedFrame();

  // No shake: a slow, gentle drift as the arrow bottoms out.
  const shakeX = interpolate(frame, [0, 150], [0, 0.15]);
  const shakeY = 0;

  // The founder is knocked back, arms flailing up.
  const brace = 1.4 + Math.sin(stepped * 0.26) * 0.24;

  return (
    <PaperSceneBase
      mood="storm"
      backdropColor="#b9bfc9"
      camera={{
        from: [-0.4 + shakeX, 0.4 + shakeY, 7.4],
        to: [0.6 + shakeX, -0.1 + shakeY, 6.4],
        lookFrom: [0, 0.2, 0],
        lookTo: [0.2, -0.4, 0],
      }}
      overlay={
        <Caption text="THEN THE MARKET TURNED." from={28} accent={PALETTE.red} />
      }
    >
      <PaperSkyline
        from={0}
        position={[0, -1.1, -2.3]}
        scale={0.72}
        seed="s9"
        count={11}
        dark
      />
      <StormCloud position={[-0.6, 2.1, 0.5]} from={2} seed="s9-storm" />
      <CrashArrow />

      <PaperCharacter
        seed="founder-s9"
        role="founder"
        expression="stressed"
        position={[1.55, -1.35, 0.8]}
        scale={0.86}
        facing={-1}
        leftArmAngle={brace}
        rightArmAngle={brace * 0.8}
      />
    </PaperSceneBase>
  );
};
