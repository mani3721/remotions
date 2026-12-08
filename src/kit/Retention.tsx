import React from "react";
import { Easing, interpolate } from "remotion";

/**
 * Shared retention helpers for the Intel vs AMD visuals.
 * All motion is a pure function of the frame (no randomness, no useFrame).
 */
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export type CamMove = "push" | "pull" | "panL" | "panR";

/**
 * Camera for the whole scene group. Always >= 1.0 scale so a pan/zoom never
 * exposes the edge. Apply as: translate(cx cy) scale(s) translate(-cx -cy) translate(x 0).
 */
export const cameraFor = (move: CamMove, f: number, total: number, base = 1) => {
  const p = interpolate(f, [0, total], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  switch (move) {
    case "push": return { scale: base * (1 + 0.05 * p), x: 0 };
    case "pull": return { scale: base * (1.08 - 0.08 * p), x: 0 };
    case "panR": return { scale: base * 1.08, x: 40 - 80 * p }; // content moves left
    case "panL": return { scale: base * 1.08, x: -40 + 80 * p }; // content moves right
  }
};

/**
 * Parallax offset in px for a layer. depth 0 = far background, 1 = foreground.
 * Foreground travels ~`amp` px over the shot, the background a fraction of it,
 * so the rates differ visibly. `dir` = -1 moves opposite to the camera pan.
 */
export const parallaxX = (f: number, total: number, depth: number, amp = 56) =>
  interpolate(f, [0, total], [-amp / 2, amp / 2], { ...clamp, easing: Easing.inOut(Easing.sin) }) * (0.15 + 0.85 * depth);

/** Animated number counter + label that pops in at frame `at`. */
export const CounterPop: React.FC<{ f: number; at: number; x: number; y: number; to: number; prefix?: string; suffix?: string; label?: string; color?: string; dur?: number }> = ({
  f, at, x, y, to, prefix = "", suffix = "", label, color = "#2a5fc4", dur = 36,
}) => {
  const s = interpolate(f, [at, at + 10], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });
  const v = Math.round(interpolate(f, [at + 4, at + 4 + dur], [0, to], { ...clamp, easing: Easing.out(Easing.cubic) }));
  if (f < at) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-130} y={-48} width={260} height={label ? 108 : 78} rx={16} fill="#fff" stroke="#141414" strokeWidth={5} />
      <text y={14} textAnchor="middle" fontFamily="Arial Black, Helvetica, sans-serif" fontSize={52} fill={color}>
        {prefix}{v.toLocaleString("en-US")}{suffix}
      </text>
      {label && (
        <text y={46} textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontWeight={700} fontSize={20} fill="#141414" letterSpacing={2}>
          {label}
        </text>
      )}
    </g>
  );
};

/** Small animated bar chart whose bars grow one after another from frame `at`. */
export const MiniBars: React.FC<{ f: number; at: number; x: number; y: number; values: number[]; colors?: [string, string] }> = ({
  f, at, x, y, values, colors = ["#2a5fc4", "#e8792b"],
}) => {
  const pop = interpolate(f, [at, at + 8], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });
  if (f < at) return null;
  const max = Math.max(...values);
  return (
    <g transform={`translate(${x} ${y}) scale(${pop})`}>
      <rect x={-22} y={-170} width={values.length * 48 + 22} height={196} rx={14} fill="#fff" stroke="#141414" strokeWidth={5} />
      {values.map((v, i) => {
        const h = interpolate(f, [at + 6 + i * 8, at + 24 + i * 8], [0, (v / max) * 130], { ...clamp, easing: Easing.out(Easing.cubic) });
        return <rect key={i} x={i * 48} y={-12 - h} width={34} height={h} rx={4} fill={colors[i % 2]} stroke="#141414" strokeWidth={3} />;
      })}
      <line x1={-10} y1={-12} x2={values.length * 48 - 4} y2={-12} stroke="#141414" strokeWidth={4} />
    </g>
  );
};

/** A badge/prop that pops in with overshoot and a tiny wobble at frame `at`. */
export const PropPop: React.FC<{ f: number; at: number; x: number; y: number; children: React.ReactNode }> = ({ f, at, x, y, children }) => {
  if (f < at) return null;
  const s = interpolate(f, [at, at + 12], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2.4)) });
  const r = Math.sin((f - at) / 3) * interpolate(f, [at, at + 24], [8, 0], clamp);
  return <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>{children}</g>;
};

/** Brief impact shake for a group: returns px offset, strongest at `at`. */
export const impactShake = (f: number, at: number, mag = 10) => {
  const t = f - at;
  if (t < 0 || t > 14) return { x: 0, y: 0 };
  const d = 1 - t / 14;
  return { x: Math.sin(t * 2.3) * mag * d, y: Math.cos(t * 3.1) * mag * 0.6 * d };
};
