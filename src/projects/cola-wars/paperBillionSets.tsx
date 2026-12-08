import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { PB, PB_HAND_FONT } from "../../characters/PaperBillionChar";

/**
 * Crisp "Paper Billion" vector sets. 4px dark outlines, pastel-to-saturated fills, three parallax planes:
 * back 0.9x · mid (characters) 1.0x · foreground corner prop 1.25x.
 */
const INK = PB.ink;
const SW = 4;
const o = { stroke: INK, strokeWidth: SW, strokeLinejoin: "round", strokeLinecap: "round" } as const;

export type SetProps = { drift: number; children?: React.ReactNode };

const Plane: React.FC<{ drift: number; k: number; children: React.ReactNode }> = ({ drift, k, children }) => (
  <g transform={`translate(${drift * k} 0)`}>{children}</g>
);

const Cloud: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0,60 Q-10,20 36,24 Q50,-14 100,10 Q140,-6 156,36 Q196,40 184,70 Z" fill="#fff" {...o} />
  </g>
);

/* ───────────────────────── Suburb: house + white picket fence + car hood ───────────────────────── */
export const SuburbSet: React.FC<SetProps> = ({ drift, children }) => (
  <>
    <Plane drift={drift} k={0.9}>
      <defs>
        <linearGradient id="pbSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#bfe3f5" />
          <stop offset="1" stopColor="#fdf3d6" />
        </linearGradient>
      </defs>
      <rect x={-200} y={-60} width={2320} height={900} fill="url(#pbSky)" />
      <Cloud x={160} y={110} />
      <Cloud x={1280} y={70} s={1.3} />
      {/* distant trees */}
      {[60, 330, 1700, 1860].map((tx, i) => (
        <g key={tx}>
          <rect x={tx - 10} y={560} width={20} height={150} fill="#a9744a" {...o} />
          <circle cx={tx} cy={520} r={i % 2 ? 84 : 100} fill={i % 2 ? "#79c78a" : "#5fb878"} {...o} />
          <circle cx={tx - 30} cy={540} r={40} fill="rgba(0,0,0,0.08)" />
        </g>
      ))}
      {/* house */}
      <g>
        <rect x={1020} y={380} width={560} height={360} fill="#f7d9b6" {...o} />
        <rect x={1020} y={380} width={46} height={360} fill="rgba(0,0,0,0.1)" />
        <polygon points="990,390 1300,190 1610,390" fill="#d9534f" {...o} />
        <polygon points="990,390 1300,190 1300,390" fill="rgba(0,0,0,0.1)" />
        <rect x={1460} y={210} width={56} height={110} fill="#b9644a" {...o} />
        <rect x={1240} y={500} width={120} height={240} rx={6} fill={PB.teal} {...o} />
        <circle cx={1340} cy={626} r={7} fill="#facc15" {...o} />
        {[1070, 1430].map((wx) => (
          <g key={wx}>
            <rect x={wx} y={450} width={110} height={120} fill="#cdeaf7" {...o} />
            <path d={`M${wx + 55},450 V570 M${wx},510 H${wx + 110}`} stroke={INK} strokeWidth={3.5} />
            <rect x={wx - 10} y={570} width={130} height={14} fill="#fff" {...o} />
          </g>
        ))}
        <rect x={1200} y={730} width={200} height={14} fill="#e5ddd0" {...o} />
      </g>
      {/* lawn + path */}
      <rect x={-200} y={740} width={2320} height={400} fill="#a6dca0" {...o} />
      <polygon points="1240,744 1360,744 1520,1000 1060,1000" fill="#efe3cc" {...o} />
      {/* white picket fence */}
      <g>
        <rect x={-120} y={770} width={2200} height={14} fill="#fff" {...o} />
        <rect x={-120} y={840} width={2200} height={14} fill="#fff" {...o} />
        {Array.from({ length: 37 }).map((_, i) => (
          <path key={i} d={`M${-100 + i * 60},880 V796 L${-86 + i * 60},772 L${-72 + i * 60},796 V880 Z`} fill="#fff" {...o} />
        ))}
      </g>
      <rect x={-200} y={880} width={2320} height={300} fill="#8fd08a" />
    </Plane>
    <Plane drift={drift} k={1}>{children}</Plane>
    <Plane drift={drift} k={1.25}>
      {/* hood of a parked car, bottom-right corner */}
      <path d="M1180,1100 Q1220,930 1420,900 Q1700,880 1990,930 V1100 Z" fill="#e5484d" {...o} />
      <path d="M1230,1030 Q1300,950 1450,940 Q1700,930 1960,970" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth={10} strokeLinecap="round" />
      <path d="M1180,1100 Q1210,1010 1300,985 V1100 Z" fill="rgba(0,0,0,0.14)" />
      <path d="M1420,900 Q1470,820 1560,808 Q1760,800 1840,900 Z" fill="#cdeaf7" {...o} />
      {/* shrub, bottom-left */}
      <circle cx={40} cy={1060} r={120} fill="#5fb878" {...o} />
      <circle cx={190} cy={1090} r={90} fill="#79c78a" {...o} />
    </Plane>
  </>
);

/* ───────────────────────── Boardroom: window skyline, wall chart, table corner ───────────────────────── */
export const BoardroomSet: React.FC<SetProps> = ({ drift, children }) => (
  <>
    <Plane drift={drift} k={0.9}>
      <rect x={-200} y={-60} width={2320} height={1000} fill="#d9e6f2" />
      <rect x={-200} y={780} width={2320} height={300} fill="#c79a6b" {...o} />
      {/* big window with skyline */}
      <rect x={560} y={90} width={800} height={500} fill="#bfe3f5" {...o} />
      {[
        [600, 380, 90, 210, "#8fb4d6"],
        [700, 300, 110, 290, "#a7c4de"],
        [820, 400, 80, 190, "#7fa6cc"],
        [910, 250, 120, 340, "#93b6d8"],
        [1040, 360, 100, 230, "#a7c4de"],
        [1150, 310, 90, 280, "#8fb4d6"],
        [1250, 410, 100, 180, "#7fa6cc"],
      ].map(([bx, by, bw, bh, c], i) => (
        <rect key={i} x={bx as number} y={by as number} width={bw as number} height={bh as number} fill={c as string} {...o} />
      ))}
      <path d="M960,90 V590 M560,340 H1360" stroke={INK} strokeWidth={SW} />
      <rect x={550} y={582} width={820} height={22} fill="#fff" {...o} />
      {/* framed bar chart */}
      <g transform="translate(120 190)">
        <rect width={300} height={220} fill="#fffaf0" {...o} />
        {[60, 110, 90, 150, 190].map((bh, i) => (
          <rect key={i} x={30 + i * 50} y={200 - bh} width={34} height={bh} fill={i === 4 ? PB.coke : "#7fa6cc"} {...o} strokeWidth={3} />
        ))}
      </g>
      {/* flag + plant */}
      <g transform="translate(1560 210)">
        <rect width={260} height={170} fill="#fffaf0" {...o} />
        <circle cx={130} cy={85} r={52} fill={PB.pepsi} {...o} />
      </g>
      {/* pendant lamps */}
      {[460, 1460].map((lx) => (
        <g key={lx}>
          <path d={`M${lx},-20 V120`} stroke={INK} strokeWidth={SW} />
          <path d={`M${lx - 70},190 Q${lx},60 ${lx + 70},190 Z`} fill="#facc15" {...o} />
        </g>
      ))}
    </Plane>
    <Plane drift={drift} k={1}>{children}</Plane>
    <Plane drift={drift} k={1.25}>
      {/* long conference table in front of the standing characters */}
      <rect x={-200} y={850} width={2320} height={300} fill="#b9814f" {...o} />
      <rect x={-200} y={850} width={2320} height={26} fill="#d9a56f" {...o} />
      <rect x={-200} y={1010} width={2320} height={14} fill="rgba(0,0,0,0.16)" />
      {/* papers, coffee cup */}
      <g transform="translate(300 900) rotate(-4)">
        <rect width={170} height={110} fill="#fffaf0" {...o} />
        <path d="M18,30 H150 M18,56 H130 M18,82 H100" stroke={INK} strokeWidth={3} opacity={0.5} />
      </g>
      <g transform="translate(1520 884)">
        <path d="M0,0 H80 L70,84 Q40,96 10,84 Z" fill="#fff" {...o} />
        <path d="M80,18 Q118,22 108,52 Q100,66 74,62" fill="none" stroke={INK} strokeWidth={SW} />
        <ellipse cx={40} cy={4} rx={40} ry={9} fill="#6b4423" {...o} />
      </g>
    </Plane>
  </>
);

/* ───────────────────────── Storefront: awning shop on a sidewalk with a crate stack ───────────────────────── */
export const StorefrontSet: React.FC<SetProps> = ({ drift, children }) => (
  <>
    <Plane drift={drift} k={0.9}>
      <rect x={-200} y={-60} width={2320} height={900} fill="#f9e3c2" />
      {/* neighbouring buildings */}
      <rect x={-100} y={140} width={360} height={640} fill="#c9d8f0" {...o} />
      <rect x={1640} y={100} width={420} height={680} fill="#f2c6c0" {...o} />
      {[0, 1, 2].map((r) => [0, 1].map((c) => <rect key={`${r}${c}`} x={-40 + c * 150} y={200 + r * 170} width={90} height={110} fill="#fffaf0" {...o} />))}
      {[0, 1, 2].map((r) => [0, 1].map((c) => <rect key={`b${r}${c}`} x={1700 + c * 160} y={170 + r * 170} width={96} height={110} fill="#fffaf0" {...o} />))}
      {/* the shop */}
      <rect x={380} y={230} width={1160} height={550} fill="#ffd9a0" {...o} />
      <rect x={380} y={230} width={1160} height={100} fill="#2f7f86" {...o} />
      <text x={960} y={304} textAnchor="middle" fontFamily={PB_HAND_FONT} fontSize={72} fill="#fff" stroke={INK} strokeWidth={6} paintOrder="stroke" strokeLinejoin="round">
        CORNER SODA SHOP
      </text>
      {/* striped awning */}
      {Array.from({ length: 12 }).map((_, i) => (
        <path key={i} d={`M${360 + i * 100},350 H${460 + i * 100} V420 Q${410 + i * 100},452 ${360 + i * 100},420 Z`} fill={i % 2 ? "#fff" : PB.coke} {...o} />
      ))}
      <rect x={440} y={470} width={440} height={280} fill="#cdeaf7" {...o} />
      <rect x={1040} y={470} width={440} height={280} fill="#cdeaf7" {...o} />
      <rect x={910} y={470} width={100} height={310} rx={4} fill="#c79a6b" {...o} />
      {[[500, 650], [1100, 650]].map(([bx, by]) => (
        <g key={bx}>
          <rect x={bx} y={by} width={44} height={88} rx={10} fill={PB.coke} {...o} />
          <rect x={bx + 70} y={by + 8} width={44} height={80} rx={10} fill={PB.pepsi} {...o} />
          <rect x={bx + 140} y={by} width={44} height={88} rx={10} fill="#facc15" {...o} />
        </g>
      ))}
      {/* sidewalk + street */}
      <rect x={-200} y={780} width={2320} height={170} fill="#e5ddd0" {...o} />
      <path d="M-200,860 H2120 M300,780 V950 M900,780 V950 M1500,780 V950" stroke={INK} strokeWidth={3} opacity={0.35} />
      <rect x={-200} y={950} width={2320} height={200} fill="#7a8794" {...o} />
      <path d="M0,1040 H200 M360,1040 H560 M720,1040 H920 M1080,1040 H1280 M1440,1040 H1640 M1800,1040 H2000" stroke="#fff" strokeWidth={10} strokeLinecap="round" />
    </Plane>
    <Plane drift={drift} k={1}>{children}</Plane>
    <Plane drift={drift} k={1.25}>
      {/* crate stack, bottom-right */}
      {[[1560, 930, 200, 150], [1760, 960, 180, 130], [1640, 800, 190, 130]].map(([cx, cy, cw, ch], i) => (
        <g key={i}>
          <rect x={cx} y={cy} width={cw} height={ch} fill="#d9a56f" {...o} />
          <path d={`M${cx},${cy + ch / 3} H${cx + cw} M${cx},${cy + (2 * ch) / 3} H${cx + cw}`} stroke={INK} strokeWidth={3} />
          <rect x={cx} y={cy} width={cw} height={14} fill="rgba(255,255,255,0.3)" />
        </g>
      ))}
      {/* parking meter, bottom-left */}
      <rect x={90} y={720} width={16} height={380} fill="#8a96a3" {...o} />
      <rect x={52} y={640} width={92} height={110} rx={30} fill="#5a6b7c" {...o} />
      <circle cx={98} cy={690} r={22} fill="#cdeaf7" {...o} />
    </Plane>
  </>
);

/* ───────────────────────── Stage: 12-frame fade-in, smooth inOut-cubic camera ───────────────────────── */
export const PB_FADE_FRAMES = 12;

export const PBStage: React.FC<{
  frames: number;
  zoom?: number;
  origin?: string;
  pan?: number;
  children: (drift: number) => React.ReactNode;
}> = ({ frames, zoom = 0.05, origin = "50% 60%", pan = 14, children }) => {
  const f = useCurrentFrame();
  const p = Easing.inOut(Easing.cubic)(interpolate(f, [0, frames - 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const fade = interpolate(f, [0, PB_FADE_FRAMES], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const drift = interpolate(p, [0, 1], [-pan, pan]);
  return (
    <AbsoluteFill style={{ backgroundColor: "#f6ecd6", opacity: fade, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${1 + zoom * p})`, transformOrigin: origin }}>
        <svg viewBox="0 0 1920 1080" width="100%" height="100%">
          {children(drift)}
        </svg>
      </AbsoluteFill>
      {/* soft warm vignette keeps the flat vectors from feeling sterile */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(255,246,220,0) 55%, rgba(60,40,20,0.22) 100%)", pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};
