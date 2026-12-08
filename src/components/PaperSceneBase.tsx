import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import React, { useMemo } from "react";
import {
  AbsoluteFill,
  interpolate,
  random,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import * as THREE from "three";
import { PaperRect } from "../PaperCutoutMesh";
import { createLedgerTexture, createPaperGrainTexture } from "../PaperTexture";
import {
  CameraRig as ShotCameraRig,
  DepthVignette,
  ForegroundFrame,
  resolveShot,
  RimLight,
  useCameraShot,
} from "./CameraRig";

/**
 * Shared scaffolding for every scene of the Paper Billion story:
 * palette, stop-motion cadence helper, camera rig, studio lighting,
 * ledger backdrop, floor and the 2D caption strip.
 *
 * All motion here is frame-driven (useCurrentFrame / interpolate / spring)
 * and all randomness is Remotion's seeded `random()`. No useFrame, no
 * requestAnimationFrame, no Math.random.
 */

/* ------------------------------------------------------------- palette */
export const PALETTE = {
  cream: "#f5f0e6",
  ink: "#23262e",
  slate: "#3f4654",
  sage: "#8a9a84",
  green: "#16a34a",
  red: "#c2412f",
  gold: "#e3b74e",
  sky: "#cfd9e8",
  skin: "#e9c39b",
  navy: "#2f3a52",
} as const;

/* -------------------------------------------------- stop-motion cadence */
/**
 * Quantizes to every other frame so idle wiggle plays back at a 15fps
 * hand-animated cadence inside a 30fps render.
 */
export const useSteppedFrame = (): number => {
  const frame = useCurrentFrame();
  return Math.floor(frame / 2) * 2;
};

/* ------------------------------------------------------------ textures */
export const usePaperGrain = (
  color: string,
  seed: string,
  strength = 0.14,
): THREE.CanvasTexture =>
  useMemo(
    () => createPaperGrainTexture(color, seed, strength),
    [color, seed, strength],
  );

/* -------------------------------------------------------------- camera */
export type CameraMove = {
  readonly from: [number, number, number];
  readonly to: [number, number, number];
  /** Target the camera looks at, interpolated the same way. */
  readonly lookFrom?: [number, number, number];
  readonly lookTo?: [number, number, number];
  /** Adds a gentle stepped handheld drift on top of the move. */
  readonly handheld?: boolean;
};

const smoothstep = (t: number) => t * t * (3 - 2 * t);

const CameraRig: React.FC<{
  readonly move: CameraMove;
  /** Passed from outside the canvas, where it reflects the Sequence. */
  readonly durationInFrames: number;
}> = ({ move, durationInFrames }) => {
  const frame = useCurrentFrame();
  const stepped = useSteppedFrame();
  const camera = useThree((s) => s.camera);

  const t = smoothstep(
    interpolate(frame, [0, Math.max(1, durationInFrames - 1)], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );

  const drift = move.handheld === false ? 0 : 1;
  const dx = Math.sin(stepped * 0.045) * 0.035 * drift;
  const dy = Math.cos(stepped * 0.037) * 0.028 * drift;

  const x = interpolate(t, [0, 1], [move.from[0], move.to[0]]) + dx;
  const y = interpolate(t, [0, 1], [move.from[1], move.to[1]]) + dy;
  const z = interpolate(t, [0, 1], [move.from[2], move.to[2]]);

  const lf = move.lookFrom ?? [0, 0, 0];
  const lt = move.lookTo ?? lf;

  camera.position.set(x, y, z);
  camera.lookAt(
    interpolate(t, [0, 1], [lf[0], lt[0]]),
    interpolate(t, [0, 1], [lf[1], lt[1]]),
    interpolate(t, [0, 1], [lf[2], lt[2]]),
  );
  camera.updateProjectionMatrix();

  return null;
};

/* ------------------------------------------------------------ lighting */
export type Mood = "warm" | "neutral" | "cool" | "storm";

const MOOD_LIGHT: Record<
  Mood,
  { key: string; keyI: number; amb: string; ambI: number; fill: string }
> = {
  warm: { key: "#ffe3b0", keyI: 2.5, amb: "#fff4e0", ambI: 1.2, fill: "#cfd9e8" },
  neutral: { key: "#ffe9c4", keyI: 2.3, amb: "#fff6e6", ambI: 1.15, fill: "#cfd9e8" },
  cool: { key: "#e7f0ff", keyI: 2.0, amb: "#e8eefa", ambI: 1.0, fill: "#f0dcc0" },
  storm: { key: "#b9c6dd", keyI: 1.5, amb: "#9fb0c8", ambI: 0.8, fill: "#6d7a90" },
};

const Lighting: React.FC<{ readonly mood: Mood }> = ({ mood }) => {
  const m = MOOD_LIGHT[mood];
  return (
    <>
      <ambientLight intensity={m.ambI} color={m.amb} />
      <directionalLight
        position={[-4.5, 5.5, 5]}
        intensity={m.keyI}
        color={m.key}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-top={7}
        shadow-camera-bottom={-7}
        shadow-camera-near={1}
        shadow-camera-far={24}
        // Tuned so paper planes do not self-shadow into harsh double shadows.
        shadow-bias={-0.0004}
        shadow-normalBias={0.035}
        shadow-radius={10}
        shadow-intensity={0.45}
      />
      <directionalLight position={[5, -1.5, 4]} intensity={0.5} color={m.fill} />
    </>
  );
};

/* ------------------------------------------------------------ backdrop */
const Backdrop: React.FC<{ readonly color: string; readonly ledger: boolean }> =
  ({ color, ledger }) => {
    const texture = useMemo(
      () =>
        ledger
          ? createLedgerTexture(color, `ledger-${color}`)
          : createPaperGrainTexture(color, `back-${color}`, 0.1),
      [color, ledger],
    );

    return (
      <mesh position={[0, 0, -3.2]} receiveShadow>
        <planeGeometry args={[30, 17]} />
        <meshStandardMaterial map={texture} color={color} roughness={0.98} />
      </mesh>
    );
  };

/** The paper floor the characters and props stand on. */
export const PaperFloor: React.FC<{
  readonly y?: number;
  readonly color?: string;
}> = ({ y = -2.4, color = "#e0d7c4" }) => {
  const texture = usePaperGrain(color, `floor-${color}`, 0.12);
  return (
    <mesh position={[0, y, -0.6]} rotation={[-Math.PI / 2.1, 0, 0]} receiveShadow>
      <planeGeometry args={[26, 8]} />
      <meshStandardMaterial map={texture} color={color} roughness={0.97} />
    </mesh>
  );
};

/* ----------------------------------------------------- floating confetti */
export const PaperConfetti: React.FC<{
  readonly count?: number;
  readonly from?: number;
  readonly seed?: string;
  readonly colors?: readonly string[];
}> = ({
  count = 22,
  from = 0,
  seed = "confetti",
  colors = [PALETTE.green, PALETTE.gold, PALETTE.cream, PALETTE.sage],
}) => {
  const frame = useCurrentFrame();
  const stepped = useSteppedFrame();
  const local = frame - from;

  if (local < 0) {
    return null;
  }

  return (
    <group position={[0, 0, 1.2]}>
      {Array.from({ length: count }).map((_, i) => {
        const x = (random(`${seed}-x-${i}`) - 0.5) * 8;
        const startY = 3.4 + random(`${seed}-y-${i}`) * 2.2;
        const speed = 0.035 + random(`${seed}-s-${i}`) * 0.035;
        const y = startY - local * speed * 1.6;
        if (y < -3) {
          return null;
        }

        const spin = stepped * (0.04 + random(`${seed}-r-${i}`) * 0.05);
        const sway = Math.sin(stepped * 0.07 + i) * 0.22;

        return (
          <group
            key={i}
            position={[x + sway, y, random(`${seed}-z-${i}`) * 0.6]}
            rotation={[spin * 0.6, spin, spin * 0.4]}
          >
            <mesh castShadow>
              <planeGeometry args={[0.16, 0.1]} />
              <meshStandardMaterial
                color={colors[i % colors.length]}
                side={THREE.DoubleSide}
                roughness={0.9}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

/* --------------------------------------------------- small paper helpers */
/** A tilted cardstock card used for signage inside the 3D scene. */
export const PaperCard: React.FC<{
  readonly width: number;
  readonly height: number;
  readonly color: string;
  readonly seed: string;
  readonly position?: [number, number, number];
  readonly rotation?: number;
  readonly children?: React.ReactNode;
}> = ({ width, height, color, seed, position = [0, 0, 0], rotation = 0, children }) => {
  const grain = usePaperGrain(color, `${seed}-grain`, 0.13);
  return (
    <group position={position} rotation={[0, 0, rotation]}>
      <PaperRect
        width={width}
        height={height}
        color={color}
        texture={grain}
        seed={seed}
        thickness={0.07}
        border={0.045}
      />
      {children}
    </group>
  );
};

/* --------------------------------------------------------- 2D caption */
export const Caption: React.FC<{
  readonly text: string;
  readonly accent?: string;
  readonly from?: number;
  readonly align?: "left" | "center";
}> = ({ text, accent = PALETTE.green, from = 10, align = "left" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const stepped = useSteppedFrame();

  // High damping, zero bounce — the badge settles instead of wobbling in.
  const pop = spring({
    frame: frame - from,
    fps,
    config: { damping: 26, stiffness: 120, mass: 1 },
    durationInFrames: 24,
  });

  if (pop <= 0.001) {
    return null;
  }

  const wobble = pop > 0.95 ? Math.sin(stepped * 0.07) * 0.4 : 0;
  const scale = interpolate(pop, [0, 1], [1.28, 1]);
  const tilt = interpolate(pop, [0, 1], [-7, -2.2]) + wobble;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          // Inside the 16:9 title-safe margin (~10% of 1920) so the card's
          // left edge (incl. tilt + border) is never clipped.
          left: align === "center" ? 0 : 200,
          right: align === "center" ? 0 : 200,
          bottom: 120,
          textAlign: align === "center" ? "center" : "left",
          opacity: pop,
        }}
      >
        <div
          style={{
            display: "inline-block",
            transform: `scale(${scale}) rotate(${tilt}deg)`,
            transformOrigin: align === "center" ? "center" : "left bottom",
            background: PALETTE.ink,
            color: PALETTE.cream,
            fontFamily:
              "'Archivo Black', 'Helvetica Neue', Helvetica, Arial, sans-serif",
            fontWeight: 900,
            fontSize: 62,
            letterSpacing: 1.5,
            padding: "18px 40px",
            border: `7px solid ${PALETTE.cream}`,
            borderBottom: `12px solid ${accent}`,
            boxShadow: "14px 18px 0 rgba(60,45,30,0.26)",
          }}
        >
          {text}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------- film-look pass */
export const FilmLook: React.FC<{ readonly mood?: Mood }> = ({
  mood = "neutral",
}) => {
  const tint =
    mood === "storm"
      ? "rgba(30,38,56,0.40)"
      : mood === "cool"
        ? "rgba(34,44,66,0.26)"
        : "rgba(52,38,22,0.42)";

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse at 44% 40%, rgba(255,246,228,0.15) 0%, rgba(0,0,0,0) 48%, ${tint} 100%)`,
        pointerEvents: "none",
      }}
    />
  );
};

/* ------------------------------------------------------------ the base */
export const PaperSceneBase: React.FC<{
  readonly camera: CameraMove;
  readonly mood?: Mood;
  readonly backdropColor?: string;
  readonly ledger?: boolean;
  /** Set false when a scene supplies its own environment (e.g. the office). */
  readonly backdrop?: boolean;
  readonly floor?: boolean;
  readonly floorY?: number;
  readonly children: React.ReactNode;
  /** 2D overlay rendered above the canvas (captions, title cards). */
  readonly overlay?: React.ReactNode;
}> = ({
  camera,
  mood = "neutral",
  backdropColor = PALETTE.cream,
  ledger = true,
  backdrop = true,
  floor = true,
  floorY = -2.4,
  children,
  overlay,
}) => {
  // Read here, outside the canvas: inside <ThreeCanvas> useVideoConfig()
  // reports the whole composition's length instead of this Sequence's.
  const { width, height, durationInFrames } = useVideoConfig();
  // When a clip supplies a camera shot (see clips.json), the preset rig
  // replaces the scene's hand-written move. Context is read here, outside
  // the canvas, and passed in as props.
  const clip = useCameraShot();
  const shot = clip
    ? resolveShot(clip.shot, clip.index, camera.lookFrom ?? [0, 0, 0])
    : null;

  return (
    <AbsoluteFill style={{ backgroundColor: backdropColor }}>
      <ThreeCanvas
        shadows
        width={width}
        height={height}
        camera={{ fov: 42, position: camera.from }}
        gl={{ antialias: true }}
        style={{ backgroundColor: backdropColor }}
      >
        {shot ? (
          <ShotCameraRig
            cameraPreset={shot.preset}
            focusTarget={shot.target}
            secondaryTarget={shot.secondary}
            distanceScale={shot.distanceScale}
            durationInFrames={durationInFrames}
          />
        ) : (
          <CameraRig move={camera} durationInFrames={durationInFrames} />
        )}
        <Lighting mood={mood} />
        {shot ? <RimLight /> : null}
        {shot ? <ForegroundFrame shot={shot} durationInFrames={durationInFrames} /> : null}
        {backdrop ? <Backdrop color={backdropColor} ledger={ledger} /> : null}
        {floor ? <PaperFloor y={floorY} /> : null}
        {children}
      </ThreeCanvas>

      <FilmLook mood={mood} />
      {shot ? <DepthVignette /> : null}
      {overlay}
    </AbsoluteFill>
  );
};
