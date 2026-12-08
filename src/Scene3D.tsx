import { ThreeCanvas } from "@remotion/three";
import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { z } from "zod";
import { CameraRig } from "./three/CameraRig";
import { Lighting } from "./three/Lighting";
import { Objects3D } from "./three/Objects3D";
import { Starfield } from "./three/Starfield";

export const scene3DSchema = z.object({
  title: z.string(),
  subtitle: z.string(),
  accentColor: z.string(),
  rimColor: z.string(),
  backgroundColor: z.string(),
  starColor: z.string(),
  starCount: z.number().int().min(0).max(2000),
  cameraSpeed: z.number().min(0).max(4),
});

export type Scene3DProps = z.infer<typeof scene3DSchema>;

export const defaultScene3DProps: Scene3DProps = {
  title: "SPACE SHOWCASE",
  subtitle: "A deterministic 3D title sequence",
  accentColor: "#4a9eff",
  rimColor: "#ff7ad9",
  backgroundColor: "#05060f",
  starColor: "#dfe8ff",
  starCount: 320,
  cameraSpeed: 1,
};

/**
 * 2D typography overlay, synced with the camera pull-back at the end.
 */
const TitleOverlay: React.FC<{
  readonly title: string;
  readonly subtitle: string;
  readonly accentColor: string;
}> = ({ title, subtitle, accentColor }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // The reveal starts when the camera begins to pull back.
  const start = Math.round(durationInFrames * 0.7);

  const enter = spring({
    frame: frame - start,
    fps,
    config: { damping: 20, mass: 0.8 },
    durationInFrames: 40,
  });

  const y = interpolate(enter, [0, 1], [40, 0]);
  const letterSpacing = interpolate(enter, [0, 1], [30, 10]);

  return (
    <AbsoluteFill
      style={{
        justifyContent: "flex-end",
        alignItems: "center",
        paddingBottom: 110,
        opacity: enter,
      }}
    >
      <div
        style={{
          transform: `translateY(${y}px)`,
          textAlign: "center",
          fontFamily:
            "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif",
        }}
      >
        <div
          style={{
            fontSize: 96,
            fontWeight: 800,
            color: "white",
            letterSpacing,
            textShadow: `0 0 40px ${accentColor}`,
          }}
        >
          {title}
        </div>
        <div
          style={{
            marginTop: 18,
            fontSize: 32,
            fontWeight: 500,
            color: "rgba(255,255,255,0.72)",
            letterSpacing: 4,
          }}
        >
          {subtitle}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/**
 * Vignette + glow pass, drawn in 2D on top of the canvas.
 */
const Look: React.FC<{ readonly accentColor: string }> = ({ accentColor }) => {
  const frame = useCurrentFrame();
  const glow = interpolate(Math.sin(frame * 0.04), [-1, 1], [0.1, 0.22]);

  return (
    <>
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% 48%, ${accentColor}00 35%, ${accentColor}22 60%, rgba(0,0,0,0.85) 100%)`,
          pointerEvents: "none",
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% 50%, ${accentColor} 0%, transparent 55%)`,
          opacity: glow,
          mixBlendMode: "screen",
          pointerEvents: "none",
        }}
      />
    </>
  );
};

export const Scene3D: React.FC<Scene3DProps> = ({
  title,
  subtitle,
  accentColor,
  rimColor,
  backgroundColor,
  starColor,
  starCount,
  cameraSpeed,
}) => {
  const { width, height } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor }}>
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ fov: 50, position: [0, 1.6, 11] }}
        gl={{ antialias: true }}
        style={{ backgroundColor }}
      >
        <CameraRig cameraSpeed={cameraSpeed} />
        <Lighting accentColor={accentColor} rimColor={rimColor} />
        <Starfield count={starCount} color={starColor} />
        <Objects3D accentColor={accentColor} rimColor={rimColor} />
      </ThreeCanvas>

      <Look accentColor={accentColor} />
      <TitleOverlay
        title={title}
        subtitle={subtitle}
        accentColor={accentColor}
      />
    </AbsoluteFill>
  );
};
