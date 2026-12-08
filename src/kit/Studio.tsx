import React from "react";
import { Easing, interpolate, random } from "remotion";

/**
 * Studio style kit: bold ink, crescent shading, editorial palette, 3-layer set dressing
 * (background wall / foreground desk edge) and diagonal cinematic light.
 */

// ── Ink + palette ──
export const INK_BOLD = "#231b15"; // warm dark-brown ink
export const INK_W = 5; // default contour weight at 1080p (4–6px)
export const SHADE = "rgba(35, 27, 21, 0.14)"; // inner crescent shadow
export const PAL = {
  olive: "#5c7a54",
  sage: "#7ea172",
  brown: "#8c6d53",
  tan: "#c8b396",
  slate: "#6e7378",
  paper: "#f7f3eb", // off-white heads
  cream: "#fff8dc", // warm highlight
  wall: "#b9a483",
  wallDark: "#8c6d53",
} as const;

/** Bold hand-inked contour props, spread onto any SVG shape. */
export const inkStroke = (w: number = INK_W) =>
  ({ stroke: INK_BOLD, strokeWidth: w, strokeLinecap: "round", strokeLinejoin: "round" }) as const;

/** Crescent shadow hugging the left/bottom inner edge of a circle (heads, hats). Draw after the base shape. */
export const CrescentCircle: React.FC<{ cx?: number; cy?: number; r: number; opacity?: number }> = ({ cx = 0, cy = 0, r, opacity = 1 }) => (
  <path
    d={`M${cx - r * 0.55},${cy - r * 0.84} A${r},${r} 0 0 0 ${cx + r * 0.55},${cy + r * 0.84} A${r * 0.82},${r * 0.9} 0 0 1 ${cx - r * 0.55},${cy - r * 0.84}Z`}
    fill={SHADE}
    opacity={opacity}
  />
);

/** Crescent shadow along the left edge and bottom of a rect (collars, props, torsos). */
export const CrescentRect: React.FC<{ x: number; y: number; w: number; h: number; t?: number; rx?: number }> = ({ x, y, w, h, t = 0.2, rx = 6 }) => (
  <g fill={SHADE}>
    <rect x={x} y={y} width={w * t} height={h} rx={rx} />
    <rect x={x} y={y + h * (1 - t * 0.8)} width={w} height={h * t * 0.8} rx={rx} />
  </g>
);

// ── Lighting ──
export const LIGHT_GRADIENT = "linear-gradient(125deg, rgba(255,248,220,0.18) 0%, rgba(0,0,0,0.14) 100%)";

/** Diagonal warm light-shaft overlay with a slow-breathing beam. Put above the scene. */
export const DiagonalLight: React.FC<{ f: number }> = ({ f }) => {
  const breathe = 0.85 + 0.15 * Math.sin(f / 48);
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <div style={{ position: "absolute", inset: 0, background: LIGHT_GRADIENT }} />
      <div
        style={{
          position: "absolute",
          inset: "-20%",
          background: "linear-gradient(125deg, transparent 28%, rgba(255,248,220,0.10) 38%, rgba(255,248,220,0.04) 52%, transparent 62%)",
          opacity: breathe,
          mixBlendMode: "screen",
        }}
      />
    </div>
  );
};

// ── Live micro-animation helpers ──
/** 15fps stop-motion tick (holds each pose for 2 frames @30fps). */
export const stop15 = (f: number) => Math.floor(f / 2) * 2;
/** Blink pulse for a character at 15fps; true when eyes should be closed. */
export const blinkAt = (f: number, seed = 0) => (stop15(f) + seed * 17) % 84 < 4;
/** Subtle 15fps nod angle in degrees. */
export const nodAt = (f: number, amt = 1.6) => Math.sin(stop15(f) / 11) * amt;

// ── Background layer: wall clock, sticky note, shelves ──
export const WallClock: React.FC<{ x: number; y: number; r?: number; f: number }> = ({ x, y, r = 54, f }) => {
  const sec = (f / 30) * 6; // one visible "second" tick every 5 frames feel: 6deg/s
  const tick = Math.floor(sec / 6) * 6; // ticking, not sweeping
  const min = f / 30 / 60 * 360 + 120;
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill={PAL.paper} {...inkStroke(6)} />
      <CrescentCircle r={r - 3} />
      {Array.from({ length: 12 }, (_, i) => (
        <line key={i} x1={0} y1={-r + 8} x2={0} y2={-r + (i % 3 === 0 ? 18 : 13)} transform={`rotate(${i * 30})`} {...inkStroke(3)} />
      ))}
      <line x1={0} y1={0} x2={0} y2={-r * 0.5} transform={`rotate(${min / 12 + 60})`} {...inkStroke(5)} />
      <line x1={0} y1={0} x2={0} y2={-r * 0.76} transform={`rotate(${min})`} {...inkStroke(4)} />
      <line x1={0} y1={8} x2={0} y2={-r * 0.8} transform={`rotate(${tick})`} stroke="#b5452c" strokeWidth={2.5} strokeLinecap="round" />
      <circle r={5} fill={INK_BOLD} />
    </g>
  );
};

export const StickyNote: React.FC<{ x: number; y: number; text: string; rot?: number; color?: string; w?: number }> = ({ x, y, text, rot = -4, color = "#e8cf6a", w = 150 }) => {
  const words = text.split(" ");
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <rect x={4} y={6} width={w} height={w} fill="rgba(35,27,21,0.22)" />
      <rect width={w} height={w} fill={color} {...inkStroke(3.5)} />
      <rect x={0} y={w * 0.8} width={w * 0.3} height={w * 0.2} fill={SHADE} />
      <path d={`M${w * 0.36},-4 h${w * 0.28} v16 h-${w * 0.28}z`} fill="rgba(255,248,220,0.55)" stroke="none" />
      {words.map((wd, i) => (
        <text key={i} x={w / 2} y={w * 0.4 + i * w * 0.2} textAnchor="middle" fontFamily="'Bradley Hand','Chalkboard SE','Comic Sans MS',cursive" fontWeight={800} fontSize={w * 0.17} fill={INK_BOLD}>
          {wd}
        </text>
      ))}
    </g>
  );
};

/** Floor-to-ceiling shelving with folders/boxes; fills x∈[x0,x1]. */
export const ShelfWall: React.FC<{ x0?: number; x1?: number; top?: number; bottom?: number; seed?: string }> = ({ x0 = -120, x1 = 2040, top = -40, bottom = 1000, seed = "shelf" }) => {
  const cols = [PAL.olive, PAL.sage, PAL.brown, PAL.tan, PAL.slate, "#a8553a"];
  const rows = 5;
  const gap = (bottom - top) / rows;
  return (
    <g>
      <rect x={x0} y={top} width={x1 - x0} height={bottom - top} fill={PAL.wall} />
      {Array.from({ length: rows }, (_, r) => {
        const y = top + (r + 1) * gap;
        const items: React.ReactNode[] = [];
        let x = x0 + 10;
        let i = 0;
        while (x < x1 - 20) {
          const w = 26 + random(`${seed}w${r}-${i}`) * 34;
          const h = 54 + random(`${seed}h${r}-${i}`) * (gap - 90);
          const c = cols[Math.floor(random(`${seed}c${r}-${i}`) * cols.length)];
          items.push(<rect key={i} x={x} y={y - 14 - h} width={w} height={h} fill={c} {...inkStroke(3.5)} />);
          x += w + 4;
          i++;
        }
        return (
          <g key={r}>
            {items}
            <rect x={x0} y={y - 14} width={x1 - x0} height={18} fill={PAL.brown} {...inkStroke(4.5)} />
            <rect x={x0} y={y + 2} width={x1 - x0} height={8} fill={SHADE} />
          </g>
        );
      })}
      {/* architectural pilasters */}
      {[x0 + 40, (x0 + x1) / 2, x1 - 40].map((px, i) => (
        <rect key={i} x={px - 18} y={top} width={36} height={bottom - top} fill={PAL.tan} opacity={0.0} />
      ))}
    </g>
  );
};

// ── Hero prop: cash counter with ticking LED ──
export const CashCounter: React.FC<{ x: number; y: number; f: number; s?: number; startValue?: number; perFrame?: number; feeding?: boolean; nDigits?: number }> = ({
  x, y, f, s = 1, startValue = 1000, perFrame = 20, feeding = true, nDigits = 6,
}) => {
  const value = Math.floor(startValue + Math.max(0, stop15(f)) * perFrame); // ticks at 15fps
  const digits = String(value % 10 ** nDigits).padStart(nDigits, "0");
  const feedY = ((stop15(f) * 3) % 36);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={4} rx={190} ry={14} fill="rgba(35,27,21,0.25)" />
      {/* body */}
      <path d="M-170,0 L-150,-170 H150 L170,0Z" fill={PAL.slate} {...inkStroke(6)} />
      <CrescentRect x={-166} y={-166} w={330} h={160} t={0.14} />
      {/* feeding hopper */}
      <path d="M-120,-170 L-90,-250 H90 L120,-170Z" fill="#8b9096" {...inkStroke(6)} />
      <path d="M-120,-170 L-100,-232 L-90,-250 V-170Z" fill={SHADE} />
      {/* bills feeding through */}
      {feeding && (
        <g>
          {[0, 1, 2].map((i) => {
            const yy = -250 - 12 + ((feedY + i * 12) % 36) * 1;
            return <rect key={i} x={-52 + i * 6} y={yy} width={104} height={40} rx={3} fill={PAL.sage} {...inkStroke(3.5)} transform={`rotate(${(i - 1) * 3} 0 ${yy})`} />;
          })}
        </g>
      )}
      {/* LED display */}
      <rect x={-110} y={-142} width={220} height={64} rx={8} fill="#0f1a12" {...inkStroke(5)} />
      <text x={0} y={-92} textAnchor="middle" fontFamily="'Courier New',monospace" fontWeight={900} fontSize={48} letterSpacing={6} fill="#5dff7a" style={{ filter: "drop-shadow(0 0 6px #5dff7a)" }}>
        {digits}
      </text>
      {/* output tray + buttons */}
      <rect x={-130} y={-58} width={260} height={20} rx={5} fill={PAL.brown} {...inkStroke(4.5)} />
      {/* indicator lights: red + yellow blink, tan button */}
      <circle cx={-90} cy={-20} r={9} fill={stop15(f) % 12 < 8 ? "#dc2626" : "#7a2a22"} {...inkStroke(3.5)} />
      <circle cx={-50} cy={-20} r={9} fill={stop15(f) % 20 < 10 ? "#f2c230" : "#8a7424"} {...inkStroke(3.5)} />
      <circle cx={-10} cy={-20} r={9} fill={PAL.tan} {...inkStroke(3.5)} />
      {/* banknotes sliding onto the output tray */}
      {feeding && [0, 1, 2].map((i) => {
        const p = ((stop15(f) * 2 + i * 34) % 102) / 102;
        return <rect key={i} x={-110 + p * 190} y={-76} width={64} height={20} rx={2} fill={PAL.sage} opacity={p > 0.9 ? 0 : 1} {...inkStroke(3)} />;
      })}
    </g>
  );
};

export const CashStack: React.FC<{ x: number; y: number; n?: number; s?: number; w?: number }> = ({ x, y, n = 4, s = 1, w = 150 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {Array.from({ length: n }, (_, i) => (
      <g key={i} transform={`translate(${(i % 2) * 4} ${-i * 20})`}>
        <rect x={-w / 2} y={-20} width={w} height={22} rx={3} fill={i % 2 ? PAL.sage : PAL.olive} {...inkStroke(4)} />
        <rect x={-14} y={-20} width={28} height={22} fill={PAL.tan} {...inkStroke(3.5)} />
        <rect x={-w / 2} y={-8} width={w} height={10} fill={SHADE} />
      </g>
    ))}
  </g>
);

// ── Foreground layer: desk / counter edge framing the bottom 15% ──
export const ForegroundDesk: React.FC<{ f?: number; top?: number; seed?: string }> = ({ top = 930, seed = "desk" }) => (
  <g>
    <rect x={-300} y={top} width={2520} height={1080 - top + 200} fill={PAL.brown} {...inkStroke(6)} />
    <rect x={-300} y={top} width={2520} height={20} fill={PAL.tan} {...inkStroke(5)} />
    <rect x={-300} y={top + 20} width={2520} height={28} fill={SHADE} />
    {/* wood grain */}
    {Array.from({ length: 8 }, (_, i) => (
      <path key={i} d={`M${-200 + i * 300 + random(`${seed}${i}`) * 80},${top + 64} q120 -8 240 4`} fill="none" stroke={INK_BOLD} strokeWidth={3} opacity={0.22} strokeLinecap="round" />
    ))}
    {/* stacked cash bundles + papers sitting on the edge */}
    <CashStack x={190} y={top + 2} n={3} s={1.05} />
    <CashStack x={1730} y={top + 2} n={5} s={1.15} />
    <g transform={`translate(1380 ${top - 2}) rotate(-3)`}>
      <rect x={-70} y={-26} width={140} height={28} fill={PAL.paper} {...inkStroke(4)} />
      <rect x={-66} y={-48} width={140} height={24} fill="#efe6d2" {...inkStroke(4)} />
      <line x1={-40} y1={-14} x2={30} y2={-14} stroke={INK_BOLD} strokeWidth={3} opacity={0.5} strokeLinecap="round" />
    </g>
  </g>
);

export const ease = Easing.inOut(Easing.cubic);
export const lerp = (f: number, a: number, b: number, from: number, to: number) =>
  interpolate(f, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
