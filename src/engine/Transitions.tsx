import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import type { TransitionKind } from "./types";

const ease = Easing.inOut(Easing.cubic);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Wraps a clip: fades/wipes it in over `lead` frames. "native" and "cut" leave the clip untouched. */
export const ClipTransition: React.FC<{ kind: TransitionKind; lead: number; children: React.ReactNode }> = ({ kind, lead, children }) => {
  const f = useCurrentFrame();
  if (kind === "native" || kind === "cut" || lead <= 0) return <AbsoluteFill>{children}</AbsoluteFill>;
  const p = ease(interpolate(f, [0, lead], [0, 1], clamp));
  if (kind === "crossfade") return <AbsoluteFill style={{ opacity: p }}>{children}</AbsoluteFill>;
  // soft directional wipe: reveal with a feathered edge
  const dir = kind === "wipe_left" ? 1 : -1; // wipe_left: reveals from the right edge towards the left
  const inset = (1 - p) * 100;
  const clip = dir === 1 ? `inset(0 0 0 ${inset}%)` : `inset(0 ${inset}% 0 0)`;
  return <AbsoluteFill style={{ clipPath: clip, opacity: interpolate(p, [0, 0.3], [0, 1], clamp) }}>{children}</AbsoluteFill>;
};

/** Matte-black title break between acts. Fades in and out; no shake, no bounce. */
export const ChapterCard: React.FC<{ title: string; subtitle?: string; accent?: string }> = ({ title, subtitle, accent = "#e8792b" }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const fade = interpolate(f, [0, 18, durationInFrames - 18, durationInFrames], [0, 1, 1, 0], clamp);
  const lineW = interpolate(f, [8, 40], [0, 360], { ...clamp, easing: ease });
  return (
    <AbsoluteFill style={{ backgroundColor: "#07090d", justifyContent: "center", alignItems: "center", opacity: fade }}>
      <div style={{ color: "#f4efe3", fontFamily: "'Georgia', serif", fontSize: 92, letterSpacing: 6, textTransform: "uppercase", textAlign: "center" }}>{title}</div>
      <div style={{ width: lineW, height: 4, background: accent, margin: "28px 0" }} />
      {subtitle ? <div style={{ color: "#b9b4a6", fontFamily: "Arial, sans-serif", fontSize: 38, letterSpacing: 4 }}>{subtitle}</div> : null}
    </AbsoluteFill>
  );
};
