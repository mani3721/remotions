import React from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, spring, useCurrentFrame, useVideoConfig } from "remotion";

export const FONT = "'Comic Sans MS', 'Trebuchet MS', Arial, sans-serif";
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const easeInOut = Easing.inOut(Easing.cubic);

/** Props every element accepts (position on the 1920x1080 canvas). */
export type ElementBase = { x?: number; y?: number };

/** Local progress 0..1 of a self-drawing animation starting at frame 0 of the element. */
export const useProgress = (durationFrames: number) => {
  const f = useCurrentFrame();
  return easeInOut(interpolate(f, [0, durationFrames], [0, 1], clamp));
};

/**
 * Places an element/character at `at` frames (relative to its clip) with a smooth spring entrance and,
 * when `duration` is given, fades it out over the last 10 frames.
 */
export const ElementSlot: React.FC<{ at: number; duration?: number; children: React.ReactNode }> = ({ at, duration, children }) => {
  const Inner: React.FC = () => {
    const f = useCurrentFrame();
    const { fps } = useVideoConfig();
    // high-damping entrance: settles smoothly, never overshoots
    const enter = spring({ frame: f, fps, config: { damping: 26, stiffness: 120 } });
    const fadeOut = duration ? interpolate(f, [duration - 10, duration], [1, 0], clamp) : 1;
    return <AbsoluteFill style={{ opacity: enter * fadeOut, transform: `translateY(${(1 - enter) * 16}px)` }}>{children}</AbsoluteFill>;
  };
  return (
    <Sequence from={at} durationInFrames={duration ?? Infinity} layout="none">
      <Inner />
    </Sequence>
  );
};
