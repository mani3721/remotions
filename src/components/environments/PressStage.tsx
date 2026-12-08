import React from "react";
import { random } from "remotion";
import { PaperDisc, PaperRect } from "../../PaperCutoutMesh";
import { PaperCharacter } from "../PaperCharacter";
import { PALETTE, usePaperGrain, useSteppedFrame } from "../PaperSceneBase";

/**
 * Scene Archetype C — Press / Public Reaction.
 *
 * A staged press area: a backdrop banner wall, taped floor markings, a
 * semicircle of reporter cutouts holding colour-coded microphones and
 * notepads, a cameraman with a 3D paper video camera, and a lectern for the
 * central subject.
 */

const MIC_COLORS = ["#c2412f", "#4f7fb5", "#e3b74e", "#6b9c6b", "#b86fa0"];

/* ------------------------------------------------------- backdrop wall */
const BannerWall: React.FC<{ readonly label: string }> = ({ label }) => {
  const grain = usePaperGrain("#2f3a52", "press-banner", 0.12);

  return (
    <group position={[0, 1.2, -3.0]}>
      <PaperRect
        width={12.5}
        height={5.4}
        color="#2f3a52"
        texture={grain}
        seed="press-wall"
        thickness={0.2}
        border={0.08}
      />
      {/* repeated logo lockups across the banner */}
      {Array.from({ length: 12 }).map((_, i) => {
        const col = i % 4;
        const row = Math.floor(i / 4);
        return (
          <group
            key={i}
            position={[-4.2 + col * 2.8, 1.5 - row * 1.5, 0.12]}
          >
            <PaperDisc radius={0.2} color={PALETTE.gold} seed={`logo-${i}`} thickness={0.05} border={0.025} />
            <mesh position={[0.9, 0, 0.02]}>
              <planeGeometry args={[1.0, 0.11]} />
              <meshBasicMaterial color="#e6e1d4" toneMapped={false} />
            </mesh>
            <mesh position={[0.8, -0.2, 0.02]}>
              <planeGeometry args={[0.8, 0.07]} />
              <meshBasicMaterial color="#9aa3b4" toneMapped={false} />
            </mesh>
          </group>
        );
      })}
      <mesh position={[0, -2.4, 0.14]}>
        <planeGeometry args={[11, 0.1]} />
        <meshBasicMaterial color={PALETTE.gold} toneMapped={false} />
      </mesh>
      {label ? (
        <mesh position={[0, 2.0, 0.14]}>
          <planeGeometry args={[6.2, 0.16]} />
          <meshBasicMaterial color="#e6e1d4" toneMapped={false} />
        </mesh>
      ) : null}
    </group>
  );
};

/* --------------------------------------------------------- the lectern */
const Lectern: React.FC<{ readonly position: [number, number, number] }> = ({
  position,
}) => {
  const grain = usePaperGrain("#8a6a46", "lectern", 0.15);

  return (
    <group position={position}>
      <group rotation={[-0.18, 0, 0]}>
        <PaperRect width={1.5} height={0.26} color="#8a6a46" texture={grain} seed="lectern-top" thickness={0.2} border={0.05} />
      </group>
      <group position={[0, -0.75, -0.05]}>
        <PaperRect width={1.0} height={1.4} color="#7d6044" seed="lectern-body" thickness={0.22} border={0.05} />
        <mesh position={[0, 0.1, 0.14]}>
          <circleGeometry args={[0.24, 24]} />
          <meshBasicMaterial color={PALETTE.gold} toneMapped={false} />
        </mesh>
      </group>
      {/* two gooseneck mics */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.28, 0.2, 0.2]} rotation={[0, 0, -s * 0.3]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.02, 0.02, 0.5, 8]} />
            <meshStandardMaterial color="#3a414f" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.3, 0]} castShadow>
            <capsuleGeometry args={[0.055, 0.1, 3, 10]} />
            <meshStandardMaterial color="#20242c" roughness={0.6} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/* ---------------------------------------------------------- floor tape */
const FloorMarkings: React.FC<{ readonly y: number }> = ({ y }) => (
  <group position={[0, y + 0.01, 0.4]} rotation={[-Math.PI / 2, 0, 0]}>
    {/* a taped arc the press line stands behind */}
    {Array.from({ length: 16 }).map((_, i) => {
      const a = Math.PI * (0.08 + (i / 15) * 0.84);
      const r = 4.2;
      return (
        <mesh
          key={i}
          position={[Math.cos(a) * r, Math.sin(a) * r * 0.42 - 1.4, 0]}
          rotation={[0, 0, -a]}
        >
          <planeGeometry args={[0.42, 0.09]} />
          <meshBasicMaterial color="#e3b74e" toneMapped={false} />
        </mesh>
      );
    })}
    {/* the subject's taped X */}
    {[0.8, -0.8].map((r) => (
      <mesh key={r} position={[0, -0.1, 0]} rotation={[0, 0, r]}>
        <planeGeometry args={[0.7, 0.08]} />
        <meshBasicMaterial color="#c2412f" toneMapped={false} />
      </mesh>
    ))}
  </group>
);

/* -------------------------------------------------------------- export */
export const PressStage: React.FC<{
  readonly baseY?: number;
  readonly label?: string;
  readonly reporters?: number;
  readonly from?: number;
  /** The character standing at the lectern. */
  readonly children?: React.ReactNode;
}> = ({ baseY = -2.4, label = "PRESS", reporters = 5, from = 0, children }) => {
  const stepped = useSteppedFrame();

  return (
    <group>
      <BannerWall label={label} />
      <FloorMarkings y={baseY} />
      <Lectern position={[0, baseY + 1.55, -0.2]} />

      {/* reporter crowd, backs to camera on the left and right of frame */}
      {Array.from({ length: reporters }).map((_, i) => {
        const side = i % 2 === 0 ? -1 : 1;
        const rank = Math.floor(i / 2);
        const x = side * (2.3 + rank * 1.5) + (random(`rep-x-${i}`) - 0.5) * 0.3;
        const z = 1.4 - rank * 0.5;
        const scale = 0.84 - rank * 0.05;
        // Note-taking nod, stepped so it reads as stop-motion.
        const nod = 1.15 + Math.sin(stepped * 0.08 + i) * 0.1;

        return (
          <PaperCharacter
            key={i}
            seed={`reporter-${i}`}
            role={i === 2 ? "analyst" : "reporter"}
            expression="listening"
            position={[x, baseY, z]}
            scale={scale}
            facing={side === -1 ? 1 : -1}
            enterAt={from + 4 + i * 3}
            leftProp="notepad"
            rightProp="microphone"
            rightArmAngle={nod}
            accentColor={MIC_COLORS[i % MIC_COLORS.length]}
            hairStyle={i % 2 === 0 ? "bangs" : "afro"}
          />
        );
      })}

      {/* cameraman on the near right, shouldering a paper video camera */}
      <PaperCharacter
        seed="cameraman"
        role="cameraman"
        expression="neutral"
        position={[4.1, baseY, 2.1]}
        scale={0.95}
        facing={-1}
        enterAt={from + 6}
        rightProp="camera"
        rightArmAngle={2.1}
        leftArmAngle={1.7}
      />

      {children}
    </group>
  );
};
