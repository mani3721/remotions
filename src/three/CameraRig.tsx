import { useThree } from "@react-three/fiber";
import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";

export type CameraRigProps = {
  readonly cameraSpeed: number;
};

/**
 * Frame-driven camera choreography. We mutate the default camera during the
 * React render pass (never inside useFrame) so every frame is deterministic.
 *
 * Frames 0-90    : slow dolly zoom in
 * Frames 90-210  : 45 degree orbital pan around the origin
 * Frames 210-300 : pull back to reveal the title
 */
export const CameraRig: React.FC<CameraRigProps> = ({ cameraSpeed }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const camera = useThree((s) => s.camera);

  // Normalise the choreography to the composition length so the rig keeps
  // working if the duration prop changes.
  const p = durationInFrames / 300;
  const dollyEnd = 90 * p;
  const orbitEnd = 210 * p;

  const radius = interpolate(
    frame,
    [0, dollyEnd, orbitEnd, durationInFrames],
    [12, 8.2, 7.8, 14.5],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );

  const orbit = interpolate(
    frame,
    [dollyEnd, orbitEnd],
    [0, (Math.PI / 4) * cameraSpeed],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );

  const height = interpolate(
    frame,
    [0, dollyEnd, orbitEnd, durationInFrames],
    [1.6, 0.4, 1.2, 2.4],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );

  camera.position.set(
    Math.sin(orbit) * radius,
    height,
    Math.cos(orbit) * radius,
  );
  camera.lookAt(0, 0, 0);
  camera.updateProjectionMatrix();

  return null;
};
