import React from "react";
import { AbsoluteFill, interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BASE, hexA, MONO, ModuleBaseProps, prog, SANS, useLayout } from "./shared";

export type KineticImpactCardProps = ModuleBaseProps & {
  text: string;
};

const STAR_COUNT = 150;

export const KineticImpactCard: React.FC<KineticImpactCardProps> = ({ accent, text }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { w, h, vertical } = useLayout();

  const words = text.trim().split(/\s+/);
  const push = interpolate(prog(frame, 0, 150), [0, 1], [1, 1.07]);
  const fontSize = vertical ? 150 : 170;

  const stars = Array.from({ length: STAR_COUNT }).map((_, i) => {
    const depth = 0.2 + random(`d${i}`) * 0.8;
    const x = random(`x${i}`) * w;
    const y0 = random(`y${i}`) * h;
    const y = (((y0 - frame * depth * 1.6) % h) + h) % h;
    const tw = 0.5 + 0.5 * Math.sin(frame / (10 + depth * 14) + i);
    const r = 1 + depth * 2.6;
    return { x, y, r, o: (0.25 + depth * 0.6) * (0.55 + 0.45 * tw), glow: depth > 0.8 };
  });

  const underline = prog(frame, 14 + words.length * 8, 40 + words.length * 8);

  return (
    <AbsoluteFill style={{ background: BASE, overflow: "hidden" }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 48%, ${hexA(accent, 0.32)} 0%, ${hexA(accent, 0.08)} 40%, rgba(7,9,14,0) 70%), linear-gradient(180deg,#0a0d18,#07090e)` }} />
      <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
        {stars.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#fff" opacity={s.o} style={s.glow ? { filter: `drop-shadow(0 0 6px ${accent})` } : undefined} />
        ))}
      </svg>
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", transform: `scale(${push})` }}>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: fontSize * 0.28, rowGap: 0, maxWidth: w * 0.88, fontFamily: SANS }}>
          {words.map((word, i) => {
            const s = spring({ frame: frame - (6 + i * 8), fps, config: { damping: 26, stiffness: 120 } });
            const last = i === words.length - 1;
            return (
              <span
                key={i}
                style={{
                  fontSize,
                  lineHeight: 1.04,
                  fontWeight: 900,
                  letterSpacing: -4,
                  textTransform: "uppercase",
                  color: last ? accent : "#fff",
                  opacity: s,
                  transform: `translateY(${(1 - s) * 70}px) scale(${0.9 + 0.1 * s})`,
                  filter: `blur(${(1 - s) * 14}px)`,
                  textShadow: last ? `0 0 60px ${hexA(accent, 0.8)}` : "0 6px 40px rgba(0,0,0,0.6)",
                  display: "inline-block",
                }}
              >
                {word}
              </span>
            );
          })}
        </div>
        <div style={{ width: (vertical ? 620 : 900) * underline, height: 6, marginTop: 36, background: accent, boxShadow: `0 0 28px ${accent}`, borderRadius: 3 }} />
        <div style={{ marginTop: 22, fontFamily: MONO, fontSize: 26, letterSpacing: 10, color: hexA("#ffffff", 0.55 * underline) }}>CHAPTER 04</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
