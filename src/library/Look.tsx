import { AbsoluteFill, useCurrentFrame } from "remotion";
import type { Mood } from "./types";

const GRADE: Record<Mood, { filter: string; tint: string; blend: React.CSSProperties["mixBlendMode"] }> = {
  normal: { filter: "contrast(1.05) saturate(1.08)", tint: "rgba(255,170,120,0.08)", blend: "soft-light" },
  warm: { filter: "contrast(1.06) saturate(1.22) sepia(0.12)", tint: "rgba(255,140,60,0.2)", blend: "soft-light" },
  dark: { filter: "contrast(1.12) saturate(0.85) brightness(0.88)", tint: "rgba(40,50,120,0.3)", blend: "multiply" },
};

// Per-mood colour grade, applied per scene so transitions blend between grades.
export const Grade: React.FC<{ mood: Mood; children: React.ReactNode }> = ({ mood, children }) => {
  const g = GRADE[mood];
  return (
    <AbsoluteFill style={{ filter: g.filter }}>
      {children}
      <AbsoluteFill style={{ backgroundColor: g.tint, mixBlendMode: g.blend, pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};

const FilmGrain: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <svg
      width={1920}
      height={1080}
      style={{ position: "absolute", inset: 0, opacity: 0.1, mixBlendMode: "overlay", pointerEvents: "none" }}
    >
      <filter id="film-grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={frame % 24} stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#film-grain)" />
    </svg>
  );
};

// Global look: glow, vignette, film grain
export const Look: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <AbsoluteFill
      style={{
        mixBlendMode: "screen",
        background: "radial-gradient(ellipse at 72% 42%, rgba(255,200,140,0.16) 0%, rgba(255,200,140,0) 55%)",
      }}
    />
    <AbsoluteFill
      style={{
        background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 50%, rgba(20,8,25,0.7) 100%)",
      }}
    />
    <FilmGrain />
  </AbsoluteFill>
);
