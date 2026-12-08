import React, { useMemo } from "react";
import {
  interpolate,
  random,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import * as THREE from "three";
import { PaperDisc, PaperRect } from "../PaperCutoutMesh";
import {
  createBookSpineTexture,
  createGaugeTexture,
  createScreenChartTexture,
  createStartupBoardTexture,
} from "../SignTexture";
import { usePaperGrain, useSteppedFrame } from "./PaperSceneBase";

/**
 * StartupOfficeScene — a rich, high-retention 3D paper-cutout office diorama
 * for the "FUNDED." moment.
 *
 * Three depth layers:
 *  - Back wall (z = -1.8): cream architectural wall panels, dark wood baseboard,
 *    a panoramic glass window with a layered paper city skyline + palm trees,
 *    and a hanging pendant lamp.
 *  - Midground (z = -0.9): a framed whiteboard with blue growth arrows and
 *    sticky notes, a wall-mounted funding/valuation gauge, and a startup desk
 *    with a laptop (green chart), coffee mug and labelled folders.
 *  - Foreground (z = 0.7): a layered potted monstera on the far left and
 *    floating dollar/confetti shapes in the upper third.
 *
 * All motion is frame-driven (useCurrentFrame / interpolate / spring) and all
 * randomness is Remotion's seeded `random()`. No useFrame, no rAF, no
 * Math.random.
 */

const BACK_Z = -1.8;
const MID_Z = -0.9;
const FORE_Z = 0.7;

/* ---------------------------------------------------------------- back wall */
const BackWall: React.FC = () => {
  const grain = usePaperGrain("#f5efe3", "back-wall", 0.12);

  return (
    <group position={[0, 0.4, BACK_Z]}>
      <mesh receiveShadow position={[0, 0, -0.1]}>
        <planeGeometry args={[30, 17]} />
        <meshStandardMaterial map={grain} color="#f5efe3" roughness={0.98} />
      </mesh>

      {/* Architectural wall panels. */}
      {Array.from({ length: 9 }).map((_, i) => (
        <group key={i} position={[-12 + i * 3, -2.2, 0]}>
          <PaperRect
            width={2.5}
            height={3.1}
            color="#efe4d2"
            seed={`panel-${i}`}
            thickness={0.07}
            border={0.035}
            radius={0.03}
          />
        </group>
      ))}

      {/* Chair rail + dark wood baseboard trim. */}
      <group position={[0, -0.45, 0.04]}>
        <PaperRect
          width={28}
          height={0.16}
          color="#c9bfa6"
          seed="chair-rail"
          thickness={0.09}
          border={0}
          radius={0}
        />
      </group>
      <group position={[0, -4.1, 0.06]}>
        <PaperRect
          width={28}
          height={0.8}
          color="#5d4a37"
          seed="baseboard"
          thickness={0.14}
          border={0.04}
          radius={0}
        />
      </group>
    </group>
  );
};

/* ------------------------------------------------------------ pendant lamp */
const PendantLamp: React.FC<{ readonly x: number }> = ({ x }) => {
  const stepped = useSteppedFrame();
  const sway = Math.sin(stepped * 0.024) * 0.016;

  return (
    <group position={[x, 3.5, BACK_Z + 0.5]} rotation={[0, 0, sway]}>
      <mesh position={[0, 0.9, 0]}>
        <cylinderGeometry args={[0.025, 0.025, 1.8, 8]} />
        <meshStandardMaterial color="#4a4036" roughness={0.8} />
      </mesh>
      <mesh castShadow receiveShadow position={[0, -0.1, 0]}>
        <coneGeometry args={[0.62, 0.62, 24, 1, true]} />
        <meshStandardMaterial
          color="#f3ece0"
          roughness={0.9}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[0, -0.4, 0]}>
        <sphereGeometry args={[0.16, 14, 14]} />
        <meshBasicMaterial color="#ffe3b0" toneMapped={false} />
      </mesh>
      <pointLight
        position={[0, -0.5, 0.4]}
        color="#ffdca8"
        intensity={6}
        distance={7}
        decay={2}
      />
    </group>
  );
};

/* ---------------------------------------------------------------- window */
const OfficeWindow: React.FC = () => {
  const stepped = useSteppedFrame();

  return (
    <group position={[5.6, 1.2, BACK_Z + 0.25]}>
      <PaperRect
        width={5.4}
        height={4.0}
        color="#e9e1cf"
        seed="win-frame"
        thickness={0.2}
        border={0.08}
        radius={0.04}
      />

      {/* Sky. */}
      <mesh position={[0, 0, 0.12]}>
        <planeGeometry args={[5.0, 3.6]} />
        <meshBasicMaterial color="#cfe2ef" toneMapped={false} />
      </mesh>

      {/* Layered paper city skyline — three parallax bands. */}
      {([
        { n: 5, c: "#b3c4d2", w: 0.9, base: -1.4, hm: 1.1, z: 0.13 },
        { n: 6, c: "#9db0c2", w: 0.74, base: -1.5, hm: 1.5, z: 0.14 },
        { n: 7, c: "#8094aa", w: 0.6, base: -1.6, hm: 1.9, z: 0.15 },
      ] as const).map((band, b) =>
        Array.from({ length: band.n }).map((_, i) => {
          const h = 0.6 + random(`city-${b}-${i}`) * band.hm;
          const x = -2.2 + (i / (band.n - 1)) * 4.4;
          return (
            <mesh key={`${b}-${i}`} position={[x, band.base + h / 2, band.z]}>
              <planeGeometry args={[band.w, h]} />
              <meshBasicMaterial color={band.c} toneMapped={false} />
            </mesh>
          );
        }),
      )}

      {/* Palm trees swaying gently. */}
      {[-1.9, 2.0].map((x, t) => {
        const sway = Math.sin(stepped * 0.03 + t * 1.4) * 0.05;
        return (
          <group key={x} position={[x, -1.55, 0.17]} rotation={[0, 0, sway]}>
            <mesh position={[0, 0.5, 0]}>
              <planeGeometry args={[0.1, 1.1]} />
              <meshBasicMaterial color="#8a6a46" toneMapped={false} />
            </mesh>
            {Array.from({ length: 5 }).map((_, i) => (
              <mesh
                key={i}
                position={[0, 1.05, 0.01]}
                rotation={[0, 0, -0.9 + i * 0.45]}
              >
                <planeGeometry args={[0.8, 0.16]} />
                <meshBasicMaterial color="#4e7a4a" toneMapped={false} />
              </mesh>
            ))}
          </group>
        );
      })}

      {/* Mullions. */}
      <mesh position={[0, 0, 0.2]}>
        <planeGeometry args={[0.08, 3.6]} />
        <meshBasicMaterial color="#e9e1cf" toneMapped={false} />
      </mesh>
      <mesh position={[0, 0, 0.2]}>
        <planeGeometry args={[5.0, 0.08]} />
        <meshBasicMaterial color="#e9e1cf" toneMapped={false} />
      </mesh>

      {/* Glass sheen. */}
      <mesh position={[0, 0, 0.22]} rotation={[0, 0, 0.5]}>
        <planeGeometry args={[0.7, 6.0]} />
        <meshBasicMaterial
          color="#ffffff"
          toneMapped={false}
          transparent
          opacity={0.12}
        />
      </mesh>

      {/* Sill. */}
      <group position={[0, -2.15, 0.24]}>
        <PaperRect
          width={5.8}
          height={0.2}
          color="#d8cfb9"
          seed="sill"
          thickness={0.16}
          border={0.05}
          radius={0.02}
        />
      </group>
    </group>
  );
};

/* ---------------------------------------------------------------- whiteboard */
const Whiteboard: React.FC<{ readonly from: number }> = ({ from }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const texture = useMemo(() => createStartupBoardTexture("funded"), []);

  const draw = spring({
    frame: frame - from,
    fps,
    config: { damping: 26, stiffness: 120, mass: 1 },
    durationInFrames: 50,
  });

  const w = 4.6;
  const h = 3.0;
  const inner = { w: w - 0.24, h: h - 0.24 };
  const maskW = Math.max(0.001, inner.w * (1 - draw));

  return (
    <group position={[-3.5, 1.15, MID_Z]}>
      <PaperRect
        width={w}
        height={h}
        color="#f8f7f2"
        seed="whiteboard-frame"
        thickness={0.16}
        border={0.07}
        radius={0.03}
      />
      <mesh position={[0, 0, 0.1]}>
        <planeGeometry args={[inner.w, inner.h]} />
        <meshStandardMaterial map={texture} roughness={0.92} />
      </mesh>

      {/* Reveal wipe: the drawing "appears" left-to-right. */}
      {maskW > 0.01 ? (
        <mesh position={[inner.w / 2 - maskW / 2, 0, 0.12]}>
          <planeGeometry args={[maskW, inner.h]} />
          <meshBasicMaterial color="#fbfaf6" toneMapped={false} />
        </mesh>
      ) : null}

      {/* Marker tray. */}
      <group position={[0, -h / 2 - 0.1, 0.14]}>
        <PaperRect
          width={w * 0.8}
          height={0.12}
          color="#c9c2b2"
          seed="tray"
          thickness={0.09}
          border={0.03}
          radius={0.02}
        />
        {["#2f6fb5", "#c2412f"].map((c, i) => (
          <mesh
            key={c}
            position={[-0.7 + i * 0.4, 0.07, 0.08]}
            rotation={[0, 0, Math.PI / 2]}
            castShadow
          >
            <cylinderGeometry args={[0.035, 0.035, 0.26, 10]} />
            <meshStandardMaterial color={c} roughness={0.7} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

/* ------------------------------------------------------- funding gauge card */
const FundingGauge: React.FC<{ readonly from: number }> = ({ from }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const texture = useMemo(() => createGaugeTexture("VALUATION"), []);

  const fill = spring({
    frame: frame - from,
    fps,
    config: { damping: 26, stiffness: 120, mass: 1 },
    durationInFrames: 46,
  });

  const maxH = 2.1;
  const h = Math.max(0.001, maxH * interpolate(fill, [0, 1], [0.12, 1]));

  return (
    <group position={[-0.55, 1.15, MID_Z]}>
      <PaperRect
        width={0.95}
        height={3.0}
        color="#f3eee1"
        texture={texture}
        seed="gauge-card"
        thickness={0.14}
        border={0.06}
        radius={0.03}
      />

      {/* Rising mercury column on top of the printed face. */}
      <mesh position={[-0.22, -1.15 + h / 2, 0.09]}>
        <planeGeometry args={[0.2, h]} />
        <meshBasicMaterial color="#16a34a" toneMapped={false} />
      </mesh>
      <mesh position={[-0.22, -1.22, 0.1]}>
        <circleGeometry args={[0.17, 24]} />
        <meshBasicMaterial color="#16a34a" toneMapped={false} />
      </mesh>
    </group>
  );
};

/* ------------------------------------------------------------- startup desk */
const StartupDesk: React.FC = () => {
  const stepped = useSteppedFrame();
  const screen = useMemo(() => createScreenChartTexture("desk-up", false), []);
  const spineA = useMemo(
    () => createBookSpineTexture("SERIES A", "#2f6fb5", "#f5f0e6"),
    [],
  );
  const spineB = useMemo(
    () => createBookSpineTexture("TERM SHEET", "#e3b74e", "#2b2620"),
    [],
  );
  const steam = Math.sin(stepped * 0.08) * 0.04;

  return (
    <group position={[3.9, -1.55, MID_Z + 0.35]}>
      {/* Desktop + legs. */}
      <group position={[0, 0, 0]} rotation={[-0.08, 0, 0]}>
        <PaperRect
          width={3.4}
          height={0.18}
          color="#b98f58"
          seed="desk-top"
          thickness={0.5}
          border={0.05}
          radius={0.03}
        />
      </group>
      {[-1.45, 1.45].map((x) => (
        <mesh key={x} position={[x, -0.75, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.14, 1.5, 0.14]} />
          <meshStandardMaterial color="#8a6a46" roughness={0.9} />
        </mesh>
      ))}
      <mesh position={[0, -1.2, 0]} castShadow>
        <boxGeometry args={[2.8, 0.1, 0.1]} />
        <meshStandardMaterial color="#8a6a46" roughness={0.9} />
      </mesh>

      {/* Laptop: base + screen showing a green upward chart. */}
      <group position={[-0.5, 0.14, 0.2]}>
        <mesh castShadow receiveShadow rotation={[-1.25, 0, 0]}>
          <boxGeometry args={[1.1, 0.75, 0.04]} />
          <meshStandardMaterial color="#cfd4dc" roughness={0.6} />
        </mesh>
        <group position={[0, 0.42, -0.26]} rotation={[0.18, 0, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.1, 0.78, 0.04]} />
            <meshStandardMaterial color="#9aa2ad" roughness={0.55} />
          </mesh>
          <mesh position={[0, 0, 0.026]}>
            <planeGeometry args={[0.98, 0.66]} />
            <meshBasicMaterial map={screen} toneMapped={false} />
          </mesh>
        </group>
      </group>

      {/* Coffee mug with a gentle paper steam curl. */}
      <group position={[0.75, 0.28, 0.25]}>
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.16, 0.13, 0.32, 18]} />
          <meshStandardMaterial color="#f3ece0" roughness={0.9} />
        </mesh>
        <mesh position={[0.2, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <torusGeometry args={[0.09, 0.028, 8, 18]} />
          <meshStandardMaterial color="#f3ece0" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.17, 0]}>
          <circleGeometry args={[0.13, 20]} />
          <meshBasicMaterial color="#6b4a33" toneMapped={false} />
        </mesh>
        <mesh position={[steam, 0.42, 0]}>
          <planeGeometry args={[0.1, 0.3]} />
          <meshBasicMaterial
            color="#ffffff"
            transparent
            opacity={0.35}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Stack of labelled folders / books. */}
      <group position={[1.32, 0.22, 0.18]} rotation={[0, 0, 0.02]}>
        <group position={[0, 0, 0]}>
          <PaperRect
            width={0.95}
            height={0.2}
            color="#2f6fb5"
            texture={spineA}
            seed="spine-a"
            thickness={0.12}
            border={0.03}
            radius={0.02}
          />
        </group>
        <group position={[-0.05, 0.22, 0]} rotation={[0, 0, -0.04]}>
          <PaperRect
            width={0.95}
            height={0.2}
            color="#e3b74e"
            texture={spineB}
            seed="spine-b"
            thickness={0.12}
            border={0.03}
            radius={0.02}
          />
        </group>
        <group position={[0.03, 0.44, 0]} rotation={[0, 0, 0.05]}>
          <PaperRect
            width={0.85}
            height={0.16}
            color="#e8e2d2"
            seed="spine-c"
            thickness={0.1}
            border={0.03}
            radius={0.02}
          />
        </group>
      </group>
    </group>
  );
};

/* -------------------------------------------------------- foreground plant */
const PottedPlant: React.FC = () => {
  const stepped = useSteppedFrame();

  const leaves = useMemo(
    () =>
      Array.from({ length: 7 }).map((_, i) => ({
        angle: -0.95 + i * 0.3,
        len: 0.95 + random(`leaf-len-${i}`) * 0.5,
        tone: i % 2 === 0 ? "#3f7a4a" : "#56935c",
        phase: random(`leaf-ph-${i}`) * 6.283,
      })),
    [],
  );

  return (
    <group position={[-5.4, -1.7, FORE_Z]}>
      {/* Pot. */}
      <group position={[0, 0, 0]}>
        <PaperRect
          width={1.1}
          height={1.0}
          color="#c2724a"
          seed="pot"
          thickness={0.22}
          border={0.06}
          radius={0.1}
        />
        <group position={[0, 0.52, 0.04]}>
          <PaperRect
            width={1.28}
            height={0.22}
            color="#a85f3c"
            seed="pot-rim"
            thickness={0.2}
            border={0.05}
            radius={0.05}
          />
        </group>
      </group>

      {/* Monstera leaves on individual stems, each with a slow sway. */}
      {leaves.map((leaf, i) => {
        const sway = Math.sin(stepped * 0.026 + leaf.phase) * 0.045;
        return (
          <group
            key={i}
            position={[0, 0.6, 0.02 + i * 0.012]}
            rotation={[0, 0, leaf.angle + sway]}
          >
            <mesh position={[0, leaf.len * 0.45, 0]} castShadow>
              <planeGeometry args={[0.05, leaf.len]} />
              <meshStandardMaterial color="#3d6b40" roughness={0.95} />
            </mesh>
            <group position={[0, leaf.len * 0.95, 0.01]}>
              <PaperDisc
                radius={0.34}
                color={leaf.tone}
                seed={`leaf-${i}`}
                thickness={0.05}
                border={0.035}
              />
              {/* Monstera notches cut out of the blade. */}
              {[-0.16, 0.16].map((ny) => (
                <mesh key={ny} position={[0.12, ny, 0.06]} rotation={[0, 0, 0.2]}>
                  <planeGeometry args={[0.3, 0.06]} />
                  <meshBasicMaterial color="#f5efe3" toneMapped={false} />
                </mesh>
              ))}
            </group>
          </group>
        );
      })}
    </group>
  );
};

/* ------------------------------------------------- floating dollars/confetti */
const FloatingMoney: React.FC<{ readonly from: number }> = ({ from }) => {
  const frame = useCurrentFrame();
  const stepped = useSteppedFrame();
  const local = frame - from;

  if (local < 0) {
    return null;
  }

  return (
    <group position={[0, 0, FORE_Z - 0.2]}>
      {Array.from({ length: 16 }).map((_, i) => {
        const x = -5.6 + random(`money-x-${i}`) * 11.2;
        const baseY = 2.0 + random(`money-y-${i}`) * 1.9;
        const bob = Math.sin(stepped * 0.045 + i * 0.9) * 0.16;
        const drift = Math.sin(stepped * 0.02 + i) * 0.2;
        const spin = Math.sin(stepped * 0.03 + i * 1.3) * 0.5;
        const fade = interpolate(local, [0, 18], [0, 1], {
          extrapolateRight: "clamp",
        });
        const isBill = i % 3 === 0;

        return (
          <group
            key={i}
            position={[x + drift, baseY + bob, random(`money-z-${i}`) * 0.4]}
            rotation={[0, spin, spin * 0.4]}
          >
            <mesh>
              <planeGeometry
                args={isBill ? [0.34, 0.17] : [0.13, 0.13]}
              />
              <meshBasicMaterial
                color={isBill ? "#7fb98a" : i % 2 === 0 ? "#e3b74e" : "#f5f0e6"}
                side={THREE.DoubleSide}
                toneMapped={false}
                transparent
                opacity={0.9 * fade}
              />
            </mesh>
            {isBill ? (
              <mesh position={[0, 0, 0.004]}>
                <circleGeometry args={[0.05, 16]} />
                <meshBasicMaterial
                  color="#2f5f3a"
                  toneMapped={false}
                  transparent
                  opacity={0.85 * fade}
                />
              </mesh>
            ) : null}
          </group>
        );
      })}
    </group>
  );
};

/* ------------------------------------------------------------- rim lighting */
/**
 * Warm rim + cool bounce so the white die-cut paper borders separate from the
 * cream wall. Neither light casts shadows, so there are no double-leg shadows.
 */
const OfficeRimLight: React.FC = () => (
  <>
    <directionalLight position={[4.5, 2.6, -2.2]} intensity={1.1} color="#ffd9a0" />
    <directionalLight position={[-5, 1.4, 3.2]} intensity={0.45} color="#cfe0f2" />
    <hemisphereLight args={["#fff2dc", "#b6a88c", 0.55]} />
  </>
);

/* --------------------------------------------------------------- the scene */
export type StartupOfficeSceneProps = {
  /** Frame the whiteboard drawing starts revealing. */
  readonly boardFrom?: number;
  /** Frame the funding gauge starts filling. */
  readonly gaugeFrom?: number;
  /** Frame the floating money/confetti fades in. */
  readonly moneyFrom?: number;
};

export const StartupOfficeScene: React.FC<StartupOfficeSceneProps> = ({
  boardFrom = 6,
  gaugeFrom = 22,
  moneyFrom = 70,
}) => (
  <group>
    <OfficeRimLight />

    {/* ---- back wall layer ---- */}
    <BackWall />
    <OfficeWindow />
    <PendantLamp x={-1.2} />

    {/* ---- midground props ---- */}
    <Whiteboard from={boardFrom} />
    <FundingGauge from={gaugeFrom} />
    <StartupDesk />

    {/* ---- foreground framing ---- */}
    <PottedPlant />
    <FloatingMoney from={moneyFrom} />
  </group>
);
