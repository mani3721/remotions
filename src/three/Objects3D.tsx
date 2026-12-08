import React from "react";
import {
  interpolate,
  random,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { DoubleSide } from "three";

export type Objects3DProps = {
  readonly accentColor: string;
  readonly rimColor: string;
};

const SHARD_COUNT = 14;

/**
 * The hero group: a glowing core sphere, an orbiting ring and a set of
 * seeded floating shards. Every transform is derived from `useCurrentFrame`.
 */
export const Objects3D: React.FC<Objects3DProps> = ({
  accentColor,
  rimColor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Entrance pop of the core.
  const entrance = spring({
    frame,
    fps,
    config: { damping: 14, mass: 0.7 },
    durationInFrames: 45,
  });

  const corePulse = interpolate(
    Math.sin(frame * 0.05),
    [-1, 1],
    [0.97, 1.05],
  );

  const ringIn = spring({
    frame: frame - 18,
    fps,
    config: { damping: 18 },
    durationInFrames: 60,
  });

  return (
    <group>
      {/* Glowing core */}
      <mesh scale={entrance * corePulse} rotation={[0, frame * 0.012, 0]}>
        <icosahedronGeometry args={[1.5, 1]} />
        <meshStandardMaterial
          color={accentColor}
          emissive={accentColor}
          emissiveIntensity={0.9}
          roughness={0.25}
          metalness={0.6}
          flatShading
        />
      </mesh>

      {/* Inner halo */}
      <mesh scale={entrance * corePulse * 1.28}>
        <sphereGeometry args={[1.5, 32, 32]} />
        <meshBasicMaterial
          color={rimColor}
          transparent
          opacity={0.12}
          side={DoubleSide}
          toneMapped={false}
        />
      </mesh>

      {/* Orbital ring, tilted and spinning */}
      <mesh
        scale={ringIn}
        rotation={[Math.PI / 2.4, frame * 0.02, frame * 0.006]}
      >
        <torusGeometry args={[3.1, 0.035, 16, 128]} />
        <meshStandardMaterial
          color={rimColor}
          emissive={rimColor}
          emissiveIntensity={1.4}
          toneMapped={false}
        />
      </mesh>

      {/* Second, counter-rotating ring */}
      <mesh
        scale={ringIn}
        rotation={[Math.PI / 1.7, -frame * 0.015, -frame * 0.004]}
      >
        <torusGeometry args={[4.1, 0.018, 16, 128]} />
        <meshStandardMaterial
          color={accentColor}
          emissive={accentColor}
          emissiveIntensity={1}
          toneMapped={false}
        />
      </mesh>

      {/* Floating shards */}
      {new Array(SHARD_COUNT).fill(true).map((_, i) => {
        const angle = (i / SHARD_COUNT) * Math.PI * 2;
        const radius = 2.6 + random(`shard-r-${i}`) * 2.4;
        const yBase = (random(`shard-y-${i}`) - 0.5) * 3.6;
        const size = 0.1 + random(`shard-s-${i}`) * 0.22;
        const speed = 0.004 + random(`shard-sp-${i}`) * 0.006;

        const a = angle + frame * speed;
        const bob = Math.sin(frame * 0.03 + i) * 0.35;

        const appear = spring({
          frame: frame - 24 - i * 2,
          fps,
          config: { damping: 16 },
          durationInFrames: 50,
        });

        return (
          <mesh
            key={i}
            position={[
              Math.cos(a) * radius,
              yBase + bob,
              Math.sin(a) * radius,
            ]}
            rotation={[frame * 0.02 + i, frame * 0.015, 0]}
            scale={appear * size}
          >
            <octahedronGeometry args={[1, 0]} />
            <meshStandardMaterial
              color={i % 3 === 0 ? rimColor : accentColor}
              emissive={i % 3 === 0 ? rimColor : accentColor}
              emissiveIntensity={0.7}
              roughness={0.2}
              metalness={0.8}
              flatShading
            />
          </mesh>
        );
      })}
    </group>
  );
};
