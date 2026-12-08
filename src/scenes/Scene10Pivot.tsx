import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { PaperDisc, PaperRect } from "../PaperCutoutMesh";
import { PaperCharacter } from "../components/PaperCharacter";
import {
  Caption,
  PALETTE,
  PaperSceneBase,
  useSteppedFrame,
} from "../components/PaperSceneBase";
import { GrowthArrow } from "../components/PaperProps";

/**
 * Scene 10 (45-50s) — Pivot & Breakthrough.
 * The founder throws a giant paper switch; the lights warm up and the
 * arrow rockets upward. Camera whips up with the arrow.
 */

/** Oversized cardstock lever that flips from down to up at frame 44. */
const BigSwitch: React.FC<{ readonly flipAt: number }> = ({ flipAt }) => {
  const frame = useCurrentFrame();
  const stepped = useSteppedFrame();
  const { fps } = useVideoConfig();

  const flip = spring({
    frame: frame - flipAt,
    fps,
    config: { damping: 24, stiffness: 120, mass: 1 },
    durationInFrames: 18,
  });

  const lever = interpolate(flip, [0, 1], [-0.95, 0.85]);
  const hum = Math.sin(stepped * 0.3) * 0.015 * flip;
  const lit = flip > 0.5;

  return (
    <group position={[-2.0, -1.0, 0.8]}>
      {/* housing */}
      <PaperRect
        width={1.1}
        height={1.5}
        color="#5c6472"
        seed="switch-box"
        thickness={0.12}
        border={0.055}
        radius={0.06}
      />
      {/* status lamp */}
      <group position={[0, 0.5, 0.1]}>
        <PaperDisc
          radius={0.16}
          color={lit ? PALETTE.green : "#7a4440"}
          seed="switch-lamp"
          thickness={0.05}
          border={0.03}
        />
        {lit ? (
          <mesh position={[0, 0, 0.07]}>
            <circleGeometry args={[0.3, 24]} />
            <meshBasicMaterial
              color="#8df0ad"
              toneMapped={false}
              transparent
              opacity={0.28 + Math.sin(stepped * 0.25) * 0.18}
            />
          </mesh>
        ) : null}
      </group>
      {/* lever, hinged at its base */}
      <group position={[0, -0.3, 0.14]} rotation={[0, 0, lever + hum]}>
        <group position={[0, 0.42, 0]}>
          <PaperRect
            width={0.18}
            height={0.85}
            color="#c2412f"
            seed="switch-lever"
            thickness={0.08}
            border={0.045}
            radius={0.07}
          />
        </group>
        <group position={[0, 0.92, 0.04]}>
          <PaperDisc
            radius={0.17}
            color="#e0e4ea"
            seed="switch-knob"
            thickness={0.07}
            border={0.04}
          />
        </group>
      </group>
    </group>
  );
};

export const Scene10Pivot: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Arm swings down to throw the switch at frame 44.
  const pull = spring({
    frame: frame - 36,
    fps,
    config: { damping: 24, stiffness: 120, mass: 1 },
    durationInFrames: 16,
  });
  const arm = interpolate(pull, [0, 1], [2.3, 1.35]);

  return (
    <PaperSceneBase
      mood={frame > 46 ? "warm" : "cool"}
      backdropColor={frame > 46 ? "#f2e6cc" : "#c9ccd4"}
      camera={{
        from: [-0.9, -0.6, 6.4],
        to: [0.9, 1.1, 7.2],
        lookFrom: [-0.6, -1.0, 0],
        lookTo: [0.8, 0.8, 0],
      }}
      overlay={<Caption text="SO HE PIVOTED." from={50} accent={PALETTE.green} />}
    >
      <BigSwitch flipAt={44} />

      <PaperCharacter
        seed="founder-s10"
        role="founder"
        expression="presenting"
        position={[-3.2, -1.7, 0.9]}
        scale={0.95}
        facing={1}
        rightArmAngle={arm}
      />

      {/* Shallower and shorter so the head stays inside frame as the
          camera cranes up and right. */}
      <GrowthArrow
        from={48}
        duration={40}
        position={[0.1, -2.0, 0.7]}
        angle={0.72}
        length={3.8}
        seed="s10-arrow"
      />
    </PaperSceneBase>
  );
};
