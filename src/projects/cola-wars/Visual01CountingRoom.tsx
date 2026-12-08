import React from "react";
import { AbsoluteFill, interpolate, random, useCurrentFrame } from "remotion";
import { PaperBillionChar, PB, PB_SHOULDER } from "../../characters/PaperBillionChar";
import { DiagonalLight, ease, INK_BOLD, stop15 } from "../../kit/Studio";

/**
 * Cola wars · Visual 1 (0:00–0:04): "For decades, two rival soda giants fought for every single dollar."
 * Characters: Paper Billion pill-bodied execs (PaperBillionChar). Machines: thin ink arms, chunky 3D cash bricks, dark-brown shelves,
 * grey-green wall panel with clock + sticky note, hard-edged shadow wedge in the top-left.
 * Planes: vault wall 0.9x · table/machines/executives 1.0x · foreground bricks 1.25x.
 */
export const COLA01_FRAMES = 120;

// muted olive cash palette (matches the reference)
const B_FRONT = "#789a69";
const B_SIDE = "#5d7d50";
const B_TOP = "#a3c093";
const BAND = "#ddd6bb";
const SHADE = "rgba(70,60,45,0.22)";
const TABLE_TOP = 800;

/** 3D cash brick: front face, lighter top face, tan paper band. (x,y) = top-left of the front face. */
const Brick: React.FC<{ x: number; y: number; w: number; h: number; rot?: number }> = ({ x, y, w, h, rot = 0 }) => {
  const dy = h * 0.42;
  const dx = w * 0.07;
  return (
    <g transform={`rotate(${rot} ${x + w / 2} ${y + h / 2})`} strokeLinejoin="round" strokeLinecap="round">
      <polygon points={`${x},${y} ${x + w},${y} ${x + w - dx},${y - dy} ${x + dx},${y - dy}`} fill={B_TOP} stroke={INK_BOLD} strokeWidth={5} />
      <rect x={x + w * 0.4} y={y - dy} width={w * 0.2} height={dy} fill={BAND} opacity={0} />
      <polygon points={`${x + w * 0.42},${y} ${x + w * 0.58},${y} ${x + w * 0.58 - dx * 0.8},${y - dy} ${x + w * 0.42 + dx * 0.8},${y - dy}`} fill={BAND} stroke={INK_BOLD} strokeWidth={3.5} />
      <rect x={x} y={y} width={w} height={h} fill={B_FRONT} stroke={INK_BOLD} strokeWidth={5} />
      <rect x={x} y={y + h * 0.62} width={w} height={h * 0.38} fill={B_SIDE} />
      <rect x={x + w * 0.42} y={y} width={w * 0.16} height={h} fill={BAND} stroke={INK_BOLD} strokeWidth={3.5} />
      <line x1={x + 6} y1={y + h * 0.36} x2={x + w * 0.42} y2={y + h * 0.36} stroke={INK_BOLD} strokeWidth={2.5} opacity={0.5} />
      <line x1={x + w * 0.58} y1={y + h * 0.36} x2={x + w - 6} y2={y + h * 0.36} stroke={INK_BOLD} strokeWidth={2.5} opacity={0.5} />
      <rect x={x} y={y} width={w * 0.07} height={h} fill={SHADE} />
      <rect x={x} y={y} width={w} height={h} fill="none" stroke={INK_BOLD} strokeWidth={5} />
    </g>
  );
};

/** Front-view bundle used to fill the shelves. */
const Bundle: React.FC<{ x: number; y: number; w: number; h: number }> = ({ x, y, w, h }) => (
  <g strokeLinejoin="round">
    <rect x={x} y={y} width={w} height={h} fill={B_FRONT} stroke={INK_BOLD} strokeWidth={4} />
    <rect x={x + w * 0.4} y={y} width={w * 0.2} height={h} fill={BAND} stroke={INK_BOLD} strokeWidth={3} />
    {[0.33, 0.66].map((p) => (
      <line key={p} x1={x} y1={y + h * p} x2={x + w} y2={y + h * p} stroke={INK_BOLD} strokeWidth={2.6} opacity={0.55} />
    ))}
    <rect x={x} y={y + h * 0.7} width={w} height={h * 0.3} fill="rgba(35,27,21,0.14)" />
  </g>
);

const Shelves: React.FC = () => {
  const rows = [-20, 150, 320, 490, 650];
  const cells: React.ReactNode[] = [];
  rows.forEach((ry, r) => {
    for (let i = 0; i < 14; i++) {
      const x = -30 + i * 150 + (r % 2 ? 40 : 0);
      if (x > 940 && x < 1520) continue; // wall panel zone
      cells.push(<Bundle key={`${r}-${i}`} x={x} y={ry} w={128 + random(`w${r}${i}`) * 8} h={96} />);
    }
  });
  return (
    <g>
      <rect x={-100} y={-60} width={2200} height={900} fill="#4b3a2b" />
      {cells}
      {rows.map((ry) => (
        <rect key={ry} x={-100} y={ry + 100} width={2200} height={18} fill="#5a4531" stroke={INK_BOLD} strokeWidth={4.5} />
      ))}
      {/* grey-green wall panel in the centre */}
      <rect x={950} y={-60} width={560} height={900} fill="#9b9b83" stroke={INK_BOLD} strokeWidth={5} />
      <rect x={950} y={-60} width={40} height={900} fill="rgba(35,27,21,0.14)" />
    </g>
  );
};

const Clock: React.FC<{ f: number }> = ({ f }) => {
  const min = 30 + (f / 30) * 6;
  return (
    <g transform="translate(1232 70)">
      <circle r={110} fill="#f4ecd0" stroke={INK_BOLD} strokeWidth={6} />
      <path d="M-100,10 A100,100 0 0 0 40,98 A110,100 0 0 1 -100,10Z" fill={SHADE} />
      <line x1={0} y1={0} x2={0} y2={-62} stroke={INK_BOLD} strokeWidth={7} strokeLinecap="round" transform={`rotate(${min / 12 + 60})`} />
      <line x1={0} y1={0} x2={0} y2={-86} stroke={INK_BOLD} strokeWidth={5} strokeLinecap="round" transform={`rotate(${Math.floor(min / 6) * 6})`} />
      <circle r={7} fill={INK_BOLD} />
    </g>
  );
};

const Sticky: React.FC = () => (
  <g transform="translate(1010 225) rotate(-1)">
    <rect width={236} height={140} fill="#efe3bf" stroke={INK_BOLD} strokeWidth={4.5} />
    <rect y={106} width={236} height={34} fill={SHADE} />
    {["COUNT IT", "TWICE"].map((t, i) => (
      <text key={t} x={118} y={62 + i * 52} textAnchor="middle" fontFamily="'Bradley Hand','Segoe Print','Chalkboard SE','Comic Sans MS',cursive" fontWeight={800} fontSize={48} fill="#8a3a2a">
        {t}
      </text>
    ))}
  </g>
);

type M = { x: number; y: number; w: number; h: number; value: number; rate: number };
const MACHINES: M[] = [
  { x: 330, y: 640, w: 540, h: 250, value: 34, rate: 1.5 },
  { x: 930, y: 640, w: 540, h: 250, value: 3204, rate: 1.8 },
];

const Machine: React.FC<{ m: M; f: number; bundleX: number; seed: number }> = ({ m, f, bundleX, seed }) => {
  const sf = stop15(f);
  const v = String(Math.floor(m.value + sf * m.rate) % 10000).padStart(4, "0");
  const sx = m.x + 237;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {/* top face + body */}
      <polygon points={`${m.x + 14},${m.y - 36} ${m.x + m.w - 14},${m.y - 30} ${m.x + m.w},${m.y} ${m.x},${m.y}`} fill="#8e9296" stroke={INK_BOLD} strokeWidth={5.5} />
      <rect x={m.x} y={m.y} width={m.w} height={m.h} fill="#696d71" stroke={INK_BOLD} strokeWidth={5.5} />
      <path d={`M${m.x},${m.y} h40 q-14 ${m.h / 2} 0 ${m.h} h-40Z`} fill="rgba(35,27,21,0.16)" />
      <rect x={m.x} y={m.y + m.h - 36} width={m.w} height={36} fill="rgba(35,27,21,0.16)" />
      {/* LED display */}
      <rect x={sx} y={m.y + 62} width={150} height={104} rx={6} fill="#1b2420" stroke={INK_BOLD} strokeWidth={5} />
      <text x={sx + 75} y={m.y + 134} textAnchor="middle" fontFamily="'Bradley Hand','Chalkboard SE','Comic Sans MS',cursive" fontWeight={700} fontSize={56} fill="#8ff0b0" style={{ filter: "drop-shadow(0 0 5px #5dff9a)" }}>
        {v}
      </text>
      {/* indicator lights */}
      <circle cx={m.x + 436} cy={m.y + 124} r={16} fill={stop15(f) % 12 < 8 ? "#e0472b" : "#8a2c1e"} stroke={INK_BOLD} strokeWidth={4.5} />
      <circle cx={m.x + 486} cy={m.y + 120} r={16} fill={stop15(f) % 20 < 10 ? "#f2c936" : "#9a8128"} stroke={INK_BOLD} strokeWidth={4.5} />
      {/* output slot + tray */}
      <rect x={m.x + 230} y={m.y + m.h - 30} width={300} height={16} fill="#15110e" stroke={INK_BOLD} strokeWidth={3.5} />
      <polygon points={`${m.x + 250},${m.y + m.h + 14} ${m.x + 560},${m.y + m.h + 14} ${m.x + 640},${m.y + m.h + 40} ${m.x + 240},${m.y + m.h + 40}`} fill="#1d1813" stroke={INK_BOLD} strokeWidth={4.5} />
      {/* bills sliding out of the slot */}
      {[0, 1, 2].map((i) => {
        const p = ((sf * 2 + i * 34 + seed * 20) % 102) / 102;
        return (
          <g key={i} transform={`translate(${m.x + 270 + p * 170} ${m.y + m.h - 6 + p * 34}) rotate(${-10 + p * 20 + i * 6})`} opacity={p > 0.92 ? 0 : 1}>
            <rect width={120} height={52} rx={3} fill="#9cc08a" stroke={INK_BOLD} strokeWidth={4} />
            <ellipse cx={60} cy={26} rx={16} ry={14} fill="none" stroke={INK_BOLD} strokeWidth={2.5} opacity={0.6} />
          </g>
        );
      })}
      {/* banknote pile + rubber bands on the table */}
      <g transform={`translate(${m.x + 360} ${m.y + m.h + 6})`}>
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={i * 36 - 20} y={-4 + (i % 2) * 8} width={110} height={46} rx={3} fill="#a3c493" stroke={INK_BOLD} strokeWidth={4} transform={`rotate(${-18 + i * 14} ${i * 36 + 30} 20)`} />
        ))}
        <ellipse cx={170} cy={30} rx={22} ry={9} fill="none" stroke="#d9482b" strokeWidth={4} />
        <ellipse cx={206} cy={36} rx={22} ry={9} fill="none" stroke="#f2c936" strokeWidth={4} />
      </g>
      {/* big bundle resting on top of the machine */}
      <Brick x={bundleX} y={m.y - 64 + (sf % 20 < 10 ? 0 : 2)} w={310} h={72} />
    </g>
  );
};

type Dir = 1 | -1;

const CHAR_SCALE = 1.75;
const FEET_Y = 1043; // pill hem + legs sit behind the counting table

/** Pill-bodied Paper Billion exec. The body is drawn behind the table; the arms layer carries the feeding gesture. */
const Exec: React.FC<{ cx: number; dir: Dir; f: number; who: "coke" | "pepsi"; m: M; seed: number; part: "body" | "arms" }> = ({ cx, dir, f, who, m, seed, part }) => {
  const sf = stop15(f);
  if (part === "body") {
    return (
      <PaperBillionChar
        x={cx}
        y={FEET_Y}
        scale={CHAR_SCALE}
        dir={dir}
        outfit="suit"
        side={who}
        hair={who === "coke" ? "brown" : "charcoal"}
        glasses={who === "coke"}
        mustache={who === "pepsi"}
        arms={false}
        shadow={false}
        seed={seed}
      />
    );
  }

  // feeding gesture: lift a bundle from the table, carry it to the top of the machine
  const breathe = Math.sin((sf + seed * 9) / 18) * 2.2 * 0.6 * CHAR_SCALE;
  const ph = ((sf + seed * 11) % 40) / 40;
  const q = ease(Math.min(1, ph / 0.7));
  const pick = { x: cx + dir * 150, y: TABLE_TOP + 70 };
  const hop = { x: dir === 1 ? m.x + 120 : m.x + m.w - 120, y: m.y - 78 };
  const hx = pick.x + (hop.x - pick.x) * q;
  const hy = pick.y + (hop.y - pick.y) * q - Math.sin(q * Math.PI) * 60;
  const holding = ph < 0.72;
  const shY = FEET_Y + PB_SHOULDER.y * CHAR_SCALE + breathe;
  const sh = { x: cx + dir * PB_SHOULDER.x * CHAR_SCALE, y: shY };
  const shO = { x: cx - dir * PB_SHOULDER.x * CHAR_SCALE, y: shY };
  const off = { x: cx - dir * 200, y: TABLE_TOP + 40 + Math.sin(sf / 12) * 3 };

  return (
    <g>
      <g stroke={PB.ink} strokeWidth={6} fill="none" strokeLinecap="round">
        <path d={`M${shO.x},${shO.y} Q${(shO.x + off.x) / 2 - dir * 20},${(shO.y + off.y) / 2 + 40} ${off.x},${off.y}`} />
        <path d={`M${sh.x},${sh.y} Q${(sh.x + hx) / 2},${(sh.y + hy) / 2 + 70} ${hx},${hy}`} />
      </g>
      <circle cx={off.x} cy={off.y} r={19} fill={PB.skinLo} stroke={PB.ink} strokeWidth={4.5} />
      {holding && (
        <g transform={`translate(${hx - 70} ${hy - 6})`}>
          <Brick x={0} y={0} w={150} h={46} />
        </g>
      )}
      <circle cx={hx} cy={hy} r={19} fill={PB.skinLo} stroke={PB.ink} strokeWidth={4.5} />
    </g>
  );
};

export const Visual01CountingRoom: React.FC = () => {
  const f = useCurrentFrame();
  const p = ease(interpolate(f, [0, COLA01_FRAMES - 1], [0, 1], { extrapolateRight: "clamp" }));
  const scale = 1 + 0.04 * p; // 4% dolly push, inOut cubic
  const fade = interpolate(f, [0, 12], [0, 1], { extrapolateRight: "clamp" }); // 12-frame crossfade in
  const drift = interpolate(p, [0, 1], [-14, 14]);

  return (
    <AbsoluteFill style={{ backgroundColor: "#1a1008", opacity: fade, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${scale})`, transformOrigin: "50% 62%" }}>
        <svg viewBox="0 0 1920 1080" width="100%" height="100%">
          <g>
            {/* z10 background 0.9x */}
            <g transform={`translate(${drift * 0.9} 0)`}>
              <Shelves />
              <Clock f={f} />
              <Sticky />
            </g>
            {/* z20 midground 1.0x */}
            <g transform={`translate(${drift} 0)`}>
              <Exec cx={330} dir={1} f={f} who="coke" m={MACHINES[0]} seed={1} part="body" />
              <Exec cx={1580} dir={-1} f={f} who="pepsi" m={MACHINES[1]} seed={3} part="body" />
              {/* counting table: top plane + dark front */}
              <rect x={-200} y={TABLE_TOP} width={2320} height={190} fill="#a98a63" stroke={INK_BOLD} strokeWidth={5.5} />
              <rect x={-200} y={TABLE_TOP} width={2320} height={20} fill="rgba(35,27,21,0.18)" />
              <rect x={-200} y={990} width={2320} height={200} fill="#6b4f35" stroke={INK_BOLD} strokeWidth={5.5} />
              <rect x={-200} y={990} width={2320} height={14} fill="rgba(35,27,21,0.2)" />
              <Machine m={MACHINES[0]} f={f} bundleX={MACHINES[0].x + 70} seed={0} />
              <Machine m={MACHINES[1]} f={f} bundleX={MACHINES[1].x + 190} seed={1} />
              {/* bricks waiting on the table */}
              <Brick x={140} y={900} w={300} h={72} />
              <Brick x={1210} y={880} w={250} h={70} rot={-2} />
              <Brick x={-70} y={800} w={170} h={80} />
              <Brick x={-70} y={880} w={170} h={80} />
              <Exec cx={330} dir={1} f={f} who="coke" m={MACHINES[0]} seed={1} part="arms" />
              <Exec cx={1580} dir={-1} f={f} who="pepsi" m={MACHINES[1]} seed={3} part="arms" />
            </g>
            {/* z30 foreground 1.25x: oversized bricks framing the bottom corners */}
            <g transform={`translate(${drift * 1.25} 0)`}>
              <Brick x={-60} y={990} w={650} h={150} />
              <Brick x={1190} y={1040} w={800} h={130} rot={-1.5} />
            </g>
          </g>
          {/* hard-edged shadow wedge from the top-left = edge of the warm diagonal light */}
          <polygon points="-20,-20 480,-20 -20,700" fill="rgba(18,10,4,0.5)" />
          <polygon points="480,-20 560,-20 -20,780 -20,700" fill="rgba(255,244,205,0.07)" />
        </svg>
        <DiagonalLight f={f} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
