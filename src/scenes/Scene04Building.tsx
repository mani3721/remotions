import React from "react";
import { random, useCurrentFrame } from "remotion";
import { PaperDisc, PaperRect } from "../PaperCutoutMesh";
import { PaperCharacter } from "../components/PaperCharacter";
import {
  Caption,
  PALETTE,
  PaperSceneBase,
  useSteppedFrame,
} from "../components/PaperSceneBase";
import { PaperDesk, PaperLaptop } from "../components/PaperProps";

/**
 * Scene 4 (15-20s) — Building.
 * The founder hustles at the laptop while blueprint gears turn behind him.
 * Camera pans right along the desk.
 */

/** Counter-rotating cardstock gears pinned to the blueprint wall. */
const BlueprintGears: React.FC = () => {
  const stepped = useSteppedFrame();

  const gears = [
    { x: 2.0, y: 0.9, r: 0.62, dir: 1, teeth: 10, seed: "g0" },
    { x: 2.95, y: 0.25, r: 0.44, dir: -1, teeth: 8, seed: "g1" },
    { x: 1.45, y: 0.0, r: 0.34, dir: -1, teeth: 7, seed: "g2" },
  ];

  return (
    <group position={[0, 0, -0.9]}>
      {gears.map((g) => {
        const rot = stepped * 0.022 * g.dir;
        return (
          <group key={g.seed} position={[g.x, g.y, 0]} rotation={[0, 0, rot]}>
            {Array.from({ length: g.teeth }).map((_, i) => {
              const a = (i / g.teeth) * Math.PI * 2;
              return (
                <group
                  key={i}
                  position={[Math.cos(a) * g.r, Math.sin(a) * g.r, 0]}
                  rotation={[0, 0, a]}
                >
                  <PaperRect
                    width={g.r * 0.34}
                    height={g.r * 0.3}
                    color="#7f93ad"
                    seed={`${g.seed}-t-${i}`}
                    thickness={0.04}
                    border={0.025}
                  />
                </group>
              );
            })}
            <PaperDisc
              radius={g.r * 0.82}
              color="#8ea3bd"
              seed={g.seed}
              thickness={0.05}
              border={0.035}
            />
            <mesh position={[0, 0, 0.05]}>
              <circleGeometry args={[g.r * 0.26, 20]} />
              <meshBasicMaterial color="#e9e2d2" toneMapped={false} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

/** Sticky notes that flutter on the wall. */
const StickyNotes: React.FC = () => {
  const stepped = useSteppedFrame();
  return (
    <group position={[-3.5, 1.0, -0.8]}>
      {Array.from({ length: 5 }).map((_, i) => {
        const x = (i % 2) * 0.62;
        const y = -Math.floor(i / 2) * 0.62;
        const flap = Math.sin(stepped * 0.1 + i * 1.3) * 0.08;
        return (
          <group key={i} position={[x, y, 0]} rotation={[0, flap, flap * 0.3]}>
            <PaperRect
              width={0.46}
              height={0.46}
              color={
                i % 3 === 0 ? "#f2d774" : i % 3 === 1 ? "#a8d8b0" : "#f0a9a0"
              }
              seed={`note-${i}`}
              thickness={0.03}
              border={0.022}
            />
            {Array.from({ length: 3 }).map((_, l) => (
              <mesh key={l} position={[0, 0.1 - l * 0.11, 0.035]}>
                <planeGeometry args={[0.28 + random(`nl-${i}-${l}`) * 0.08, 0.02]} />
                <meshBasicMaterial color="#6e6655" toneMapped={false} />
              </mesh>
            ))}
          </group>
        );
      })}
    </group>
  );
};

export const Scene04Building: React.FC = () => {
  const frame = useCurrentFrame();
  const stepped = useSteppedFrame();

  // Typing: hands alternate on a fast stepped cycle.
  const typeA = 1.25 + Math.sin(stepped * 0.62) * 0.14;
  const typeB = 1.25 + Math.sin(stepped * 0.62 + Math.PI) * 0.14;
  // Head bobs toward the screen as he works.
  const lean = Math.sin(frame * 0.05) * 0.04;

  return (
    <PaperSceneBase
      mood="neutral"
      backdropColor="#dfe4e8"
      camera={{
        from: [-1.9, 0.1, 6.8],
        to: [1.4, 0.25, 6.2],
        lookFrom: [-1.2, -0.3, 0],
        lookTo: [1.6, 0.1, 0],
      }}
      overlay={<Caption text="SO HE BUILT IT." from={18} accent={PALETTE.sage} />}
    >
      <StickyNotes />
      <BlueprintGears />
      <PaperDesk position={[-1.3, -1.5, 0.2]} width={3.2} color="#a8835c" />
      <PaperLaptop position={[-1.1, -1.1, 0.55]} screenColor="#2d4a3e" />

      <PaperCharacter
        seed="founder-s4"
        role="founder"
        expression="neutral"
        position={[-2.35, -1.5, 0.4]}
        scale={0.92}
        leftArmAngle={typeA + lean}
        rightArmAngle={typeB + lean}
      />
    </PaperSceneBase>
  );
};
