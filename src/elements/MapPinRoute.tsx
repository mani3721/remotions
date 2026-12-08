import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp, easeInOut, ElementBase, FONT } from "./common";

export type MapPinRouteProps = ElementBase & {
  points?: { x: number; y: number; label?: string }[]; // canvas coordinates (1920x1080)
  color?: string;
  routeFrames?: number;
};

const DEFAULT_POINTS = [
  { x: 520, y: 700, label: "START" },
  { x: 960, y: 480, label: "" },
  { x: 1400, y: 640, label: "DEAL" },
];

/** A dashed route draws between map pins; each pin settles in with a heavily damped spring (no bounce). */
export const MapPinRoute: React.FC<MapPinRouteProps> = ({ points = DEFAULT_POINTS, color = "#c7362b", routeFrames = 60 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = easeInOut(interpolate(f, [8, 8 + routeFrames], [0, 1], clamp));
  const d = points
    .map((q, i) => {
      if (i === 0) return `M${q.x} ${q.y}`;
      const a = points[i - 1];
      const cx = (a.x + q.x) / 2;
      const cy = Math.min(a.y, q.y) - 90;
      return `Q${cx} ${cy} ${q.x} ${q.y}`;
    })
    .join(" ");
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <path d={d} fill="none" stroke="#141414" strokeWidth={11} strokeLinecap="round" opacity={0.35} pathLength={1} strokeDasharray="0.012 0.02" strokeDashoffset={1 - p} />
      <path d={d} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={`${p} 2`} />
      {points.map((q, i) => {
        const s = spring({ frame: f - i * Math.round(routeFrames / Math.max(1, points.length - 1)) * 0.9, fps, config: { damping: 26, stiffness: 120 } });
        return (
          <g key={i} transform={`translate(${q.x} ${q.y - (1 - s) * 40}) scale(${s})`} opacity={s}>
            <ellipse cx={0} cy={4} rx={20} ry={6} fill="#000" opacity={0.3} />
            <path d="M0 0 C-30 -34 -34 -62 0 -80 C34 -62 30 -34 0 0 Z" fill={color} stroke="#141414" strokeWidth={5} strokeLinejoin="round" />
            <circle cx={0} cy={-52} r={10} fill="#fffaf0" stroke="#141414" strokeWidth={3} />
            {q.label ? (
              <text y={26} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill="#fffaf0" stroke="#141414" strokeWidth={5} paintOrder="stroke" letterSpacing={2}>
                {q.label}
              </text>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
};
