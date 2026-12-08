import React, { useMemo } from "react";
import { interpolate, random, useCurrentFrame } from "remotion";

export type StarfieldProps = {
  readonly count: number;
  readonly color: string;
};

/**
 * Volumetric star cloud. Positions use Remotion's seeded `random()` so they
 * are identical on every machine and every render pass.
 */
export const Starfield: React.FC<StarfieldProps> = ({ count, color }) => {
  const frame = useCurrentFrame();

  const stars = useMemo(() => {
    return new Array(count).fill(true).map((_, i) => {
      const radius = 14 + random(`star-r-${i}`) * 26;
      const theta = random(`star-t-${i}`) * Math.PI * 2;
      const phi = Math.acos(2 * random(`star-p-${i}`) - 1);
      return {
        key: i,
        position: [
          radius * Math.sin(phi) * Math.cos(theta),
          radius * Math.cos(phi),
          radius * Math.sin(phi) * Math.sin(theta),
        ] as [number, number, number],
        size: 0.04 + random(`star-s-${i}`) * 0.1,
        phase: random(`star-ph-${i}`) * Math.PI * 2,
      };
    });
  }, [count]);

  // The whole cloud drifts slowly — driven only by the frame number.
  const drift = frame * 0.0008;

  return (
    <group rotation={[0, drift, 0]}>
      {stars.map((star) => {
        const twinkle = interpolate(
          Math.sin(frame * 0.06 + star.phase),
          [-1, 1],
          [0.25, 1],
        );
        return (
          <mesh key={star.key} position={star.position}>
            <sphereGeometry args={[star.size, 8, 8]} />
            <meshBasicMaterial
              color={color}
              transparent
              opacity={twinkle}
              toneMapped={false}
            />
          </mesh>
        );
      })}
    </group>
  );
};
