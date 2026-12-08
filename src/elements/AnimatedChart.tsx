import React from "react";
import { clamp, easeInOut, ElementBase, FONT, useProgress } from "./common";
import { interpolate, useCurrentFrame } from "remotion";

export type AnimatedChartProps = ElementBase & {
  variant?: "line" | "bars";
  color?: string;
  points: number[]; // raw values; scaled to the chart height
  label?: string;
  width?: number;
  height?: number;
  drawFrames?: number;
};

/** Self-drawing SVG trend line or rising bar chart on a paper card. */
export const AnimatedChart: React.FC<AnimatedChartProps> = ({ variant = "line", color = "#2a5fc4", points, label, x = 960, y = 540, width = 520, height = 300, drawFrames = 50 }) => {
  const f = useCurrentFrame();
  const p = useProgress(drawFrames);
  const pad = 36;
  const w = width - pad * 2;
  const h = height - pad * 2 - (label ? 34 : 0);
  const max = Math.max(...points, 1);
  const min = Math.min(...points, 0);
  const pts = points.map((v, i) => ({
    x: pad + (points.length === 1 ? 0 : (i / (points.length - 1)) * w),
    y: pad + h - ((v - min) / (max - min || 1)) * h,
  }));
  const d = pts.map((q, i) => `${i === 0 ? "M" : "L"}${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join(" ");
  let len = 0;
  for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
  return (
    <svg style={{ position: "absolute", left: x - width / 2, top: y - height / 2, overflow: "visible" }} width={width} height={height}>
      <rect x={0} y={0} width={width} height={height} rx={18} fill="#fffaf0" stroke="#141414" strokeWidth={5} />
      <line x1={pad} y1={pad + h} x2={pad + w} y2={pad + h} stroke="#141414" strokeWidth={4} strokeLinecap="round" />
      {variant === "line" ? (
        <>
          <path d={d} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} />
          {pts.map((q, i) => {
            const t = interpolate(p, [i / pts.length, Math.min(1, (i + 1) / pts.length)], [0, 1], clamp);
            return <circle key={i} cx={q.x} cy={q.y} r={7 * t} fill={color} stroke="#141414" strokeWidth={2.5} />;
          })}
        </>
      ) : (
        pts.map((q, i) => {
          const bw = (w / points.length) * 0.62;
          const t = easeInOut(interpolate(f, [i * 5, i * 5 + drawFrames * 0.6], [0, 1], clamp));
          const bh = (pad + h - q.y) * t;
          return <rect key={i} x={q.x - bw / 2} y={pad + h - bh} width={bw} height={bh} rx={5} fill={color} stroke="#141414" strokeWidth={3} />;
        })
      )}
      {label ? (
        <text x={width / 2} y={height - 16} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={26} fill="#141414" letterSpacing={2}>
          {label}
        </text>
      ) : null}
    </svg>
  );
};
