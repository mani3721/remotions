import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  random,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";

// Reusable scene kit: Shell (3-layer camera/lighting wrapper), Stick figure, courtroom props, helpers.
// Entry transitions: "fade" = 12-frame crossfade, "slide" = 15-frame soft directional slide.

import { cameraFor, type CamMove } from "./Retention";

import {
  INK_BOLD, PAL, SHADE, DiagonalLight, ForegroundDesk, ShelfWall, WallClock, StickyNote, CrescentCircle, stop15, blinkAt,
} from "./Studio";
export const INK = INK_BOLD; // warm dark-brown ink (#231b15)
export const ORANGE = "#e8792b";
export const BLUE = "#3b7dd8";
export const PAPER = "#f4ead2";
export const WOOD = "#8c6d53";
export const WOOD_DARK = "#5e3b20";
export const GOLD = "#e0b050";

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const outC = Easing.out(Easing.cubic);
export const inOutC = Easing.inOut(Easing.cubic);
export const wob = (seed: string, f: number, amt = 1.4) => (random(`${seed}-${Math.floor(f / 4)}`) - 0.5) * amt;
export const seg = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], { ...clamp, easing: inOutC });

// Chained like earlier visuals: starts `lead` frames before the previous scene ends.
export const timing = (prevEnd: number, dur: number, lead: number) => ({
  start: prevEnd - lead,
  frames: dur * 30 + lead,
});

// ───────────────────────────── Shell ─────────────────────────────

type Cam = "in" | "out" | "panLR" | "panRL";
type Mode = "fade" | "slideL" | "slideR";

export const CAM_MAP: Record<Cam, CamMove> = { in: "push", out: "pull", panLR: "panR", panRL: "panL" };

// Parallax: bg slides opposite the fg by different rates (fg ~56px total travel, bg ~15%).
export const PAR = { fg: 28, bg: 8 };
export const MEDIUM = 1.25; // default camera distance: characters fill ~60–75% of frame height
export const PAR_FG = 1.25; // foreground plane moves 1.25x
export const PAR_BG = 0.9; // background plane moves 0.9x

export const Shell: React.FC<{
  start: number;
  frames: number;
  lead: number;
  mode: Mode;
  cam: Cam;
  text: string;
  textAt: number; // frames after lead
  withAudio: boolean;
  tone?: "gold" | "amber" | "blue";
  origin?: string;
  punch?: boolean; // medium-style punch: base 1.12 scale about `origin` (the main subject)
  bg?: (f: number, t: number) => React.ReactNode;
  render: (f: number, t: number) => React.ReactNode; // midground hero layer
  edge?: boolean; // foreground desk/cash edge framing the bottom 15% (default on)
}> = ({ start, frames, lead, mode, cam, text, textAt, withAudio, tone = "gold", origin = "50% 62%", punch = false, bg, render, edge = true }) => {
  const f = useCurrentFrame();
  const t = Math.max(0, f - lead);
  let opacity = 1;
  let slideX = 0;
  if (mode === "fade") {
    opacity = interpolate(f, [0, lead], [0, 1], clamp);
  } else {
    slideX = interpolate(f, [0, lead], [mode === "slideL" ? -420 : 420, 0], { ...clamp, easing: outC });
    opacity = interpolate(f, [0, lead * 0.6], [0, 1], clamp);
  }
  // tight medium framing by default (waist-up); `punch` goes tighter still
  const camv = cameraFor(CAM_MAP[cam], f, frames, punch ? 1.4 : MEDIUM);
  const scale = Math.max(1, camv.scale);
  const camX = camv.x;
  const drift = interpolate(f, [0, frames], [-1, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  // title: earlier, scale-pop with overshoot, drawn outside the camera transform
  const textOp = interpolate(t, [textAt, textAt + 10], [0, 1], clamp);
  const textY = interpolate(textOp, [0, 1], [16, 0]);
  const textS = interpolate(t, [textAt, textAt + 14], [0.4, 1], { ...clamp, easing: Easing.out(Easing.back(2.4)) });
  const glow = tone === "blue" ? "#9fd0ff" : tone === "amber" ? "#ffc27a" : "#ffd98a";

  return (
    <AbsoluteFill style={{ opacity, backgroundColor: "#1a1008", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translateX(${slideX}px)` }}>
        <AbsoluteFill style={{ transform: `translateX(${camX}px) scale(${scale})`, transformOrigin: origin }}>
          <svg viewBox="0 0 1920 1080" width="100%" height="100%">
            <defs>
              <radialGradient id="kitglow" cx="50%" cy="30%" r="70%">
                <stop offset="0%" stopColor={glow} stopOpacity={0.28} />
                <stop offset="100%" stopColor={glow} stopOpacity={0} />
              </radialGradient>
              <radialGradient id="kitvig" cx="50%" cy="50%" r="70%">
                <stop offset="55%" stopColor="#000" stopOpacity={0} />
                <stop offset="100%" stopColor="#140a02" stopOpacity={0.6} />
              </radialGradient>
            </defs>
            {/* z10 background plane: custom bg, or shelves + wall clock + sticky notes */}
            <g transform={`translate(${-drift * PAR.bg * PAR_BG} 0)`}>
              {bg ? bg(f, t) : (
                <g>
                  <ShelfWall />
                  <WallClock x={960} y={150} r={62} f={f} />
                  <StickyNote x={180} y={120} text="COUNT IT TWICE" rot={-5} />
                  <StickyNote x={1620} y={170} text="NO CASH LEFT" rot={4} color="#c8dba8" w={130} />
                </g>
              )}
            </g>
            {/* z20 midground hero plane */}
            <g transform={`translate(${drift * PAR.fg} 0)`}>{render(f, t)}</g>
            {/* z30 foreground plane: desk edge + cash bundles */}
            {edge && (
              <g transform={`translate(${drift * PAR.fg * PAR_FG} 0)`}>
                <ForegroundDesk top={960} />
              </g>
            )}
            <rect width={1920} height={1080} fill="url(#kitglow)" />
            <rect width={1920} height={1080} fill="url(#kitvig)" />
          </svg>
          <DiagonalLight f={f} />
        </AbsoluteFill>
        <svg viewBox="0 0 1920 1080" width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
          <g opacity={textOp} transform={`translate(960 ${140 + textY}) scale(${textS})`}>
            <text
              textAnchor="middle"
              fontFamily="'Comic Sans MS', 'Chalkboard SE', cursive"
              fontSize={64}
              fontWeight={800}
              letterSpacing={9}
              fill="#e8e3d5"
              stroke={INK}
              strokeWidth={1.5}
            >
              {text}
            </text>
          </g>
        </svg>
      </AbsoluteFill>
      {withAudio && (
        <>
          <Audio src={staticFile("voice.mp3")} trimBefore={start} trimAfter={start + frames} />
          <Audio src={staticFile("music/bg.mp3")} trimBefore={start} trimAfter={start + frames} volume={0.12} />
        </>
      )}
      <Sequence from={0} durationInFrames={24}>
        <Audio src={staticFile("sfx/Transition-woosh.wav")} volume={0.105} />
      </Sequence>
      <Sequence from={lead + textAt} durationInFrames={20}>
        <Audio src={staticFile("sfx/pop-1.mp3")} volume={0.12} />
      </Sequence>
    </AbsoluteFill>
  );
};

// ───────────────────────────── Characters ─────────────────────────────

type Kind = "orange" | "blue" | "judge" | "eng";

export const Stick: React.FC<{
  kind: Kind;
  x: number;
  y: number;
  f: number;
  s?: number;
  flip?: boolean;
  armL?: number;
  armR?: number;
  sit?: boolean;
  tilt?: number;
  lean?: number;
  raise?: number;
  eyeX?: number;
  carry?: "case" | "folder" | "mallet";
  heldL?: React.ReactNode;
  heldR?: React.ReactNode;
  ponytail?: boolean;
}> = ({ kind, x, y, f, s = 1, flip, armL = 8, armR = 8, sit, tilt = 0, lean = 0, raise = 0, eyeX = 0, carry, heldL, heldR, ponytail }) => {
  const g = stop15(f); // 15fps stop-motion
  const bob = Math.sin(g / 9) * 1.8;
  const len = 105;
  const rad = (d: number) => (d * Math.PI) / 180;
  const swayA = Math.sin(Math.floor(f / 2) * 2 / 14) * 1.6;
  const eR = [30 + len * Math.sin(rad(armR + swayA)), -245 + len * Math.cos(rad(armR + swayA))];
  const eL = [-30 - len * Math.sin(rad(armL - swayA)), -245 + len * Math.cos(rad(armL - swayA))];
  const jacket = kind === "orange" ? "#c4682c" : kind === "blue" ? "#3f5a73" : kind === "eng" ? PAL.paper : PAL.slate;
  const hairy = kind !== "judge";
  const headPath = "M-38,0 A38,38 0 1 1 38,0 A38,38 0 1 1 -38,0Z";
  // expressive extras: blink, brow/mouth follow `raise`, subtle gesture sway
  const blink = blinkAt(f, kind.length);
  const eyeRy = blink ? 0.7 : 3.6;
  const mouthY = raise < 0 ? 12 : 16 + Math.min(raise, 6) * 0.3;
  const mouthCtl = raise < 0 ? 18 : 24 + Math.min(raise, 6) * 0.6;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      {/* soft ground shadow */}
      {!sit && <ellipse cx={0} cy={-4} rx={58} ry={9} fill="#000" opacity={0.2} />}
      {/* legs */}
      {sit ? (
        <g stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round">
          <path d="M-8,-110 H70 V-30" />
          <path d="M8,-108 H78 V-28" />
          <ellipse cx={80} cy={-20} rx={18} ry={9} fill={INK} />
        </g>
      ) : (
        <g stroke={INK} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
          <line x1={-14} y1={-110} x2={-16} y2={-14} />
          <line x1={14} y1={-110} x2={16} y2={-14} />
          <ellipse cx={-22} cy={-8} rx={17} ry={9} fill={INK} />
          <ellipse cx={22} cy={-8} rx={17} ry={9} fill={INK} />
        </g>
      )}
      <g transform={`translate(0 ${bob}) rotate(${lean} 0 -110)`}>
        {/* torso */}
        {kind === "eng" ? (
          <>
            <rect x={-35} y={-250} width={70} height={142} rx={8} fill={jacket} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            <rect x={-12} y={-248} width={24} height={138} fill="#8a8a8a" />
            <circle cx={-22} cy={-208} r={5} fill={ORANGE} stroke={INK} strokeWidth={1.5} />
          </>
        ) : kind === "judge" ? (
          <>
            <path d="M-38,-250 H38 L54,-8 H-54Z" fill={jacket} stroke={INK} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" />
            <path d="M-20,-252 L0,-215 L20,-252Z" fill="#fff" stroke={INK} strokeWidth={4} />
          </>
        ) : (
          <>
            <rect x={-35} y={-250} width={70} height={142} rx={8} fill={jacket} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            <path d="M-12,-250 L12,-250 L0,-196Z" fill="#fff" />
            {kind === "orange" ? (
              <>
                <path d="M-35,-250 L-6,-250 L-22,-190Z" fill="#c95f17" stroke={INK} strokeWidth={4} />
                <path d="M35,-250 L6,-250 L22,-190Z" fill="#c95f17" stroke={INK} strokeWidth={4} />
                <rect x={16} y={-214} width={14} height={9} fill="#fff" stroke={ORANGE} strokeWidth={2} />
                <circle cx={-22} cy={-208} r={5} fill={ORANGE} stroke={INK} strokeWidth={1.5} />
              </>
            ) : (
              <>
                <rect x={-6} y={-248} width={12} height={74} fill="#2f6fc4" stroke={INK} strokeWidth={2} />
                <line x1={-6} y1={-226} x2={6} y2={-218} stroke="#fff" strokeWidth={4} />
                <line x1={-6} y1={-204} x2={6} y2={-196} stroke="#fff" strokeWidth={4} />
                <line x1={-6} y1={-182} x2={6} y2={-174} stroke="#fff" strokeWidth={4} />
                <circle cx={-22} cy={-208} r={5} fill={BLUE} stroke={INK} strokeWidth={1.5} />
              </>
            )}
          </>
        )}
        {/* subtle torso shading + highlight */}
        {kind === "judge" ? (
          <path d="M14,-250 H38 L54,-8 H20Z" fill="#000" opacity={0.18} />
        ) : (
          <>
            <path d="M-33,-246 Q-20,-180 -33,-112 L-14,-112 Q-24,-180 -14,-246Z" fill={SHADE} />
            <rect x={-33} y={-122} width={66} height={12} rx={5} fill={SHADE} />
            <rect x={-32} y={-248} width={6} height={138} rx={3} fill="#fff" opacity={0.12} />
          </>
        )}
        {carry === "folder" && <rect x={-48} y={-232} width={26} height={78} rx={3} fill="#3b7dd8" stroke={INK} strokeWidth={4} />}
        {/* arms */}
        <g stroke={INK} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
          <line x1={-30} y1={-245} x2={eL[0]} y2={eL[1]} />
          <line x1={30} y1={-245} x2={eR[0]} y2={eR[1]} />
        </g>
        <ellipse cx={eL[0]} cy={eL[1]} rx={11} ry={12} fill={INK} />
        <ellipse cx={eR[0]} cy={eR[1]} rx={11} ry={12} fill={INK} />
        {carry === "case" && (
          <g transform={`translate(${eL[0]} ${eL[1] + 10})`}>
            <rect x={-26} y={4} width={52} height={38} rx={5} fill={ORANGE} stroke={INK} strokeWidth={3.5} />
            <path d="M-10,4 V-4 H10 V4" fill="none" stroke={INK} strokeWidth={3.5} />
          </g>
        )}
        {carry === "mallet" && (
          <g transform={`translate(${eL[0]} ${eL[1]})`}>
            <line x1={0} y1={0} x2={0} y2={-34} stroke={WOOD_DARK} strokeWidth={6} />
            <rect x={-14} y={-52} width={28} height={20} rx={5} fill={WOOD} stroke={INK} strokeWidth={3.5} />
          </g>
        )}
        {heldL && <g transform={`translate(${eL[0]} ${eL[1]})`}>{heldL}</g>}
        {heldR && <g transform={`translate(${eR[0]} ${eR[1]})`}>{heldR}</g>}
        {/* head */}
        <g transform={`translate(0 -300) rotate(${tilt} 0 38)`}>
          <path d={headPath} fill={PAL.paper} stroke={INK} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" />
          {kind === "eng" && (
            <>
              <path d="M-37.2,-8 A38,38 0 0 1 37.2,-8 Q0,-24 -37.2,-8Z" fill={INK} />
              {ponytail && <path d="M-38,-20 Q-62,-6 -52,26 Q-44,6 -38,0Z" fill={INK} />}
              {!ponytail && (
                <g stroke={ORANGE} strokeWidth={4} fill="none">
                  <circle cx={-14} cy={-4} r={9} />
                  <circle cx={14} cy={-4} r={9} />
                  <line x1={-5} y1={-4} x2={5} y2={-4} />
                </g>
              )}
            </>
          )}
          {hairy && kind === "orange" && (
            <path d="M-37.5,-6 A38,38 0 0 1 37.5,-6 Q12,-26 -37.5,-6Z" fill={INK} />
          )}
          {hairy && kind === "blue" && (
            <>
              <path d="M-37.8,-4 A38,38 0 0 1 37.4,-10 Q-6,-20 -37.8,-4Z" fill={INK} />
              <path d="M-4,-36 Q-6,-28 -16,-24" stroke="#fff" strokeWidth={2} fill="none" />
            </>
          )}
          {/* inner crescent shading (left/bottom) + cheeks */}
          <CrescentCircle r={36} />
          <path d="M26,-27 A38,38 0 0 1 26,27 A30,38 0 0 0 26,-27Z" fill="#000" opacity={0.08} />
          <ellipse cx={-24} cy={10} rx={6} ry={3.5} fill="#f08a6a" opacity={0.3} />
          <ellipse cx={24} cy={10} rx={6} ry={3.5} fill="#f08a6a" opacity={0.3} />
          <ellipse cx={-14 + eyeX} cy={-4} rx={3.2} ry={eyeRy} fill={INK} />
          <ellipse cx={14 + eyeX} cy={-4} rx={3.2} ry={eyeRy} fill={INK} />
          <path d={`M-22,${-14 + raise} Q-14,${-19 + raise} -6,${-14 + raise}`} stroke={INK} strokeWidth={3.5} fill="none" strokeLinecap="round" />
          <path d={`M6,${-14 + raise} Q14,${-19 + raise} 22,${-14 + raise}`} stroke={INK} strokeWidth={3.5} fill="none" strokeLinecap="round" />
          <path d={`M-10,${mouthY} Q0,${mouthCtl} 10,${mouthY}`} stroke={INK} strokeWidth={3.8} fill="none" strokeLinecap="round" />
          {kind === "blue" && (
            <g stroke={INK} strokeWidth={3.5} fill="none">
              <rect x={-24} y={-11} width={20} height={14} />
              <rect x={4} y={-11} width={20} height={14} />
              <line x1={-4} y1={-5} x2={4} y2={-5} />
            </g>
          )}
        </g>
      </g>
    </g>
  );
};

// ───────────────────────────── Shared props ─────────────────────────────

export const Chair: React.FC<{ x: number; y: number; c: string }> = ({ x, y, c }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx={0} cy={62} rx={56} ry={8} fill="#000" opacity={0.2} />
    <rect x={-40} y={-90} width={80} height={70} rx={8} fill={WOOD} stroke={INK} strokeWidth={4} />
    <rect x={-32} y={-82} width={64} height={52} rx={6} fill={c} stroke={INK} strokeWidth={2.5} />
    <rect x={-46} y={-20} width={92} height={22} rx={6} fill={c} stroke={INK} strokeWidth={4} />
    <line x1={-38} y1={2} x2={-40} y2={60} stroke={INK} strokeWidth={5} />
    <line x1={38} y1={2} x2={40} y2={60} stroke={INK} strokeWidth={5} />
  </g>
);

export const Room: React.FC<{ f: number; chairs?: boolean; backBench?: boolean }> = ({ f, chairs = true, backBench = true }) => (
  <g>
    <rect x={-200} y={0} width={2400} height={1080} fill="#7a4e2c" />
    {new Array(14).fill(0).map((_, i) => (
      <g key={i}>
        <rect x={-180 + i * 170} y={40} width={150} height={520} fill="#875833" stroke={INK} strokeWidth={4} />
        <path d={`M${-160 + i * 170} 80 q${random(`pn${i}`) * 20} 200 0 440`} stroke={WOOD_DARK} strokeWidth={2} fill="none" opacity={0.6} />
      </g>
    ))}
    <g transform="translate(60 40)">
      <rect x={40} y={20} width={240} height={340} fill="#f2c979" stroke={INK} strokeWidth={5} />
      <path d="M0 0 Q40 200 10 480 L110 480 Q90 220 120 0Z" fill="#2f5a3e" stroke={INK} strokeWidth={5} />
      <path d="M320 0 Q280 200 310 480 L210 480 Q230 220 200 0Z" fill="#2f5a3e" stroke={INK} strokeWidth={5} />
    </g>
    <g transform="translate(1620 110) rotate(1.5)">
      <rect width={240} height={200} fill="#c9a24a" stroke={INK} strokeWidth={6} />
      <rect x={16} y={16} width={208} height={168} fill={PAPER} stroke={INK} strokeWidth={3} />
      <g stroke={INK} strokeWidth={4} fill="none">
        <line x1={120} y1={40} x2={120} y2={160} />
        <line x1={64} y1={62} x2={176} y2={62} />
        <path d="M64 62 l-24 50 h48z" fill={BLUE} fillOpacity={0.4} />
        <path d="M176 62 l-24 50 h48z" fill={ORANGE} fillOpacity={0.5} />
        <line x1={92} y1={162} x2={148} y2={162} />
      </g>
    </g>
    {backBench && (
      <g transform="translate(560 250)">
        <rect x={0} y={60} width={800} height={300} fill="#6b4325" stroke={INK} strokeWidth={6} />
        <rect x={-20} y={40} width={840} height={30} fill={WOOD} stroke={INK} strokeWidth={5} />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={30 + i * 190} y={100} width={160} height={230} fill={WOOD_DARK} stroke={INK} strokeWidth={3} />
        ))}
      </g>
    )}
    <rect x={-200} y={760} width={2400} height={320} fill="#4a301c" />
    {/* soft wall light wash, floor contact shade and baseboard shadow */}
    <rect x={-200} y={0} width={2400} height={760} fill="#ffe3a0" opacity={0.06} />
    <rect x={-200} y={740} width={2400} height={26} fill="#000" opacity={0.18} />
    <rect x={-200} y={760} width={2400} height={90} fill="#000" opacity={0.1} />
    {chairs && (
      <>
        {[0, 1, 2].map((i) => (
          <Chair key={`b${i}`} x={90 + i * 100} y={820 - i * 6} c={BLUE} />
        ))}
        {[0, 1, 2].map((i) => (
          <Chair key={`o${i}`} x={1480 + i * 120} y={820 - i * 6} c={ORANGE} />
        ))}
      </>
    )}
  </g>
);

// Front of the judge's bench (drawn after the judge so it hides the lower body)
export const BenchFront: React.FC<{ x: number; w?: number; top?: number }> = ({ x, w = 800, top = 620 }) => (
  <g transform={`translate(${x - w / 2} ${top})`}>
    <rect x={-10} y={226} width={w + 20} height={16} fill="#000" opacity={0.2} />
    <rect x={0} y={0} width={w} height={230} fill="#6b4325" stroke={INK} strokeWidth={6} />
    <rect x={0} y={0} width={w} height={34} fill="#000" opacity={0.12} />
    <rect x={-20} y={-18} width={w + 40} height={30} fill={WOOD} stroke={INK} strokeWidth={5} />
    {new Array(Math.floor(w / 190)).fill(0).map((_, i) => (
      <rect key={i} x={24 + i * 190} y={40} width={150} height={170} fill={WOOD_DARK} stroke={INK} strokeWidth={3} />
    ))}
  </g>
);

export const Gavel: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(-8) scale(${s})`}>
    <ellipse cx={-10} cy={28} rx={70} ry={6} fill="#000" opacity={0.22} />
    <rect x={-70} y={-12} width={110} height={14} rx={5} fill="#9a6a3e" stroke={INK} strokeWidth={4} />
    <rect x={20} y={-34} width={26} height={58} rx={8} fill="#7a4e2c" stroke={INK} strokeWidth={4} />
  </g>
);

export const Boxes: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx={0} cy={14} rx={136} ry={9} fill="#000" opacity={0.22} />
    <rect x={-120} y={-80} width={240} height={90} fill="#c9a97a" stroke={INK} strokeWidth={5} />
    <rect x={-100} y={-70} width={200} height={18} fill="#e6d3ad" stroke={INK} strokeWidth={3} />
    <rect x={-60} y={-40} width={120} height={20} fill="#fff" opacity={0.5} />
  </g>
);

export const Table: React.FC<{ boxes?: boolean }> = ({ boxes = true }) => (
  <g>
    <path d="M520 900 L2100 892 L2120 940 L500 950Z" fill="#a46b3c" stroke={INK} strokeWidth={6} />
    <rect x={500} y={946} width={1620} height={140} fill={WOOD} stroke={INK} strokeWidth={6} />
    <rect x={500} y={946} width={1620} height={34} fill="#000" opacity={0.18} />
    <path d="M520 900 L2100 892 L2120 940 L500 950Z" fill="#fff" opacity={0.05} />
    <Gavel x={640} y={880} />
    {boxes && <Boxes x={1700} y={860} />}
  </g>
);

// Close-up table filling the lower half over a softened room
export const CloseBg: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <g style={{ filter: "blur(7px)" }} opacity={0.75}>
      <Room f={f} chairs />
    </g>
    <rect x={-120} y={560} width={2160} height={540} fill="#a46b3c" stroke={INK} strokeWidth={6} />
    <rect x={-120} y={566} width={2160} height={40} fill="#000" opacity={0.12} />
    {new Array(9).fill(0).map((_, i) => (
      <path key={i} d={`M-120 ${600 + i * 55} q560 ${(i % 2 ? 1 : -1) * 14} 1100 0 t1060 0`} stroke={WOOD_DARK} strokeWidth={2.5} fill="none" opacity={0.5} />
    ))}
  </g>
);

export const CloseGavel: React.FC = () => <Gavel x={190} y={640} s={1.5} />;

export const Cert: React.FC<{ x?: number; y?: number; rot?: number; s?: number }> = ({ x = 0, y = 0, rot = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-55} y={-18} width={110} height={36} rx={18} fill="#fff6dc" stroke={INK} strokeWidth={4} />
    <ellipse cx={-55} cy={0} rx={10} ry={18} fill="#e9d9aa" stroke={INK} strokeWidth={3.5} />
    <rect x={-8} y={-19} width={16} height={38} fill="#c8402b" stroke={INK} strokeWidth={2.5} />
    <path d="M0,18 L-10,34 M0,18 L10,34" stroke="#c8402b" strokeWidth={5} />
  </g>
);

export const Check: React.FC<{ x?: number; y?: number; s?: number }> = ({ x = 0, y = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={26} fill="#fff" stroke={INK} strokeWidth={4} />
    <path d="M-12,2 L-3,12 L14,-10" stroke="#2f9e4f" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </g>
);

export const Chip: React.FC<{ x: number; y: number; s?: number; color?: string; fill?: string; glow?: number }> = ({
  x, y, s = 1, color = ORANGE, fill = "#fff2d9", glow = 0,
}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {glow > 0 && <circle r={90} fill={color} opacity={0.3 * glow} />}
    {new Array(5).fill(0).map((_, i) => (
      <g key={i} stroke={INK} strokeWidth={3}>
        <line x1={-36 + i * 18} y1={-52} x2={-36 + i * 18} y2={-40} />
        <line x1={-36 + i * 18} y1={40} x2={-36 + i * 18} y2={52} />
        <line x1={-52} y1={-36 + i * 18} x2={-40} y2={-36 + i * 18} />
        <line x1={40} y1={-36 + i * 18} x2={52} y2={-36 + i * 18} />
      </g>
    ))}
    <rect x={-40} y={-40} width={80} height={80} rx={6} fill={fill} stroke={color} strokeWidth={6} />
    <rect x={-22} y={-22} width={44} height={44} fill={color} opacity={0.55} stroke={INK} strokeWidth={2.5} />
  </g>
);

export const Agreement: React.FC<{ x: number; y: number; w: number; h: number; year: string }> = ({ x, y, w, h, year }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#fff6dc" stroke={INK} strokeWidth={5} />
    <text x={0} y={-h / 2 + 56} textAnchor="middle" fontFamily="'Comic Sans MS', cursive" fontSize={36} fontWeight={800} fill={INK}>
      AGREEMENT {year}
    </text>
    {new Array(7).fill(0).map((_, i) => (
      <line key={i} x1={-w / 2 + 40} x2={w / 2 - 40 - (i % 3) * 60} y1={-h / 2 + 100 + i * 42} y2={-h / 2 + 100 + i * 42} stroke="#9a8a68" strokeWidth={4} />
    ))}
  </g>
);

export const Sparkle: React.FC<{ x: number; y: number; s: number; o: number }> = ({ x, y, s, o }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M0,-10 L3,-3 L10,0 L3,3 L0,10 L-3,3 L-10,0 L-3,-3Z" fill="#ffd54a" opacity={o} stroke={INK} strokeWidth={0.8} />
);

export const WallCal: React.FC<{ x: number; y: number; label: string; flipAt: number; t: number; oldLabel?: string }> = ({ x, y, label, flipAt, t, oldLabel = "19XX" }) => {
  const p = interpolate(t, [flipAt, flipAt + 12], [0, 1], clamp);
  const shown = p < 0.5 ? oldLabel : label;
  const sy = Math.abs(Math.cos(p * Math.PI));
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-6} y={-6} width={192} height={212} fill="#d7d0bb" stroke={INK} strokeWidth={5} />
      <rect width={180} height={50} fill={ORANGE} stroke={INK} strokeWidth={4} />
      <rect y={50} width={180} height={150} fill={PAPER} stroke={INK} strokeWidth={4} />
      <g transform={`translate(0 50) scale(1 ${p > 0 && p < 1 ? Math.max(0.06, sy) : 1})`}>
        <text x={90} y={90} textAnchor="middle" fontFamily="'Comic Sans MS', cursive" fontSize={46} fontWeight={800} fill={INK}>
          {shown}
        </text>
      </g>
      {[30, 90, 150].map((cx) => (
        <circle key={cx} cx={cx} cy={4} r={6} fill="#999" stroke={INK} strokeWidth={2.5} />
      ))}
    </g>
  );
};


export const Crt: React.FC<{ x: number; y: number; f: number; id: string }> = ({ x, y, f, id }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-70} y={-60} width={140} height={110} rx={10} fill="#e4d8bc" stroke={INK} strokeWidth={5} />
    <rect x={-56} y={-48} width={112} height={80} rx={6} fill="#10261a" stroke={INK} strokeWidth={3} />
    {[0, 1, 2, 3].map((i) => (
      <rect key={i} x={-46} y={-38 + i * 16} width={30 + ((i * 29 + Math.floor(f / 10) * 7 + id.length) % 50)} height={5} fill="#5dff8a" />
    ))}
    <rect x={-40} y={50} width={80} height={14} fill="#d2c6a8" stroke={INK} strokeWidth={4} />
  </g>
);

