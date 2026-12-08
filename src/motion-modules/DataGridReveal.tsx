import React from "react";
import { AbsoluteFill, interpolate, random, useCurrentFrame } from "remotion";
import { BASE, hexA, MONO, ModuleBaseProps, prog, SANS, useLayout, useSpr } from "./shared";

export type DataGridRevealProps = ModuleBaseProps & {
  metric: string;
  metricLabel: string;
};

const HUES = ["#38bdf8", "#a78bfa", "#f472b6", "#fb923c", "#4ade80", "#facc15", "#ef4444"];

const Card: React.FC<{ delay: number; color: string; seed: number; wPx: number; hPx: number }> = ({ delay, color, seed, wPx, hPx }) => {
  const frame = useCurrentFrame();
  const s = useSpr(delay);
  const bars = Array.from({ length: 6 }).map((_, i) => 0.25 + random(`bar${seed}-${i}`) * 0.7);
  const wob = Math.sin((frame + seed * 7) / 20) * 2;
  return (
    <div
      style={{
        width: wPx,
        height: hPx,
        opacity: Math.min(1, s * 1.4),
        transform: `translateZ(${(1 - s) * -700 + wob}px) scale(${0.85 + 0.15 * s})`,
        borderRadius: 18,
        background: `linear-gradient(150deg, ${hexA(color, 0.28)}, rgba(14,18,28,0.92))`,
        border: `1.5px solid ${hexA(color, 0.7)}`,
        boxShadow: `0 0 34px ${hexA(color, 0.35)}, inset 0 1px 0 rgba(255,255,255,0.15)`,
        padding: 14,
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        gap: 10,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{ width: 0, height: 0, borderTop: "7px solid transparent", borderBottom: "7px solid transparent", borderLeft: `12px solid ${color}` }} />
        <div style={{ height: 8, flex: 1, borderRadius: 4, background: "rgba(255,255,255,0.35)" }} />
      </div>
      <div style={{ flex: 1, display: "flex", alignItems: "flex-end", gap: 6 }}>
        {bars.map((b, i) => (
          <div key={i} style={{ flex: 1, height: `${b * 100}%`, borderRadius: 3, background: color, opacity: 0.55 + 0.4 * b }} />
        ))}
      </div>
      <div style={{ fontFamily: MONO, fontSize: 13, letterSpacing: 2, color: hexA(color, 0.95) }}>FILE_{String(100 + seed)}</div>
    </div>
  );
};

/** Split "$93.9B" / "90+ FILES" into prefix, number, suffix for a count-up. */
const parseMetric = (m: string) => {
  const match = m.match(/^([^\d]*)(\d+(?:\.\d+)?)(.*)$/);
  if (!match) return { prefix: "", value: 0, decimals: 0, suffix: m, plain: true };
  const dec = match[2].includes(".") ? match[2].split(".")[1].length : 0;
  return { prefix: match[1], value: parseFloat(match[2]), decimals: dec, suffix: match[3], plain: false };
};

export const DataGridReveal: React.FC<DataGridRevealProps> = ({ accent, metric, metricLabel }) => {
  const frame = useCurrentFrame();
  const { w, h, vertical } = useLayout();

  const cols = vertical ? 4 : 7;
  const rows = vertical ? 8 : 4;
  const cw = vertical ? 215 : 235;
  const ch = vertical ? 150 : 160;
  const gap = 22;
  const gw = cols * cw + (cols - 1) * gap;
  const gh = rows * ch + (rows - 1) * gap;

  const camP = prog(frame, 0, 160);
  const rotY = interpolate(camP, [0, 1], [-26, -18]);
  const rotX = interpolate(camP, [0, 1], [22, 16]);
  const scale = interpolate(camP, [0, 1], [vertical ? 0.88 : 0.82, vertical ? 0.95 : 0.9]);

  const callP = prog(frame, 78, 108);
  const dim = interpolate(callP, [0, 1], [1, 0.4]);
  const m = parseMetric(metric);
  const count = prog(frame, 80, 125);
  const shown = m.plain ? "" : (m.value * count).toFixed(m.decimals);

  return (
    <AbsoluteFill style={{ background: BASE, overflow: "hidden" }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 55%, ${hexA(accent, 0.2)} 0%, rgba(7,9,14,0) 62%), linear-gradient(180deg,#0a0e17,#07090e)` }} />
      <AbsoluteFill style={{ perspective: 1500, opacity: dim, filter: `blur(${(1 - dim) * 3.5}px)` }}>
        <div
          style={{
            position: "absolute",
            left: (w - gw) / 2,
            top: (h - gh) / 2,
            width: gw,
            height: gh,
            transformStyle: "preserve-3d",
            transform: `scale(${scale}) rotateX(${rotX}deg) rotateY(${rotY}deg) rotateZ(-2deg)`,
            display: "grid",
            gridTemplateColumns: `repeat(${cols}, ${cw}px)`,
            gridTemplateRows: `repeat(${rows}, ${ch}px)`,
            gap,
          }}
        >
          {Array.from({ length: cols * rows }).map((_, i) => {
            const c = i % cols;
            const r = Math.floor(i / cols);
            return <Card key={i} delay={4 + (c + r) * 3} color={HUES[(c * 3 + r * 2) % HUES.length]} seed={i} wPx={cw} hPx={ch} />;
          })}
        </div>
      </AbsoluteFill>

      {/* metric callout */}
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", background: `radial-gradient(ellipse at 50% 50%, rgba(7,9,14,${0.75 * callP}) 0%, rgba(7,9,14,0) 65%)` }}>
        <div style={{ textAlign: "center", opacity: callP, transform: `scale(${0.82 + 0.18 * callP}) translateY(${(1 - callP) * 24}px)`, fontFamily: SANS }}>
          <div
            style={{
              fontSize: vertical ? 190 : 230,
              fontWeight: 900,
              letterSpacing: -6,
              lineHeight: 1,
              color: "#fff",
              textShadow: `0 0 50px ${hexA(accent, 0.9)}, 0 0 120px ${hexA(accent, 0.5)}`,
              whiteSpace: "nowrap",
            }}
          >
            {m.plain ? m.suffix : `${m.prefix}${shown}${m.suffix}`}
          </div>
          <div style={{ marginTop: 20, fontFamily: MONO, fontSize: 32, letterSpacing: 10, color: accent, fontWeight: 700 }}>{metricLabel}</div>
          <div style={{ width: 360 * callP, height: 4, background: accent, margin: "26px auto 0", boxShadow: `0 0 20px ${accent}` }} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
