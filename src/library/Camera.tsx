import { noise2D } from "@remotion/noise";
import { createContext, useContext } from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import type { CameraMove } from "./types";
import { clamp } from "./util";

type CameraState = { x: number; y: number; focus: number };
const CameraContext = createContext<CameraState>({ x: 0, y: 0, focus: 0 });

/**
 * Parallax layer. depth 0 = infinitely far (static), 1 = subject plane, >1 = foreground.
 * During rackFocus, layers behind the subject plane blur.
 */
export const Layer: React.FC<{ depth: number; children: React.ReactNode }> = ({
  depth,
  children,
}) => {
  const { x, y, focus } = useContext(CameraContext);
  const blur = focus * Math.max(0, 1 - depth) * 12;
  return (
    <AbsoluteFill
      style={{
        transform: `translate(${x * depth}px, ${y * depth}px)`,
        filter: blur > 0.05 ? `blur(${blur}px)` : undefined,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

export const Camera: React.FC<{
  move: CameraMove;
  duration: number;
  children: React.ReactNode;
}> = ({ move, duration, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = interpolate(frame, [0, duration], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });

  let zoom = 1.04;
  let x = 0; // parallax offset at depth 1
  let y = 0;
  let sx = 0; // whole-frame shake offset
  let sy = 0;
  let rot = 0;
  let blur = 0;
  let focus = 0;

  switch (move) {
    case "pushIn":
      zoom = interpolate(p, [0, 1], [1.02, 1.12]);
      break;
    case "pullOut":
      zoom = interpolate(p, [0, 1], [1.16, 1.02]);
      break;
    case "pan":
      x = interpolate(p, [0, 1], [90, -90]);
      zoom = 1.08;
      break;
    case "whipPan": {
      const w = interpolate(frame, [0, 10], [1, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
      x = w * 700 + interpolate(p, [0, 1], [0, -40]);
      blur = w * 14;
      zoom = 1.06;
      break;
    }
    case "punchIn": {
      const s = spring({ frame: frame - 4, fps, config: { damping: 12, stiffness: 180 } });
      zoom = 1.02 + s * 0.14 + p * 0.03;
      break;
    }
    case "shake": {
      const amt = interpolate(frame, [0, 3, 22], [0, 1, 0], clamp);
      sx = noise2D("shake-x", frame * 0.9, 0) * 42 * amt;
      sy = noise2D("shake-y", frame * 0.9, 0) * 30 * amt;
      rot = noise2D("shake-r", frame * 0.9, 0) * 1.6 * amt;
      zoom = interpolate(frame, [0, 5, duration], [1.16, 1.08, 1.05], clamp);
      break;
    }
    case "tilt":
      y = interpolate(p, [0, 1], [-70, 50]);
      rot = interpolate(p, [0, 1], [-1, 1]);
      zoom = 1.1;
      break;
    case "rackFocus":
      focus = interpolate(frame, [duration * 0.15, duration * 0.55], [0, 1], {
        ...clamp,
        easing: Easing.inOut(Easing.quad),
      });
      zoom = interpolate(p, [0, 1], [1.04, 1.09]);
      break;
  }

  // Constant subtle handheld drift
  const t = frame / fps;
  const hx = noise2D("hand-x", t * 0.35, 0) * 10;
  const hy = noise2D("hand-y", t * 0.35, 0) * 7;
  const hr = noise2D("hand-r", t * 0.25, 0) * 0.35;

  return (
    <CameraContext.Provider value={{ x, y, focus }}>
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <AbsoluteFill
          style={{
            transform: `translate(${hx + sx}px, ${hy + sy}px) rotate(${rot + hr}deg) scale(${zoom})`,
            filter: blur > 0.05 ? `blur(${blur}px)` : undefined,
          }}
        >
          {children}
        </AbsoluteFill>
      </AbsoluteFill>
    </CameraContext.Provider>
  );
};
