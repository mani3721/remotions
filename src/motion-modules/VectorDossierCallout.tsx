import React from "react";
import { AbsoluteFill, interpolate, random, useCurrentFrame } from "remotion";
import { BASE, hexA, MONO, ModuleBaseProps, prog, SANS, useLayout, useSpr } from "./shared";

export type VectorDossierCalloutProps = ModuleBaseProps & {
  subject: string;
  status: string;
  date: string;
};

type Kind = "hood" | "suit";

/** One silhouette in local units: head radius 1, shoulders at y≈2.4, body extends down. */
const Person: React.FC<{ x: number; y: number; s: number; kind: Kind; fill: string; stroke?: string; sw?: number }> = ({
  x, y, s, kind, fill, stroke, sw,
}) => (
  <g transform={`translate(${x},${y}) scale(${s})`} fill={fill} stroke={stroke} strokeWidth={sw}>
    {kind === "hood" ? (
      <>
        <path d="M-1.55 1.5 C-1.9 -1.4 -1 -2.3 0 -2.3 C1 -2.3 1.9 -1.4 1.55 1.5 C0.8 1.9 -0.8 1.9 -1.55 1.5 Z" />
        <path d="M-3.2 40 L-3.1 4.6 C-3 2.4 -1.8 1.7 0 1.7 C1.8 1.7 3 2.4 3.1 4.6 L3.2 40 Z" />
      </>
    ) : (
      <>
        <circle cx={0} cy={-0.3} r={1.05} />
        <rect x={-0.4} y={0.5} width={0.8} height={1.1} />
        <path d="M-3.4 40 L-3.3 4.4 C-3.2 2.5 -1.9 1.7 0 1.7 C1.9 1.7 3.2 2.5 3.3 4.4 L3.4 40 Z" />
      </>
    )}
  </g>
);

const Row: React.FC<{ label: string; value: string; index: number; color: string }> = ({ label, value, index, color }) => {
  const rs = useSpr(80 + index * 8);
  return (
    <div style={{ opacity: rs, transform: `translateX(${(1 - rs) * 30}px)`, display: "flex", justifyContent: "space-between", alignItems: "baseline", padding: "12px 0", borderBottom: index < 2 ? "1px solid rgba(255,255,255,0.1)" : "none" }}>
      <span style={{ fontFamily: MONO, fontSize: 20, letterSpacing: 3, color: "#9ca3af" }}>{label}</span>
      <span style={{ fontSize: 34, fontWeight: 800, color }}>{value}</span>
    </div>
  );
};

export const VectorDossierCallout: React.FC<VectorDossierCalloutProps> = ({ accent, subject, status, date }) => {
  const frame = useCurrentFrame();
  const { w, h, vertical } = useLayout();

  const camPush = interpolate(prog(frame, 0, 150), [0, 1], [1.0, 1.07]);
  const pulse = 0.65 + 0.35 * Math.sin(frame / 9);

  // subject placement
  const sx = vertical ? w * 0.5 : w * 0.37;
  const sy = vertical ? h * 0.6 : h * 0.62;
  const sScale = vertical ? 46 : 38;

  const crowd = (count: number, seed: string, yBase: number, scale: number, fill: string, spread: number, xOff: number) =>
    Array.from({ length: count }).map((_, i) => {
      const t = (i + 0.5) / count;
      const jitter = (random(`${seed}x${i}`) - 0.5) * (spread / count) * 0.9;
      const x = xOff + t * spread + jitter;
      const y = yBase + (random(`${seed}y${i}`) - 0.5) * scale * 0.9;
      const sc = scale * (0.88 + random(`${seed}s${i}`) * 0.26);
      const kind: Kind = random(`${seed}k${i}`) > 0.5 ? "hood" : "suit";
      return <Person key={`${seed}${i}`} x={x} y={y} s={sc} kind={kind} fill={fill} />;
    });

  // bracket geometry around the subject head/shoulders
  const bw = sScale * 8.2;
  const bh = sScale * 8.8;
  const bx = sx - bw / 2;
  const by = sy - sScale * 3.2;
  const len = sScale * 1.9;
  const lock = prog(frame, 22, 56);
  const lockScale = 1 + (1 - lock) * 0.35;
  const corners = [
    `M${bx} ${by + len} L${bx} ${by} L${bx + len} ${by}`,
    `M${bx + bw - len} ${by} L${bx + bw} ${by} L${bx + bw} ${by + len}`,
    `M${bx + bw} ${by + bh - len} L${bx + bw} ${by + bh} L${bx + bw - len} ${by + bh}`,
    `M${bx + len} ${by + bh} L${bx} ${by + bh} L${bx} ${by + bh - len}`,
  ];

  // card
  const cardW = vertical ? 800 : 620;
  const cardX = vertical ? (w - cardW) / 2 : w * 0.62;
  const cardY = vertical ? h * 0.1 : h * 0.14;
  const cardH = vertical ? 420 : 400;
  const leaderFrom = vertical ? { x: sx, y: by } : { x: bx + bw, y: by + 10 };
  const leaderTo = vertical ? { x: sx, y: cardY + cardH } : { x: cardX, y: cardY + cardH * 0.5 };
  const mid = vertical ? { x: sx, y: leaderFrom.y } : { x: leaderFrom.x + (leaderTo.x - leaderFrom.x) * 0.45, y: leaderTo.y };
  const leaderPath = vertical
    ? `M${leaderFrom.x} ${leaderFrom.y} L${leaderTo.x} ${leaderTo.y}`
    : `M${leaderFrom.x} ${leaderFrom.y} L${mid.x} ${leaderTo.y} L${leaderTo.x} ${leaderTo.y}`;
  const leader = prog(frame, 52, 80);
  const cardS = useSpr(70);

  const rows: [string, string][] = [
    ["SUBJECT", subject],
    ["STATUS", status],
    ["DATE", date],
  ];

  return (
    <AbsoluteFill style={{ background: BASE, overflow: "hidden" }}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg,#0d1220 0%,#080b12 70%,#05070b 100%)" }} />
      <AbsoluteFill style={{ transform: `scale(${camPush})`, transformOrigin: `${sx}px ${sy}px` }}>
        {/* crimson radial glow behind subject */}
        <div
          style={{
            position: "absolute",
            left: sx - 700,
            top: sy - 760,
            width: 1400,
            height: 1400,
            background: `radial-gradient(circle, ${hexA("#ef4444", 0.55 * pulse)} 0%, ${hexA("#ef4444", 0.18)} 28%, rgba(239,68,68,0) 62%)`,
          }}
        />
        <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <filter id="softBlur"><feGaussianBlur stdDeviation="3" /></filter>
            <filter id="softBlur2"><feGaussianBlur stdDeviation="1.4" /></filter>
          </defs>
          {/* back row */}
          <g filter="url(#softBlur)">{crowd(vertical ? 9 : 17, "b", h * 0.5, vertical ? 26 : 22, "#1a2233", w * 1.1, -w * 0.05)}</g>
          {/* mid row */}
          <g filter="url(#softBlur2)">{crowd(vertical ? 6 : 11, "m", h * 0.58, vertical ? 36 : 30, "#0d121c", w * 1.1, -w * 0.05)}</g>
          {/* central subject with rim light */}
          <Person x={sx} y={sy} s={sScale} kind="hood" fill="#04060a" stroke={hexA("#ef4444", 0.85)} sw={0.08} />
          {/* front row */}
          {crowd(vertical ? 4 : 7, "f", h * 0.78, vertical ? 62 : 52, "#030408", w * 1.2, -w * 0.1)}
          {/* target bracket */}
          <g transform={`translate(${sx} ${by + bh / 2}) scale(${lockScale}) translate(${-sx} ${-(by + bh / 2)})`} opacity={lock}>
            {corners.map((d, i) => (
              <path
                key={i}
                d={d}
                pathLength={1}
                strokeDasharray={1}
                strokeDashoffset={1 - lock}
                fill="none"
                stroke="#ef4444"
                strokeWidth={6}
                strokeLinecap="square"
                style={{ filter: "drop-shadow(0 0 10px #ef4444)" }}
              />
            ))}
            <circle cx={sx} cy={by + bh / 2} r={5} fill="#ef4444" opacity={0.5 + 0.5 * pulse} />
          </g>
          {/* leader line */}
          <path
            d={leaderPath}
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - leader}
            fill="none"
            stroke="#ef4444"
            strokeWidth={3}
            style={{ filter: "drop-shadow(0 0 8px #ef4444)" }}
          />
        </svg>
      </AbsoluteFill>

      {/* glass dossier card */}
      <div
        style={{
          position: "absolute",
          left: cardX,
          top: cardY,
          width: cardW,
          height: cardH,
          opacity: cardS,
          transform: `translateY(${(1 - cardS) * 36}px) scale(${0.96 + 0.04 * cardS})`,
          borderRadius: 26,
          padding: "30px 38px",
          background: "linear-gradient(135deg, rgba(255,255,255,0.14), rgba(255,255,255,0.04))",
          border: "1.5px solid rgba(255,255,255,0.22)",
          boxShadow: `0 30px 80px rgba(0,0,0,0.6), 0 0 60px ${hexA("#ef4444", 0.25)}, inset 0 1px 0 rgba(255,255,255,0.25)`,
          backdropFilter: "blur(22px)",
          WebkitBackdropFilter: "blur(22px)",
          fontFamily: SANS,
          boxSizing: "border-box",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: MONO, fontSize: 20, letterSpacing: 4, color: "#ef4444", fontWeight: 800 }}>
          <span style={{ width: 12, height: 12, borderRadius: 12, background: "#ef4444", boxShadow: "0 0 14px #ef4444", opacity: 0.5 + 0.5 * pulse }} />
          CLASSIFIED DOSSIER
        </div>
        <div style={{ height: 1.5, background: "rgba(255,255,255,0.18)", margin: "18px 0 14px" }} />
        {rows.map(([k, v], i) => (
          <Row key={k} label={k} value={v} index={i} color={i === 1 ? accent : "#f9fafb"} />
        ))}
      </div>
    </AbsoluteFill>
  );
};
