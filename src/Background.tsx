import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";

export const Sky: React.FC = () => (
  <AbsoluteFill
    style={{
      background:
        "linear-gradient(180deg, #5b4a7a 0%, #8a5f8c 30%, #d98fa0 55%, #ffd9a0 80%)",
    }}
  />
);

export const Sun: React.FC = () => {
  const frame = useCurrentFrame();
  const pulse = 1 + 0.03 * Math.sin(frame / 25);
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: 1500 - 450,
          top: 500 - 450,
          width: 900,
          height: 900,
          borderRadius: "50%",
          transform: `scale(${pulse})`,
          background:
            "radial-gradient(circle, rgba(255,250,220,1) 0%, rgba(255,230,160,0.95) 14%, rgba(255,200,140,0.5) 30%, rgba(255,180,140,0) 65%)",
        }}
      />
    </AbsoluteFill>
  );
};

export const Vignette: React.FC = () => {
  const frame = useCurrentFrame();
  const strength = interpolate(frame, [0, 60], [0.55, 0.7], {
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        background: `radial-gradient(ellipse at center, rgba(0,0,0,0) 50%, rgba(20,8,25,${strength}) 100%)`,
      }}
    />
  );
};
