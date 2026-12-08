import React, { createContext, useContext } from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import type { CameraMove } from "./types";

type Cam = { scale: number; x: number; y: number };
const CamContext = createContext<Cam>({ scale: 1, x: 0, y: 0 });

const ease = Easing.inOut(Easing.cubic);

/** Smooth, never-bouncy camera. Pans/drifts keep a fixed 1.08 scale so edges never show. */
export const cameraAt = (move: CameraMove, progress: number): Cam => {
  const p = ease(Math.min(1, Math.max(0, progress)));
  switch (move) {
    case "zoom_in": return { scale: 1 + 0.08 * p, x: 0, y: 0 };
    case "zoom_in_slow": return { scale: 1 + 0.04 * p, x: 18 - 36 * p, y: 0 }; // 4% push with a gentle drift
    case "zoom_out": return { scale: 1.08 - 0.08 * p, x: 0, y: 0 };
    case "pan_left": return { scale: 1.08, x: 50 - 100 * p, y: 0 };
    case "pan_right": return { scale: 1.08, x: -50 + 100 * p, y: 0 };
    case "drift_up": return { scale: 1.08, x: 0, y: 40 - 80 * p };
    default: return { scale: 1, x: 0, y: 0 };
  }
};

/**
 * Multi-plane 2.5D camera. Wrap content in <Plane depth={0..1}>: the far background (small depth)
 * moves and scales less than foreground overlay elements (depth 1), which creates parallax.
 */
export const CameraRig2D: React.FC<{ move: CameraMove; frames: number; children: React.ReactNode }> = ({ move, frames, children }) => {
  const f = useCurrentFrame();
  const cam = cameraAt(move, interpolate(f, [0, Math.max(1, frames - 1)], [0, 1], { extrapolateRight: "clamp" }));
  return (
    <CamContext.Provider value={cam}>
      <AbsoluteFill style={{ overflow: "hidden" }}>{children}</AbsoluteFill>
    </CamContext.Provider>
  );
};

export const Plane: React.FC<{ depth: number; children: React.ReactNode }> = ({ depth, children }) => {
  const cam = useContext(CamContext);
  const s = 1 + (cam.scale - 1) * depth;
  return (
    <AbsoluteFill style={{ transform: `translate(${cam.x * depth}px, ${cam.y * depth}px) scale(${s})`, transformOrigin: "50% 50%" }}>
      {children}
    </AbsoluteFill>
  );
};
