import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";

export const INK = "#2b2118"; // thick dark-brown ink
export const PAPER = "#f4efe6"; // warm paper

export type CharacterPlacement = {
  x?: number; // feet position on the 1920x1080 canvas
  y?: number;
  scale?: number;
  flipX?: boolean;
};

/** Live animation state handed to an archetype's drawing function. All values are smooth except the stop-motion step. */
export type CharacterState = {
  frame: number; // 15fps stop-motion frame (Math.floor(frame / 2) * 2)
  breathe: number; // px, chest/shoulder rise
  nod: number; // degrees, smooth head nod
  blink: number; // 1 = eyes open, ~0.1 = closed
  gesture: number; // 0..1 eased raise of the gesturing arm
};

export type Gesture = "idle" | "point" | "wave";

/**
 * Shared character rig. Draws a grounded contact shadow, applies 15fps stop-motion breathing,
 * eye blinks and a smooth head nod, then calls `children` with that state. The local origin (0,0)
 * is the character's feet, so `x/y/scale/flipX` position it on the canvas.
 */
export const CharacterBase: React.FC<
  CharacterPlacement & { gesture?: Gesture; seed?: number; width?: number; height?: number; children: (s: CharacterState) => React.ReactNode }
> = ({ x = 960, y = 940, scale = 1, flipX = false, gesture = "idle", seed = 0, width = 420, height = 520, children }) => {
  const f = useCurrentFrame();
  const sf = Math.floor(f / 2) * 2; // 15fps stop-motion look
  const breathe = Math.sin(sf / 18) * 3;
  const nod = Math.pow(Math.max(0, Math.sin(f / 52 + seed)), 2) * 4; // slow, smooth
  const blinkPhase = (Math.floor(sf / 2) + seed * 7) % 70;
  const blink = blinkPhase < 2 ? 0.1 : 1;
  const raise = gesture === "idle" ? 0 : Easing.inOut(Easing.cubic)(interpolate(f, [8, 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const wave = gesture === "wave" ? Math.sin(sf / 5) * 10 * raise : 0;
  const state: CharacterState = { frame: sf, breathe, nod, blink, gesture: raise };
  return (
    <svg
      width={width}
      height={height}
      viewBox={`${-width / 2} ${-height + 40} ${width} ${height}`}
      style={{ position: "absolute", left: x - width / 2, top: y - (height - 40), overflow: "visible", transform: `scale(${flipX ? -scale : scale}, ${scale})`, transformOrigin: `50% ${height - 40}px` }}
    >
      {/* grounded contact shadow */}
      <ellipse cx={0} cy={6} rx={78 - breathe * 2} ry={13} fill="#000" opacity={0.28} />
      <ellipse cx={0} cy={6} rx={46} ry={7} fill="#000" opacity={0.22} />
      <g transform={`rotate(${wave} 0 -150)`} data-gesture-wave={wave}>
        {children(state)}
      </g>
    </svg>
  );
};

/** Hand-inked circle: a deterministic slightly wobbly outline. */
export const wobbleCircle = (r: number, seed = 1) => {
  const N = 30;
  const pts = Array.from({ length: N }, (_, i) => {
    const a = (i / N) * Math.PI * 2;
    const rr = r + Math.sin(i * 2.1 + seed) * 0.9 + Math.sin(i * 3.7 + seed * 2) * 0.6;
    return `${i === 0 ? "M" : "L"}${(Math.cos(a) * rr).toFixed(1)} ${(Math.sin(a) * rr).toFixed(1)}`;
  });
  return pts.join(" ") + " Z";
};

/** Head: paper circle, thick ink outline, blinking dot eyes, calm brows and a small smile. */
export const Head: React.FC<{ state: CharacterState; y?: number; children?: React.ReactNode }> = ({ state, y = -262, children }) => (
  <g transform={`translate(0 ${y + state.breathe * 0.6}) rotate(${state.nod})`}>
    <path d={wobbleCircle(36)} fill={PAPER} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <g transform={`scale(1 ${state.blink})`}>
      <circle cx={-12} cy={2} r={3.4} fill={INK} />
      <circle cx={12} cy={2} r={3.4} fill={INK} />
    </g>
    <path d="M-17 -10 Q-12 -14 -7 -10 M7 -10 Q12 -14 17 -10" fill="none" stroke={INK} strokeWidth={2.6} strokeLinecap="round" />
    <path d="M-9 17 Q0 23 9 17" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
    {children}
  </g>
);

export const Limb: React.FC<{ x1: number; y1: number; x2: number; y2: number; w?: number }> = ({ x1, y1, x2, y2, w = 7 }) => (
  <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={INK} strokeWidth={w} strokeLinecap="round" />
);

/** Gesturing arm (right side): rests along the body, raises to point/wave. */
export const GestureArm: React.FC<{ state: CharacterState; shoulderY: number; mode: Gesture; sleeve?: string }> = ({ state, shoulderY, mode, sleeve }) => {
  const sy = shoulderY + state.breathe;
  const rest = { x: 34, y: sy + 70 };
  const up = mode === "wave" ? { x: 58, y: sy - 58 } : { x: 92, y: sy - 8 };
  const hx = rest.x + (up.x - rest.x) * state.gesture;
  const hy = rest.y + (up.y - rest.y) * state.gesture;
  return (
    <g>
      <Limb x1={24} y1={sy} x2={hx} y2={hy} w={sleeve ? 10 : 7} />
      {sleeve ? <line x1={24} y1={sy} x2={(24 + hx) / 2 + 2} y2={(sy + hy) / 2} stroke={sleeve} strokeWidth={6} strokeLinecap="round" /> : null}
      <circle cx={hx} cy={hy} r={8} fill={INK} />
    </g>
  );
};
