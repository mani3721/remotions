import { createContext, useContext } from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export const BASE = "#07090e";
export const SANS = '"Inter","SF Pro Display","Helvetica Neue",Helvetica,Arial,sans-serif';
export const MONO = '"SF Mono","JetBrains Mono",Menlo,Consolas,monospace';
export const SERIF = '"Georgia","Times New Roman",serif';

export const ease = Easing.inOut(Easing.cubic);

/** Clamped 0..1 progress between two frames using inOut cubic. */
export const prog = (frame: number, from: number, to: number): number =>
  interpolate(frame, [from, to], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  });

/** Hex (#rrggbb) + alpha -> rgba(). */
export const hexA = (hex: string, alpha: number): string => {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const n = parseInt(full, 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return `rgba(${r},${g},${b},${alpha})`;
};

/** Scene length in frames, provided by the timeline (Sequence doesn't change useVideoConfig). */
export const SceneDurationContext = createContext<number | null>(null);

/** Layout info — modules adapt to 16:9 and 9:16. */
export const useLayout = () => {
  const { width, height, durationInFrames, fps } = useVideoConfig();
  const sceneDur = useContext(SceneDurationContext);
  return { w: width, h: height, vertical: height > width, dur: sceneDur ?? durationInFrames, fps };
};

/** Standard spring (damping 26, stiffness 120) delayed by `delay` frames. */
export const useSpr = (delay = 0): number => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping: 26, stiffness: 120 } });
};

export type ModuleBaseProps = {
  accent: string;
};
