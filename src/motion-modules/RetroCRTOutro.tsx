import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { BASE, hexA, MONO, ModuleBaseProps, prog, SANS, useLayout } from "./shared";

export type RetroCRTOutroProps = ModuleBaseProps & {
  text: string;
};

const AMBER = "#f59e0b";

export const RetroCRTOutro: React.FC<RetroCRTOutroProps> = ({ accent, text }) => {
  const frame = useCurrentFrame();
  const { w, h, vertical } = useLayout();

  const push = interpolate(prog(frame, 0, 160), [0, 1], [1, 1.1]);
  const on = prog(frame, 6, 24); // CRT power-on
  const flicker = 0.95 + 0.05 * Math.sin(frame * 1.7) * Math.sin(frame * 0.43);

  const tw = vertical ? 900 : 1100;
  const th = vertical ? 760 : 840;
  const tx = (w - tw) / 2;
  const ty = (h - th) / 2 - 20;

  // amber wave trails behind the TV
  const waves = Array.from({ length: 7 }).map((_, i) => {
    const amp = 40 + i * 14;
    const yc = h * 0.5 + (i - 3) * (vertical ? 70 : 46);
    let d = "";
    for (let x = -20; x <= w + 20; x += 24) {
      const y = yc + Math.sin(x / (170 + i * 26) + frame / (16 + i * 2) + i) * amp * 0.5 + Math.sin(x / 90 - frame / 22) * 8;
      d += `${x === -20 ? "M" : "L"}${x} ${y.toFixed(1)} `;
    }
    return { d, o: 0.75 - i * 0.08, sw: 3 + (i % 3) };
  });

  // mini preview data
  const linePts = Array.from({ length: 28 }).map((_, i) => {
    const x = (i / 27) * 100;
    const y = 32 - Math.sin(i / 3 + frame / 12) * 16 - (i - 14) * 0.3;
    return `${x},${y}`;
  }).join(" ");
  const tc = Math.floor(frame / 30);
  const timecode = `00:00:${String(tc).padStart(2, "0")}:${String(frame % 30).padStart(2, "0")}`;
  const progress = prog(frame, 24, 150);

  return (
    <AbsoluteFill style={{ background: BASE, overflow: "hidden" }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 50%, ${hexA(AMBER, 0.28)} 0%, rgba(7,9,14,0) 62%), linear-gradient(180deg,#0d0b0a,#07090e)` }} />
      <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="amberFade" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor={AMBER} stopOpacity="0" />
            <stop offset="0.25" stopColor={AMBER} stopOpacity="1" />
            <stop offset="0.75" stopColor="#fb923c" stopOpacity="1" />
            <stop offset="1" stopColor="#fb923c" stopOpacity="0" />
          </linearGradient>
          <filter id="amberGlow"><feGaussianBlur stdDeviation="5" /></filter>
        </defs>
        {waves.map((wv, i) => (
          <g key={i} opacity={wv.o}>
            <path d={wv.d} fill="none" stroke="url(#amberFade)" strokeWidth={wv.sw + 6} filter="url(#amberGlow)" />
            <path d={wv.d} fill="none" stroke="url(#amberFade)" strokeWidth={wv.sw} />
          </g>
        ))}
      </svg>

      <div style={{ position: "absolute", inset: 0, transform: `scale(${push})`, transformOrigin: "50% 50%" }}>
        {/* legs */}
        {[0.16, 0.8].map((p) => (
          <div key={p} style={{ position: "absolute", left: tx + tw * p, top: ty + th - 6, width: 70, height: 46, background: "linear-gradient(180deg,#2a2018,#120d09)", borderRadius: "0 0 14px 14px", transform: "skewX(-8deg)" }} />
        ))}
        {/* TV body */}
        <div
          style={{
            position: "absolute",
            left: tx,
            top: ty,
            width: tw,
            height: th,
            borderRadius: 70,
            background: "linear-gradient(150deg,#5a4630 0%,#33261a 50%,#1c140d 100%)",
            boxShadow: `0 50px 120px rgba(0,0,0,0.8), 0 0 100px ${hexA(AMBER, 0.28)}, inset 0 3px 0 rgba(255,255,255,0.18), inset 0 -6px 0 rgba(0,0,0,0.4)`,
          }}
        />
        {/* screen well */}
        <div
          style={{
            position: "absolute",
            left: tx + 48,
            top: ty + 48,
            width: vertical ? tw - 96 : tw - 270,
            height: vertical ? th - 230 : th - 96,
            borderRadius: "9% / 8%",
            background: "#030303",
            boxShadow: "inset 0 0 0 10px #0d0905, inset 0 0 40px #000, 0 0 0 4px #4a3826",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              transform: `scaleY(${0.015 + on * 0.985}) scaleX(${0.4 + on * 0.6})`,
              opacity: flicker,
              background: "linear-gradient(180deg,#0b1710 0%,#07120c 100%)",
              fontFamily: MONO,
              color: "#fde68a",
              padding: "7%",
              boxSizing: "border-box",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 24, letterSpacing: 3 }}>
              <span style={{ color: "#ef4444" }}>● LIVE</span>
              <span>{timecode}</span>
            </div>
            <svg viewBox="0 0 100 60" style={{ width: "100%", height: "34%", marginTop: 18 }} preserveAspectRatio="none">
              <polyline points={linePts} fill="none" stroke={AMBER} strokeWidth={1.2} style={{ filter: `drop-shadow(0 0 2px ${AMBER})` }} />
              {[15, 30, 45].map((y) => (
                <line key={y} x1={0} x2={100} y1={y} y2={y} stroke={hexA(AMBER, 0.15)} strokeWidth={0.3} />
              ))}
            </svg>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: vertical ? 54 : 58, lineHeight: 1.1, margin: "22px 0 18px", color: "#fff", textShadow: `0 0 18px ${hexA(accent, 0.9)}`, textTransform: "uppercase" }}>
              {text}
            </div>
            <div style={{ height: 14, borderRadius: 8, background: "rgba(253,230,138,0.15)", overflow: "hidden" }}>
              <div style={{ width: `${progress * 100}%`, height: "100%", background: accent, boxShadow: `0 0 16px ${accent}` }} />
            </div>
          </div>
          {/* scanlines, glass curvature, shine */}
          <div style={{ position: "absolute", inset: 0, backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,0.28) 0px, rgba(0,0,0,0.28) 2px, transparent 2px, transparent 5px)" }} />
          <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.7) 100%)" }} />
          <div style={{ position: "absolute", left: "6%", top: "4%", width: "46%", height: "16%", borderRadius: "50%", background: "linear-gradient(180deg, rgba(255,255,255,0.14), rgba(255,255,255,0))", transform: "rotate(-8deg)" }} />
        </div>
        {/* control panel: knobs + speaker */}
        {!vertical ? (
          <div style={{ position: "absolute", left: tx + tw - 205, top: ty + 70, width: 160, height: th - 140, display: "flex", flexDirection: "column", alignItems: "center", gap: 36 }}>
            {[0, 1].map((k) => (
              <div key={k} style={{ width: 92, height: 92, borderRadius: 92, background: "radial-gradient(circle at 35% 30%,#8a6f4c,#2b1e12)", boxShadow: "0 8px 16px rgba(0,0,0,0.6), inset 0 2px 0 rgba(255,255,255,0.25)", position: "relative" }}>
                <div style={{ position: "absolute", left: "50%", top: 8, width: 5, height: 30, marginLeft: -2.5, background: AMBER, transform: `rotate(${k === 0 ? 40 + Math.sin(frame / 40) * 6 : -30}deg)`, transformOrigin: "50% 38px", borderRadius: 3 }} />
              </div>
            ))}
            <div style={{ flex: 1, width: "100%", display: "flex", flexDirection: "column", justifyContent: "space-evenly" }}>
              {Array.from({ length: 9 }).map((_, i) => (
                <div key={i} style={{ height: 6, borderRadius: 3, background: "#0d0905", boxShadow: "inset 0 1px 2px #000" }} />
              ))}
            </div>
            <div style={{ width: 16, height: 16, borderRadius: 16, background: AMBER, boxShadow: `0 0 18px ${AMBER}`, opacity: 0.6 + 0.4 * Math.sin(frame / 10) }} />
          </div>
        ) : (
          <div style={{ position: "absolute", left: tx + 60, top: ty + th - 150, width: tw - 120, height: 100, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            {[0, 1].map((k) => (
              <div key={k} style={{ width: 80, height: 80, borderRadius: 80, background: "radial-gradient(circle at 35% 30%,#8a6f4c,#2b1e12)", boxShadow: "0 8px 16px rgba(0,0,0,0.6)" }} />
            ))}
            <div style={{ flex: 1, margin: "0 40px", display: "flex", flexDirection: "column", gap: 12 }}>
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} style={{ height: 6, borderRadius: 3, background: "#0d0905" }} />
              ))}
            </div>
            <div style={{ width: 16, height: 16, borderRadius: 16, background: AMBER, boxShadow: `0 0 18px ${AMBER}` }} />
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
