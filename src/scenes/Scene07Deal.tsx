import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { PaperRect } from "../PaperCutoutMesh";
import { PaperCharacter } from "../components/PaperCharacter";
import { StartupOfficeScene } from "../components/StartupOfficeScene";
import {
  Caption,
  PALETTE,
  PaperConfetti,
  PaperSceneBase,
  useSteppedFrame,
} from "../components/PaperSceneBase";

/**
 * Scene 7 (30-35s) — The Deal.
 * The contract slams down, a "FUNDED" stamp hits it, and the two
 * characters shake hands. Camera punches in on the stamp impact.
 */

/** The contract sheet with the FUNDED stamp crashing down at frame 60. */
const ContractStamp: React.FC = () => {
  const frame = useCurrentFrame();
  const stepped = useSteppedFrame();
  const { fps } = useVideoConfig();

  const land = spring({
    frame: frame - 8,
    fps,
    config: { damping: 24, stiffness: 120, mass: 1 },
    durationInFrames: 22,
  });

  const stamp = spring({
    frame: frame - 60,
    fps,
    config: { damping: 24, stiffness: 120, mass: 1 },
    durationInFrames: 18,
  });

  const sheetY = interpolate(land, [0, 1], [2.6, -0.55]);
  const flutter = Math.sin(stepped * 0.08) * 0.02;
  // Paper recoils from the stamp impact.
  const recoil = stamp > 0 && stamp < 0.6 ? Math.sin(stamp * Math.PI) * 0.06 : 0;

  return (
    <group position={[0, sheetY - recoil, 0.1]} rotation={[-0.42, 0, flutter]}>
      <PaperRect
        width={2.3}
        height={1.6}
        color="#f5efe2"
        seed="contract"
        thickness={0.05}
        border={0.04}
      />
      {Array.from({ length: 6 }).map((_, i) => (
        <mesh key={i} position={[-0.15, 0.55 - i * 0.18, 0.04]}>
          <planeGeometry args={[1.5, 0.028]} />
          <meshBasicMaterial color="#b5ad9d" toneMapped={false} />
        </mesh>
      ))}
      {/* signature scrawl */}
      <mesh position={[-0.55, -0.55, 0.04]} rotation={[0, 0, 0.1]}>
        <planeGeometry args={[0.7, 0.05]} />
        <meshBasicMaterial color="#2b3350" toneMapped={false} />
      </mesh>

      {/* FUNDED stamp */}
      {stamp > 0.001 ? (
        <group
          position={[0.45, -0.1, 0.09]}
          rotation={[0, 0, -0.3]}
          scale={interpolate(stamp, [0, 1], [2.6, 1])}
        >
          {/* Rectangular stamp outline with inked bars standing in for
              the word, so it reads as a rubber stamp rather than a blob. */}
          {[
            [0, 0.21, 1.1, 0.04],
            [0, -0.21, 1.1, 0.04],
            [-0.53, 0, 0.04, 0.46],
            [0.53, 0, 0.04, 0.46],
          ].map(([bx, by, bw, bh], i) => (
            <mesh key={i} position={[bx, by, 0]}>
              <planeGeometry args={[bw, bh]} />
              <meshBasicMaterial
                color={PALETTE.green}
                toneMapped={false}
                transparent
                opacity={0.95 * Math.min(1, stamp * 2)}
              />
            </mesh>
          ))}
          {[-0.34, -0.11, 0.12, 0.35].map((bx, i) => (
            <mesh key={`t${i}`} position={[bx, 0, 0.004]}>
              <planeGeometry args={[0.14, 0.2]} />
              <meshBasicMaterial
                color={PALETTE.green}
                toneMapped={false}
                transparent
                opacity={0.95 * Math.min(1, stamp * 2)}
              />
            </mesh>
          ))}
        </group>
      ) : null}
    </group>
  );
};

export const Scene07Deal: React.FC = () => {
  const frame = useCurrentFrame();
  const stepped = useSteppedFrame();
  const { fps } = useVideoConfig();

  // Handshake: both inner arms swing to meet in the middle and pump.
  const shake = spring({
    frame: frame - 76,
    fps,
    config: { damping: 24, stiffness: 120, mass: 1 },
    durationInFrames: 20,
  });
  const pump = Math.sin(stepped * 0.5) * 0.1 * shake;
  const reach = interpolate(shake, [0, 1], [0.3, 1.45]) + pump;

  return (
    <PaperSceneBase
      mood="warm"
      backdropColor="#efe4cc"
      backdrop={false}
      floorY={-2.5}
      camera={{
        // Gentle continuous ~1.5% dolly-in across the whole scene.
        from: [0.08, 0.12, 7.7],
        to: [0.08, 0.1, 7.585],
        lookFrom: [0, -0.1, 0],
        lookTo: [0.05, -0.16, 0],
        handheld: false,
      }}
      overlay={<Caption text="FUNDED." from={62} accent={PALETTE.green} />}
    >
      <StartupOfficeScene boardFrom={4} gaugeFrom={26} moneyFrom={72} />

      <ContractStamp />

      <PaperCharacter
        seed="founder-s7"
        role="founder"
        expression="celebrating"
        position={[-1.05, -1.6, 0.9]}
        scale={0.95}
        facing={1}
        rightArmAngle={reach}
      />

      <PaperCharacter
        seed="investor-s7"
        role="investor"
        expression="neutral"
        position={[1.05, -1.6, 0.9]}
        scale={0.98}
        facing={-1}
        rightArmAngle={reach}
      />

      <PaperConfetti
        from={78}
        count={16}
        seed="s7-confetti"
        colors={[PALETTE.green, PALETTE.gold, PALETTE.cream]}
      />
    </PaperSceneBase>
  );
};
