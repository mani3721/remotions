import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { PaperRect } from "../PaperCutoutMesh";
import { PaperCharacter } from "../components/PaperCharacter";
import {
  Caption,
  PALETTE,
  PaperSceneBase,
  useSteppedFrame,
} from "../components/PaperSceneBase";
import { OfficeInterior } from "../components/environments/OfficeInterior";

/**
 * Scene 1 (0-5s) — Hook.
 * A stressed founder slumped at a paper desk staring at an empty $0 ledger.
 * Camera eases in from wide to a closer three-quarter framing.
 */

/** The ledger sheet on the desk, with the $0 balance scratched in. */
const ZeroLedger: React.FC = () => {
  const frame = useCurrentFrame();
  const stepped = useSteppedFrame();
  const { fps } = useVideoConfig();

  const land = spring({
    frame: frame - 10,
    fps,
    config: { damping: 24, stiffness: 120, mass: 1 },
    durationInFrames: 24,
  });

  const flutter = Math.sin(stepped * 0.09) * 0.03;
  // The $0 pulses red as the camera closes in.
  const pulse = 0.55 + Math.sin(stepped * 0.16) * 0.45;

  return (
    <group
      position={[1.1, -1.3, 0.55]}
      rotation={[-0.5, 0, -0.14 + flutter]}
      scale={interpolate(land, [0, 1], [0.6, 1])}
    >
      <PaperRect
        width={1.3}
        height={0.95}
        color="#f2ece0"
        seed="ledger-sheet"
        thickness={0.035}
        border={0.03}
        edge="torn"
      />
      {/* ruled lines */}
      {Array.from({ length: 5 }).map((_, i) => (
        <mesh key={i} position={[0, 0.3 - i * 0.14, 0.045]}>
          <planeGeometry args={[1.0, 0.016]} />
          <meshBasicMaterial color="#b9b2a2" toneMapped={false} />
        </mesh>
      ))}
      {/* big red zero balance */}
      <mesh position={[0.3, -0.26, 0.05]}>
        <planeGeometry args={[0.42, 0.17]} />
        <meshBasicMaterial
          color={PALETTE.red}
          toneMapped={false}
          transparent
          opacity={pulse}
        />
      </mesh>
    </group>
  );
};

export const Scene01Hook: React.FC = () => {
  const stepped = useSteppedFrame();

  // The founder taps the desk: tiny stepped arm dip, never fully still.
  const tap = Math.sin(stepped * 0.3) * 0.06;

  return (
    <PaperSceneBase
      mood="cool"
      backdropColor="#e9e2d2"
      camera={{
        from: [-1.6, -0.95, 7.0],
        to: [-0.35, -1.15, 5.6],
        lookFrom: [-0.45, -0.95, 0],
        lookTo: [-0.05, -1.1, 0],
      }}
      overlay={<Caption text="DAY ONE. $0." from={16} accent={PALETTE.red} />}
    >
      <OfficeInterior>
        <ZeroLedger />

        <PaperCharacter
          seed="founder-s1"
          role="founder"
          expression="stressed"
          position={[-1.5, -1.5, 0.3]}
          scale={0.95}
          facing={1}
          leftArmAngle={0.95 + tap}
          rightArmAngle={1.1 - tap}
        />
      </OfficeInterior>
    </PaperSceneBase>
  );
};
