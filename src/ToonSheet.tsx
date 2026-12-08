import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Toon } from "./ToonCharacter";
import { TOON_BACKDROPS, type Expression } from "./toon";

const LOOKS: { e: Expression; stride?: number; wave?: number; hat?: boolean; lean?: number; label: string }[] = [
  { e: "neutral", label: "Front Neutral" },
  { e: "smug", label: "Smug Storyteller" },
  { e: "shock", label: "Wide Shock" },
  { e: "neutral", stride: 1, label: "Side Stride" },
  { e: "grin", wave: 0.7, hat: false, label: "Grin + Wave (Tuft)" },
  { e: "laugh", lean: -6, label: "Laugh + Lean" },
];

export const ToonSheet: React.FC = () => {
  const frame = useCurrentFrame();
  const W = 600;
  const H = 520;
  return (
    <AbsoluteFill style={{ background: "#f3ece0", fontFamily: "sans-serif" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <defs>
          {TOON_BACKDROPS.map((b, i) => (
            <linearGradient key={i} id={`bg${i}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={b.top} />
              <stop offset="1" stopColor={b.bottom} />
            </linearGradient>
          ))}
        </defs>
        {LOOKS.map((l, i) => {
          const px = 40 + (i % 3) * (W + 20);
          const py = 20 + Math.floor(i / 3) * (H + 20);
          const b = TOON_BACKDROPS[i];
          return (
            <g key={i} transform={`translate(${px} ${py})`}>
              <clipPath id={`c${i}`}><rect width={W} height={H} rx={18} /></clipPath>
              <g clipPath={`url(#c${i})`}>
                <rect width={W} height={H} fill={`url(#bg${i})`} />
                <rect y={H - 90} width={W} height={90} fill={b.floor} />
                <ellipse cx={W / 2} cy={H - 40} rx={80} ry={14} fill="#00000033" />
                <Toon
                  x={W / 2}
                  y={H - 40}
                  scale={0.95}
                  expression={l.e}
                  stride={l.stride}
                  wave={l.wave}
                  hat={l.hat}
                  lean={l.lean}
                  flutter={Math.sin(frame / 8 + i) * 8}
                />
              </g>
              <rect width={W} height={H} rx={18} fill="none" stroke="#1b1424" strokeWidth={3} />
              <rect x={10} y={10} width={W - 20} height={30} rx={6} fill="#2a1f2d" />
              <text x={22} y={31} fill="#fff" fontSize={18}>{`${i + 1}. ${l.label} (${b.name})`}</text>
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
