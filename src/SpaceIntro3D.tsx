import { noise3D } from "@remotion/noise";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import React, { useMemo } from "react";
import {
  AbsoluteFill,
  interpolate,
  Sequence,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import * as THREE from "three";
import { z } from "zod";
import { Starfield } from "./Starfield";

export const spaceIntro3DSchema = z.object({
  titleText: z.string(),
  accentColor: z.string(),
  planetColor: z.string(),
});

export type SpaceIntro3DProps = z.infer<typeof spaceIntro3DSchema>;

export const defaultSpaceIntro3DProps: SpaceIntro3DProps = {
  titleText: "SPACE INTRO",
  accentColor: "#38bdf8",
  planetColor: "#7c5cff",
};

const BACKGROUND = "#05070f";
const RIM_COLOR = "#38bdf8";
const WARM_COLOR = "#f59e0b";

/* -------------------------------------------------------------------------
 * Camera choreography
 * Frames 0-60   : spring dolly-in from z = 12 to z = 5.5, tilting upward
 * Frames 60-150 : slow orbital drift with subtle floating motion
 * ---------------------------------------------------------------------- */
const CameraRig: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const camera = useThree((s) => s.camera);

  // Keep the choreography proportional if the duration is changed.
  const dollyEnd = Math.round(durationInFrames * 0.4);

  const dolly = spring({
    frame,
    fps,
    config: { damping: 200, mass: 0.6 },
    durationInFrames: dollyEnd,
  });

  // 9:16 is a narrow frame, so we stop further out than a 16:9 dolly would
  // in order to keep both orbital rings inside the safe area.
  const radius = interpolate(dolly, [0, 1], [14, 9.4]);

  // Tilt slightly upward during the dolly, then float gently.
  const tilt = interpolate(dolly, [0, 1], [-0.9, 0.55]);
  const float = Math.sin((frame - dollyEnd) * 0.035) * 0.22;

  const orbit = interpolate(
    frame,
    [dollyEnd, durationInFrames],
    [0, Math.PI / 5],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  const height = tilt + (frame > dollyEnd ? float : 0);

  camera.position.set(
    Math.sin(orbit) * radius,
    height,
    Math.cos(orbit) * radius,
  );
  camera.lookAt(0, 0, 0);
  camera.updateProjectionMatrix();

  return null;
};

/* -------------------------------------------------------------------------
 * Lighting
 * ---------------------------------------------------------------------- */
const Lighting: React.FC = () => {
  const frame = useCurrentFrame();

  const rimPulse = interpolate(
    Math.sin(frame * 0.05),
    [-1, 1],
    [2.1, 2.9],
  );

  return (
    <>
      <ambientLight intensity={0.3} color="#2b3358" />
      {/* Strong cyan/blue directional rim light */}
      <directionalLight
        position={[-6, 3, -7]}
        intensity={rimPulse}
        color={RIM_COLOR}
      />
      {/* Warm accent point light */}
      <pointLight position={[5, -2, 4]} intensity={9} color={WARM_COLOR} />
      {/* Gentle fill so the planet colour reads through the rim light */}
      <directionalLight position={[3, 4, 6]} intensity={0.9} color="#ffffff" />
    </>
  );
};

/* -------------------------------------------------------------------------
 * Planet — a sphere whose surface is displaced with deterministic noise.
 * ---------------------------------------------------------------------- */
const Planet: React.FC<{ readonly planetColor: string }> = ({
  planetColor,
}) => {
  const frame = useCurrentFrame();

  const geometry = useMemo(() => {
    const geo = new THREE.SphereGeometry(1.5, 96, 96);
    const pos = geo.attributes.position;
    const v = new THREE.Vector3();

    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const n = v.clone().normalize();
      // Two octaves of seeded noise give continents + fine detail.
      const displacement =
        noise3D("planet-surface", n.x * 1.6, n.y * 1.6, n.z * 1.6) * 0.14 +
        noise3D("planet-detail", n.x * 5.5, n.y * 5.5, n.z * 5.5) * 0.045;
      v.copy(n).multiplyScalar(1.5 + displacement);
      pos.setXYZ(i, v.x, v.y, v.z);
    }

    pos.needsUpdate = true;
    geo.computeVertexNormals();
    return geo;
  }, []);

  const spin = frame * 0.012;
  const wobble = Math.sin(frame * 0.03) * 0.05;

  return (
    <group rotation={[0.35 + wobble, 0, 0.12]}>
      <mesh geometry={geometry} rotation={[0, spin, 0]}>
        <meshStandardMaterial
          color={planetColor}
          roughness={0.72}
          metalness={0.22}
          flatShading
        />
      </mesh>
      {/* Thin atmospheric shell */}
      <mesh scale={1.1}>
        <sphereGeometry args={[1.5, 48, 48]} />
        <meshBasicMaterial
          color={RIM_COLOR}
          transparent
          opacity={0.08}
          side={THREE.BackSide}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
};

/* -------------------------------------------------------------------------
 * Two tilted glowing orbital rings rotating on opposite axes.
 * ---------------------------------------------------------------------- */
const OrbitalRings: React.FC<{ readonly accentColor: string }> = ({
  accentColor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const appear = spring({
    frame: frame - 8,
    fps,
    config: { damping: 14, mass: 0.7 },
  });

  const a = frame * 0.022;
  const b = frame * -0.016;

  return (
    <group scale={appear}>
      <mesh rotation={[Math.PI / 2.3, a, 0.25]}>
        <torusGeometry args={[2.5, 0.035, 16, 160]} />
        <meshBasicMaterial color={accentColor} toneMapped={false} />
      </mesh>
      <mesh rotation={[Math.PI / 1.7, 0, b]}>
        <torusGeometry args={[3.1, 0.025, 16, 160]} />
        <meshBasicMaterial
          color={WARM_COLOR}
          transparent
          opacity={0.85}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
};

/* -------------------------------------------------------------------------
 * 2D title overlay — slides and fades in at frame 45.
 * ---------------------------------------------------------------------- */
const TitleOverlay: React.FC<{
  readonly titleText: string;
  readonly accentColor: string;
}> = ({ titleText, accentColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame,
    fps,
    config: { damping: 18, mass: 0.8 },
    durationInFrames: 35,
  });

  const y = interpolate(enter, [0, 1], [70, 0]);
  const letterSpacing = interpolate(enter, [0, 1], [26, 8]);

  return (
    <AbsoluteFill
      style={{
        justifyContent: "flex-end",
        alignItems: "center",
        paddingBottom: 300,
        opacity: enter,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          transform: `translateY(${y}px)`,
          textAlign: "center",
          padding: "0 60px",
          fontFamily:
            "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif",
          fontSize: 96,
          fontWeight: 800,
          color: "white",
          letterSpacing,
          lineHeight: 1.1,
          textShadow: `0 0 36px ${accentColor}, 0 0 90px ${accentColor}80`,
        }}
      >
        {titleText}
      </div>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------
 * Glow + vignette pass.
 * ---------------------------------------------------------------------- */
const Look: React.FC<{ readonly accentColor: string }> = ({ accentColor }) => {
  const frame = useCurrentFrame();
  const glow = interpolate(Math.sin(frame * 0.045), [-1, 1], [0.1, 0.2]);

  return (
    <>
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% 46%, ${accentColor} 0%, transparent 52%)`,
          opacity: glow,
          mixBlendMode: "screen",
          pointerEvents: "none",
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 50% 46%, rgba(0,0,0,0) 42%, rgba(0,0,0,0.78) 100%)",
          pointerEvents: "none",
        }}
      />
    </>
  );
};

export const SpaceIntro3D: React.FC<SpaceIntro3DProps> = ({
  titleText,
  accentColor,
  planetColor,
}) => {
  const { width, height } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: BACKGROUND }}>
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ fov: 50, position: [0, -0.9, 14] }}
        gl={{ antialias: true }}
        style={{ backgroundColor: BACKGROUND }}
      >
        <CameraRig />
        <Lighting />
        <Starfield count={300} color="#dfe8ff" />
        <Planet planetColor={planetColor} />
        <OrbitalRings accentColor={accentColor} />
      </ThreeCanvas>

      <Look accentColor={accentColor} />

      <Sequence from={45}>
        <TitleOverlay titleText={titleText} accentColor={accentColor} />
      </Sequence>
    </AbsoluteFill>
  );
};
