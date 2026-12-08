import React, { useMemo } from "react";
import { interpolate, random, useCurrentFrame } from "remotion";

export type StarfieldProps = {
  readonly count: number;
  readonly color: string;
};

/**
 * Deterministic 3D star particles.
 *
 * Positions come from Remotion's seeded `random()` so the cloud is byte
 * identical on every machine and every render pass. Twinkle and drift are
 * derived purely from `useCurrentFrame()` — no `useFrame`, no RAF.
 */
export const Starfield: React.FC<StarfieldProps> = ({ count, color }) => {
  const frame = useCurrentFrame();

  const stars = useMemo(() => {
    return new Array(count).fill(true).map((_, i) => {
      const radius = 10 + random(`si-star-r-${i}`) * 28;
      const theta = random(`si-star-t-${i}`) * Math.PI * 2;
      const phi = Math.acos(2 * random(`si-star-p-${i}`) - 1);

      return {
        key: i,
        position: [
          radius * Math.sin(phi) * Math.cos(theta),
          radius * Math.cos(phi),
          radius * Math.sin(phi) * Math.sin(theta),
        ] as [number, number, number],
        size: 0.035 + random(`si-star-s-${i}`) * 0.085,
        phase: random(`si-star-ph-${i}`) * Math.PI * 2,
        speed: 0.04 + random(`si-star-sp-${i}`) * 0.06,
      };
    });
  }, [count]);

  // The entire cloud rotates slowly, driven only by the frame number.
  const drift = frame * 0.0012;

  return (
    <group rotation={[0, drift, 0]}>
      {stars.map((star) => {
        const twinkle = interpolate(
          Math.sin(frame * star.speed + star.phase),
          [-1, 1],
          [0.2, 1],
        );

        return (
          <mesh key={star.key} position={star.position}>
            <sphereGeometry args={[star.size, 6, 6]} />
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
