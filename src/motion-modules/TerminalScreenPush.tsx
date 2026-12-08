import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { BASE, hexA, MONO, ModuleBaseProps, prog, SANS, useLayout, useSpr } from "./shared";

export type TerminalScreenPushProps = ModuleBaseProps & {
  title: string;
};

const LINES: { text: string; color?: string }[] = [
  { text: "$ ssh root@vault-07 --secure", color: "#9ca3af" },
  { text: "> handshake .......... OK", color: "#4ade80" },
  { text: "> mounting /archive/ledger.db", color: "#e5e7eb" },
  { text: "> scanning 48,213 records ...", color: "#e5e7eb" },
  { text: "> anomaly detected @ 0x7FA3", color: "#facc15" },
  { text: "> exporting evidence bundle", color: "#e5e7eb" },
];

const Badge: React.FC<{ label: string; color: string; delay: number }> = ({ label, color, delay }) => {
  const s = useSpr(delay);
  return (
    <div
      style={{
        opacity: s,
        transform: `translateY(${(1 - s) * 14}px) scale(${0.9 + 0.1 * s})`,
        padding: "8px 18px",
        borderRadius: 999,
        border: `1.5px solid ${hexA(color, 0.7)}`,
        background: hexA(color, 0.12),
        color,
        fontFamily: MONO,
        fontSize: 20,
        letterSpacing: 2,
        fontWeight: 700,
        display: "flex",
        alignItems: "center",
        gap: 10,
      }}
    >
      <span style={{ width: 9, height: 9, borderRadius: 9, background: color, boxShadow: `0 0 12px ${color}` }} />
      {label}
    </div>
  );
};

export const TerminalScreenPush: React.FC<TerminalScreenPushProps> = ({ accent, title }) => {
  const frame = useCurrentFrame();
  const { w, h, vertical, dur } = useLayout();

  const push = prog(frame, 0, dur);
  const camScale = interpolate(push, [0, 1], [1.0, 1.38]);
  const rotY = interpolate(push, [0, 1], [-9, 0]);
  const rotX = interpolate(push, [0, 1], [5, 0]);
  const driftY = interpolate(push, [0, 1], [24, -10]);

  const mw = vertical ? 740 : 1280;
  const mh = vertical ? 940 : 760;

  const percent = Math.round(prog(frame, 22, dur - 22) * 100);
  const typedStart = 8;
  const perLine = 17;
  const cursorOn = Math.floor(frame / 15) % 2 === 0;
  const glowPulse = 0.75 + 0.25 * Math.sin(frame / 14);

  return (
    <AbsoluteFill style={{ background: BASE, overflow: "hidden" }}>
      {/* dark room: ambient wall glow + floor */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at 50% 46%, ${hexA(accent, 0.22 * glowPulse)} 0%, rgba(7,9,14,0) 55%), linear-gradient(180deg,#0a0d14 0%,#07090e 60%,#05070b 100%)`,
        }}
      />
      <AbsoluteFill style={{ perspective: 1200, perspectiveOrigin: "50% 45%" }}>
        {/* perspective floor grid */}
        <div
          style={{
            position: "absolute",
            left: "-30%",
            right: "-30%",
            bottom: 0,
            height: "46%",
            transform: "rotateX(72deg)",
            transformOrigin: "50% 100%",
            backgroundImage: `linear-gradient(${hexA(accent, 0.22)} 1.5px, transparent 1.5px), linear-gradient(90deg, ${hexA(accent, 0.22)} 1.5px, transparent 1.5px)`,
            backgroundSize: "90px 90px",
            backgroundPosition: `0 ${frame * 0.8}px`,
            WebkitMaskImage: "linear-gradient(0deg, rgba(0,0,0,0.9), rgba(0,0,0,0))",
            maskImage: "linear-gradient(0deg, rgba(0,0,0,0.9), rgba(0,0,0,0))",
          }}
        />
        {/* camera dolly wrapper */}
        <div
          style={{
            position: "absolute",
            left: (w - mw) / 2,
            top: (h - mh) / 2 + driftY,
            width: mw,
            height: mh,
            transformStyle: "preserve-3d",
            transform: `scale(${camScale}) rotateX(${rotX}deg) rotateY(${rotY}deg)`,
          }}
        >
          {/* backlight */}
          <div
            style={{
              position: "absolute",
              inset: -60,
              borderRadius: 60,
              background: hexA(accent, 0.45 * glowPulse),
              filter: "blur(80px)",
              transform: "translateZ(-80px)",
            }}
          />
          {/* bezel */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: 34,
              background: "linear-gradient(145deg,#222a38 0%,#10141d 55%,#0b0e15 100%)",
              boxShadow: `0 0 0 2px #2c3547, 0 40px 120px rgba(0,0,0,0.8), inset 0 2px 0 rgba(255,255,255,0.08)`,
              padding: 28,
            }}
          >
            {/* screen */}
            <div
              style={{
                position: "relative",
                width: "100%",
                height: "100%",
                borderRadius: 16,
                overflow: "hidden",
                background: "linear-gradient(180deg,#071018 0%,#050a10 100%)",
                boxShadow: `inset 0 0 80px ${hexA(accent, 0.25)}, 0 0 40px ${hexA(accent, 0.35)}`,
                fontFamily: MONO,
                color: "#e5e7eb",
              }}
            >
              {/* title bar */}
              <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "16px 24px", background: "rgba(255,255,255,0.04)", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
                {["#ef4444", "#facc15", "#22c55e"].map((c) => (
                  <span key={c} style={{ width: 14, height: 14, borderRadius: 14, background: c }} />
                ))}
                <span style={{ marginLeft: 16, fontSize: 20, color: "#9ca3af", letterSpacing: 2, fontFamily: SANS, fontWeight: 600 }}>{title}</span>
              </div>
              {/* code lines */}
              <div style={{ padding: "26px 34px", fontSize: vertical ? 27 : 29, lineHeight: 1.6 }}>
                {LINES.map((l, i) => {
                  const start = typedStart + i * perLine;
                  const n = Math.max(0, Math.min(l.text.length, Math.floor((frame - start) * 2.2)));
                  const active = n > 0 && n < l.text.length;
                  return (
                    <div key={i} style={{ color: l.color, whiteSpace: "pre", minHeight: "1.6em" }}>
                      {l.text.slice(0, n)}
                      {active && cursorOn && <span style={{ background: accent, color: accent }}>_</span>}
                    </div>
                  );
                })}
              </div>
              {/* progress */}
              <div style={{ position: "absolute", left: 34, right: 34, bottom: vertical ? 120 : 108 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 24, marginBottom: 12, color: "#9ca3af" }}>
                  <span>EXTRACTING</span>
                  <span style={{ color: accent, fontWeight: 800 }}>{percent}%</span>
                </div>
                <div style={{ height: 26, borderRadius: 14, background: "rgba(255,255,255,0.08)", overflow: "hidden", border: "1px solid rgba(255,255,255,0.1)" }}>
                  <div
                    style={{
                      width: `${percent}%`,
                      height: "100%",
                      borderRadius: 14,
                      background: `linear-gradient(90deg, ${hexA(accent, 0.6)}, ${accent})`,
                      boxShadow: `0 0 26px ${accent}, 0 0 60px ${hexA(accent, 0.6)}`,
                    }}
                  />
                </div>
              </div>
              {/* badges */}
              <div style={{ position: "absolute", left: 34, right: 34, bottom: 30, display: "flex", gap: 14, flexWrap: "wrap" }}>
                <Badge label="ENCRYPTED" color="#4ade80" delay={20} />
                <Badge label="LIVE SYNC" color={accent} delay={34} />
                <Badge label={percent >= 100 ? "COMPLETE" : "ANALYZING"} color="#facc15" delay={48} />
              </div>
              {/* scanlines + sweep */}
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  backgroundImage: "repeating-linear-gradient(0deg, rgba(255,255,255,0.035) 0px, rgba(255,255,255,0.035) 1px, transparent 1px, transparent 4px)",
                  pointerEvents: "none",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  height: 160,
                  top: ((frame * 6) % (mh + 320)) - 240,
                  background: `linear-gradient(180deg, transparent, ${hexA(accent, 0.07)}, transparent)`,
                }}
              />
            </div>
          </div>
          {/* stand */}
          <div style={{ position: "absolute", left: "42%", width: "16%", top: "100%", height: 60, background: "linear-gradient(180deg,#1a2030,#0b0e15)" }} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
