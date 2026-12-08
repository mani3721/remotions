import React from "react";
import { interpolate, useCurrentFrame } from "remotion";

export type LightingProps = {
  readonly accentColor: string;
  readonly rimColor: string;
};

/**
 * Cosmic rim lighting. Every intensity is derived from the current frame so
 * the lighting is deterministic across renders.
 */
export const Lighting: React.FC<LightingProps> = ({
  accentColor,
  rimColor,
}) => {
  const frame = useCurrentFrame();

  // Slow breathing pulse on the key light (frame-driven, not time-driven).
  const pulse = interpolate(Math.sin((frame / 300) * Math.PI * 4), [-1, 1], [
    0.65, 1.1,
  ]);

  return (
    <>
      <ambientLight intensity={0.18} color="#2a2f55" />
      {/* Key light */}
      <directionalLight
        position={[6, 6, 6]}
        intensity={pulse}
        color={accentColor}
      />
      {/* Rim light from behind to separate objects from the void */}
      <directionalLight
        position={[-7, 2, -8]}
        intensity={1.6}
        color={rimColor}
      />
      {/* Soft fill from below */}
      <pointLight position={[0, -5, 3]} intensity={12} color={accentColor} />
    </>
  );
};
