import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { PaperRect } from "../PaperCutoutMesh";
import { PaperCharacter } from "../components/PaperCharacter";
import { PressStage } from "../components/environments/PressStage";
import {
  Caption,
  PALETTE,
  PaperSceneBase,
  useSteppedFrame,
} from "../components/PaperSceneBase";

/**
 * Scene 6 (25-30s) — Investor Pitch.
 * The founder presents a paper pitch deck to a suited investor cutout.
 * Camera eases from the investor's shoulder round to the deck.
 */

/** The easel-mounted pitch deck, whose slide flips mid-scene. */
const PitchDeck: React.FC = () => {
  const frame = useCurrentFrame();
  const stepped = useSteppedFrame();
  const { fps } = useVideoConfig();

  const raise = spring({
    frame: frame - 4,
    fps,
    config: { damping: 24, stiffness: 120, mass: 1 },
    durationInFrames: 26,
  });

  // The slide flips over at frame 70.
  const flip = spring({
    frame: frame - 70,
    fps,
    config: { damping: 24, stiffness: 120, mass: 1 },
    durationInFrames: 20,
  });

  const sway = Math.sin(stepped * 0.06) * 0.015;
  const y = interpolate(raise, [0, 1], [-2.4, 0.15]);

  return (
    <group position={[0.15, y, -0.2]} rotation={[0, 0, sway]}>
      <PaperRect
        width={2.5}
        height={1.65}
        color="#f3ecdd"
        seed="deck-board"
        thickness={0.08}
        border={0.06}
      />
      {/* Slide content: swaps from a bar sketch to a rising line. The swap
          is masked by a horizontal squash so it reads as a page turn while
          always keeping the artwork facing the camera. */}
      <group
        position={[0, 0, 0.14]}
        scale={[Math.max(0.02, Math.abs(Math.cos(flip * Math.PI))), 1, 1]}
      >
        {flip < 0.5 ? (
          <group>
            {[0.4, 0.7, 1.0].map((h, i) => (
              <mesh key={i} position={[-0.6 + i * 0.6, -0.4 + h / 2, 0]}>
                <planeGeometry args={[0.3, h]} />
                <meshBasicMaterial color={PALETTE.sage} toneMapped={false} />
              </mesh>
            ))}
          </group>
        ) : (
          <group>
            <mesh position={[0, -0.1, 0]} rotation={[0, 0, 0.45]}>
              <planeGeometry args={[2.0, 0.09]} />
              <meshBasicMaterial color={PALETTE.green} toneMapped={false} />
            </mesh>
            <mesh position={[0.82, 0.28, 0.01]} rotation={[0, 0, 0.45]}>
              <circleGeometry args={[0.16, 3]} />
              <meshBasicMaterial color={PALETTE.green} toneMapped={false} />
            </mesh>
          </group>
        )}
      </group>

      {/* easel legs */}
      {[-1, 1].map((s) => (
        <group
          key={s}
          position={[s * 0.85, -1.3, -0.1]}
          rotation={[0, 0, s * 0.14]}
        >
          <PaperRect
            width={0.1}
            height={1.4}
            color="#8a6f4f"
            seed={`easel-${s}`}
            thickness={0.05}
            border={0.03}
          />
        </group>
      ))}
    </group>
  );
};

export const Scene06Pitch: React.FC = () => {
  const stepped = useSteppedFrame();
  // The investor rubs his chin, considering.
  const chin = 1.9 + Math.sin(stepped * 0.07) * 0.12;

  return (
    <PaperSceneBase
      mood="neutral"
      backdropColor="#e4ddcc"
      camera={{
        from: [1.5, -0.1, 7.4],
        to: [-0.5, 0.3, 7.8],
        lookFrom: [0.5, -0.3, 0],
        lookTo: [0.1, 0.0, 0],
      }}
      overlay={<Caption text="THE PITCH." from={24} accent={PALETTE.navy} />}
    >
      <PressStage baseY={-1.6} label="INVESTOR DAY" reporters={4} />
      <PitchDeck />

      <PaperCharacter
        seed="founder-s6"
        role="founder"
        expression="presenting"
        position={[-1.95, -1.6, 0.7]}
        scale={0.95}
        facing={1}
        talking
        gesture={0.45}
      />

      <PaperCharacter
        seed="investor-s6"
        role="investor"
        expression="neutral"
        position={[2.15, -1.6, 0.7]}
        scale={0.98}
        facing={-1}
        rightArmAngle={chin}
        enterAt={10}
      />
    </PaperSceneBase>
  );
};
