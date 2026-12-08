import { loadFont } from "@remotion/google-fonts/PatrickHand";
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame } from "remotion";

const { fontFamily } = loadFont();

export const BANKRUPTCY_SCENE_FRAMES = 120; // 0:00–0:04 @ 30fps

const INK = "#1a1410";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.inOut(Easing.cubic);

// Wobbly "boiling" hand-inked look: displacement noise re-seeded every few frames
const Boil: React.FC<{ id: string; seed: number; scale: number }> = ({ id, seed, scale }) => (
  <filter id={id} x="-5%" y="-5%" width="110%" height="110%">
    <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves={2} seed={seed} result="n" />
    <feDisplacementMap in="SourceGraphic" in2="n" scale={scale} />
  </filter>
);

const Scribble: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  gap?: number;
  opacity?: number;
}> = ({ x, y, w, h, gap = 12, opacity = 0.35 }) => (
  <g stroke={INK} strokeWidth={1.8} opacity={opacity} strokeLinecap="round">
    {Array.from({ length: Math.floor((w + h) / gap) }, (_, i) => {
      const o = i * gap;
      const x1 = x + Math.min(o, w);
      const y1 = y + Math.max(0, o - w);
      const x2 = x + Math.max(0, o - h);
      const y2 = y + Math.min(o, h);
      return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />;
    })}
  </g>
);

const Paper: React.FC<{ x: number; y: number; w?: number; h?: number; rot: number }> = ({
  x,
  y,
  w = 150,
  h = 18,
  rot,
}) => (
  <g transform={`rotate(${rot} ${x + w / 2} ${y})`}>
    <rect x={x} y={y - h} width={w} height={h} fill="#d9cfb4" stroke={INK} strokeWidth={3} />
    <line x1={x + 10} x2={x + w - 30} y1={y - h / 2} y2={y - h / 2} stroke={INK} strokeWidth={1.5} opacity={0.5} />
  </g>
);

const Background: React.FC<{ frame: number }> = ({ frame }) => {
  const flicker = 0.9 + Math.sin(frame / 5) * 0.04 + Math.sin(frame / 2.3) * 0.03;
  const calSway = Math.sin(frame / 18) * 0.8;
  const pageCurl = interpolate(frame, [30, 60, 90], [0, 5, 2], clamp);

  return (
    <g>
      {/* wall */}
      <rect width={1920} height={900} fill="#6b6056" />
      <rect y={0} width={1920} height={900} fill="#4b413a" opacity={0.35} />
      <Scribble x={0} y={0} w={1920} h={900} gap={26} opacity={0.08} />
      {/* wainscot */}
      <rect y={700} width={1920} height={210} fill="#4a3a2e" stroke={INK} strokeWidth={4} />
      {[200, 520, 840, 1160, 1480, 1800].map((x) => (
        <rect key={x} x={x - 120} y={725} width={240} height={160} fill="none" stroke={INK} strokeWidth={3} opacity={0.6} />
      ))}
      {/* floor */}
      <rect y={900} width={1920} height={180} fill="#3a2c22" stroke={INK} strokeWidth={4} />
      {[0, 1, 2, 3, 4].map((i) => (
        <line key={i} x1={0} x2={1920} y1={930 + i * 38} y2={930 + i * 38} stroke={INK} strokeWidth={2} opacity={0.5} />
      ))}
      {[150, 480, 790, 1100, 1420, 1750].map((x, i) => (
        <line key={x} x1={x} x2={x + (i % 2 ? 30 : -30)} y1={900} y2={1080} stroke={INK} strokeWidth={2} opacity={0.35} />
      ))}

      {/* window with slatted blinds */}
      <g>
        <rect x={110} y={110} width={340} height={560} fill="#2a2420" stroke={INK} strokeWidth={6} />
        <rect x={130} y={130} width={300} height={520} fill="#8fa6b8" />
        <rect x={130} y={130} width={300} height={520} fill="#c9dae6" opacity={0.35} />
        {Array.from({ length: 21 }, (_, i) => {
          const y = 130 + i * 25;
          const sway = Math.sin(frame / 22 + i * 0.4) * 1.2;
          return (
            <g key={i}>
              <rect x={130} y={y} width={300} height={15 + sway} fill="#b9ad98" stroke={INK} strokeWidth={2.5} />
              <line x1={135} x2={425} y1={y + 3} y2={y + 3} stroke="#e5dcc8" strokeWidth={2} opacity={0.7} />
            </g>
          );
        })}
        <line x1={280} x2={280} y1={130} y2={650} stroke={INK} strokeWidth={2} opacity={0.6} />
        <rect x={95} y={665} width={370} height={22} fill="#3d3128" stroke={INK} strokeWidth={4} />
        {/* potted plant on sill */}
        <path d="M360 665 l8 -42 h46 l8 42 z" fill="#7c4a34" stroke={INK} strokeWidth={3} />
        <path d="M390 623 q-30 -50 -8 -80 M390 623 q4 -60 30 -76 M390 623 q36 -30 52 -50" stroke="#4d6b3f" strokeWidth={6} fill="none" strokeLinecap="round" />
      </g>

      {/* cool blue light shafts from the window */}
      <g opacity={0.2}>
        <polygon points="130,130 430,130 900,900 330,900" fill="#9cc4e6" />
        <polygon points="130,260 430,260 760,900 480,900" fill="#9cc4e6" opacity={0.6} />
      </g>

      {/* hat stand */}
      <g stroke={INK} strokeWidth={5} strokeLinecap="round" fill="none">
        <line x1={475} x2={475} y1={300} y2={900} />
        <path d="M475 330 q-40 -10 -50 20 M475 330 q40 -10 50 20 M475 400 q-36 -8 -44 18 M475 400 q36 -8 44 18" />
      </g>

      {/* wall calendar */}
      <g transform={`rotate(${calSway} 1150 150)`}>
        <path d="M1150 150 L1060 230 M1150 150 L1240 230" stroke={INK} strokeWidth={3} fill="none" />
        <circle cx={1150} cy={148} r={7} fill="#c8b890" stroke={INK} strokeWidth={3} />
        <rect x={1020} y={225} width={260} height={340} fill="#e6dcc0" stroke={INK} strokeWidth={5} />
        <rect x={1020} y={225} width={260} height={100} fill="#a8432f" stroke={INK} strokeWidth={5} />
        <text
          x={1150}
          y={304}
          textAnchor="middle"
          fontFamily={fontFamily}
          fontSize={86}
          fontWeight="bold"
          fill="#f1e8cf"
          stroke={INK}
          strokeWidth={2}
          paintOrder="stroke"
        >
          1923
        </text>
        {/* grid of day cells (no numerals) */}
        {[0, 1, 2, 3, 4].map((r) =>
          [0, 1, 2, 3, 4, 5, 6].map((c) => (
            <rect
              key={`${r}-${c}`}
              x={1034 + c * 34}
              y={345 + r * 42}
              width={34}
              height={42}
              fill="none"
              stroke={INK}
              strokeWidth={1.8}
              opacity={0.55}
            />
          )),
        )}
        {/* red X marks for crossed-out days */}
        {[
          [0, 1],
          [0, 2],
          [0, 3],
          [1, 0],
          [1, 1],
          [1, 2],
          [1, 3],
          [1, 4],
        ].map(([r, c]) => (
          <path
            key={`${r}-${c}`}
            d={`M${1040 + c * 34} ${352 + r * 42} l22 28 m0 -28 l-22 28`}
            stroke="#8e2a1e"
            strokeWidth={3}
            strokeLinecap="round"
            opacity={0.8}
          />
        ))}
        {/* curling corner */}
        <path
          d={`M1280 ${565 - 40 - pageCurl} L${1240 - pageCurl} 565 L1280 565 Z`}
          fill="#cfc4a6"
          stroke={INK}
          strokeWidth={3}
        />
      </g>

      {/* filing cabinet */}
      <g>
        <rect x={1660} y={470} width={210} height={440} fill="#7a5a3c" stroke={INK} strokeWidth={5} />
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <rect x={1674} y={484 + i * 142} width={182} height={128} fill="#8c6a48" stroke={INK} strokeWidth={4} />
            <rect x={1730} y={500 + i * 142} width={70} height={30} fill="#d9cfb4" stroke={INK} strokeWidth={3} />
            <rect x={1742} y={560 + i * 142} width={46} height={12} rx={6} fill="#c9a24a" stroke={INK} strokeWidth={3} />
          </g>
        ))}
        <Scribble x={1664} y={474} w={190} h={430} gap={16} opacity={0.12} />
        {/* stack of folders on top */}
        <Paper x={1690} y={470} w={150} h={16} rot={-2} />
        <Paper x={1700} y={454} w={140} h={14} rot={2} />
      </g>

      {/* desk */}
      <g>
        <rect x={800} y={770} width={800} height={42} fill="#4a2f1e" stroke={INK} strokeWidth={5} />
        <rect x={800} y={770} width={800} height={8} fill="#a8794c" opacity={0.7} />
        <rect x={830} y={812} width={740} height={110} fill="#3f2819" stroke={INK} strokeWidth={5} />
        <rect x={850} y={825} width={330} height={85} fill="#4a2f1e" stroke={INK} strokeWidth={4} />
        <rect x={1220} y={825} width={330} height={85} fill="#4a2f1e" stroke={INK} strokeWidth={4} />
        <rect x={985} y={860} width={50} height={12} rx={6} fill="#c9a24a" stroke={INK} strokeWidth={3} />
        <rect x={1360} y={860} width={50} height={12} rx={6} fill="#c9a24a" stroke={INK} strokeWidth={3} />
        <Scribble x={805} y={815} w={790} h={105} gap={14} opacity={0.15} />

        {/* piles of papers */}
        <Paper x={880} y={770} w={190} h={16} rot={-3} />
        <Paper x={890} y={754} w={180} h={14} rot={2} />
        <Paper x={874} y={740} w={186} h={14} rot={-1} />
        <Paper x={900} y={726} w={170} h={14} rot={3} />
        <Paper x={1070} y={770} w={160} h={14} rot={4} />
        <Paper x={1100} y={756} w={170} h={14} rot={-4} />
        <Paper x={1440} y={770} w={130} h={14} rot={-2} />
        <Paper x={1450} y={756} w={120} h={14} rot={5} />

        {/* heavy red rubber stamp on the paper pile */}
        <g transform="translate(1105 742)">
          <rect x={-8} y={-26} width={96} height={16} rx={3} fill="#8e2a1e" stroke={INK} strokeWidth={4} />
          <rect x={14} y={-72} width={52} height={50} rx={8} fill="#b8372a" stroke={INK} strokeWidth={4} />
          <ellipse cx={40} cy={-80} rx={30} ry={12} fill="#c9473a" stroke={INK} strokeWidth={4} />
          <path d="M22 -66 q0 22 4 38" stroke="#e08a7c" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.7} />
        </g>

        {/* ink pad */}
        <rect x={1300} y={752} width={70} height={18} fill="#3a3a3a" stroke={INK} strokeWidth={3} />
        <rect x={1308} y={756} width={54} height={8} fill="#8e2a1e" />
      </g>

      {/* green banker's lamp */}
      <g>
        <rect x={1475} y={752} width={90} height={20} rx={6} fill="#2e2a24" stroke={INK} strokeWidth={4} />
        <path d="M1520 752 L1520 676" stroke="#c9a24a" strokeWidth={9} strokeLinecap="round" />
        <path d="M1520 676 q-60 -10 -70 -52 L1590 622 q-10 40 -70 54 Z" fill="none" />
        <path d="M1430 640 q0 -50 95 -52 q80 2 82 52 z" fill="#2f6b4a" stroke={INK} strokeWidth={5} />
        <path d="M1445 625 q20 -24 70 -26" stroke="#7bb08a" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.7} />
        <line x1={1500} x2={1500} y1={640} y2={662} stroke="#c9a24a" strokeWidth={5} />
      </g>

      {/* warm amber lamp glow */}
      <g style={{ mixBlendMode: "screen" }}>
        <radialGradient id="lampGlow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffb347" stopOpacity={0.75 * flicker} />
          <stop offset="0.45" stopColor="#d9822b" stopOpacity={0.3 * flicker} />
          <stop offset="1" stopColor="#d9822b" stopOpacity={0} />
        </radialGradient>
        <ellipse cx={1500} cy={690} rx={560} ry={420} fill="url(#lampGlow)" />
      </g>
      <polygon points="1440,650 1600,650 1700,900 1340,900" fill="#ffc266" opacity={0.1 * flicker} />
    </g>
  );
};

const Dust: React.FC<{ frame: number }> = ({ frame }) => (
  <g>
    {Array.from({ length: 36 }, (_, i) => {
      const x0 = 150 + random(`dx${i}`) * 900;
      const y0 = 150 + random(`dy${i}`) * 750;
      const speed = 0.3 + random(`ds${i}`) * 0.6;
      const x = x0 + Math.sin(frame / 25 + i) * 14 + frame * speed * 0.6;
      const y = y0 + Math.cos(frame / 31 + i * 2) * 10 + frame * speed * 0.35;
      const tw = 0.25 + 0.35 * Math.abs(Math.sin(frame / 12 + i));
      return <circle key={i} cx={x} cy={y} r={1.6 + random(`dr${i}`) * 2.2} fill="#e8f0f8" opacity={tw} />;
    })}
  </g>
);

const Executive: React.FC<{ frame: number }> = ({ frame }) => {
  const HIP_X = 650;
  const HIP_Y = 800;
  const FEET_Y = 962;

  // slump builds over the first second, sigh at ~1.9s
  const slump = interpolate(frame, [8, 50], [0, 1], { ...clamp, easing: ease });
  const sigh = interpolate(frame, [52, 66, 90], [0, 1, 0.55], { ...clamp, easing: ease });
  const breath = Math.sin(frame / 14) * 2;

  const lean = slump * 5 + sigh * 2; // degrees toward the right
  const shoulderDrop = slump * 14 + sigh * 8;
  // looking at calendar: head turns right/up, then droops
  const lookIn = interpolate(frame, [6, 28], [0, 1], { ...clamp, easing: ease });
  const headDip = sigh * 12;
  const headShake = interpolate(frame, [66, 104], [0, 1], clamp);
  const shake = Math.sin(headShake * Math.PI * 4) * 4 * (1 - headShake);
  const headRot = lookIn * -4 + sigh * 6 + shake;

  // empty-handed shrug: arms lift out, then fall
  const shrug = interpolate(frame, [36, 54, 76], [0, 1, 0.35], { ...clamp, easing: ease });

  const shY = -170 + shoulderDrop; // shoulder y relative to hip
  const headCx = 14 * lookIn + sigh * 4;

  const arm = (side: 1 | -1) => {
    const ex = side * (46 + shrug * 34);
    const ey = shY + 64 - shrug * 16 + slump * 10;
    const hx = side * (64 + shrug * 62);
    const hy = ey + 54 - shrug * 24;
    return (
      <g>
        <polyline
          points={`${side * 26},${shY + 8} ${ex},${ey} ${hx},${hy}`}
          fill="none"
          stroke={INK}
          strokeWidth={7}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* palm-out mitten hand */}
        <ellipse cx={hx + side * 4} cy={hy + 8} rx={17} ry={20} fill={INK} transform={`rotate(${side * -18} ${hx} ${hy})`} />
        <ellipse cx={hx + side * 18} cy={hy - 2} rx={7} ry={11} fill={INK} transform={`rotate(${side * 40} ${hx} ${hy})`} />
      </g>
    );
  };

  // face (flat line mouth, sad brows, dot eyes glancing at calendar)
  const eyeDx = 6 * lookIn;
  const eyeDy = -3 * lookIn * (1 - sigh) + sigh * 3;

  return (
    <g>
      {/* briefcase set down beside him */}
      <g>
        <rect x={500} y={900} width={96} height={62} rx={8} fill="#1d1a18" stroke={INK} strokeWidth={4} />
        <path d="M530 900 q18 -26 36 0" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
        <rect x={540} y={924} width={16} height={10} fill="#c9a24a" />
        <line x1={502} x2={594} y1={920} y2={920} stroke="#3c3632" strokeWidth={3} />
      </g>

      <g transform={`translate(${HIP_X} ${HIP_Y})`}>
        {/* legs */}
        <polyline points={`-14,0 -22,80 -26,${FEET_Y - HIP_Y - 12}`} fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
        <polyline points={`14,0 22,80 26,${FEET_Y - HIP_Y - 12}`} fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
        <path d={`M-52 ${FEET_Y - HIP_Y} q-4 -22 24 -22 q14 0 18 10 l2 12 z`} fill={INK} />
        <path d={`M52 ${FEET_Y - HIP_Y} q4 -22 -24 -22 q-14 0 -18 10 l-2 12 z`} fill={INK} />

        {/* torso + head leaning together */}
        <g transform={`rotate(${lean} 0 0)`}>
          {/* trousers */}
          <path d={`M-34 -20 L34 -20 L30 52 L-30 52 Z`} fill="#2f5a9b" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          {/* back arm behind jacket */}
          {arm(-1)}
          {/* jacket */}
          <path
            d={`M-38 ${shY} L38 ${shY} L36 8 L-36 8 Z`}
            fill="#3563b0"
            stroke={INK}
            strokeWidth={4.5}
            strokeLinejoin="round"
          />
          {/* shirt + tie */}
          <path d={`M-12 ${shY} L12 ${shY} L0 ${shY + 70} Z`} fill="#f2efe6" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <path d={`M-4 ${shY + 8} L4 ${shY + 8} L7 ${shY + 80} L0 ${shY + 94} L-7 ${shY + 80} Z`} fill="#1b2a52" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
          <circle cx={-22} cy={shY + 26} r={5} fill="#2f5fa8" stroke={INK} strokeWidth={2.5} />
          <line x1={0} x2={0} y1={shY + 70} y2={8} stroke={INK} strokeWidth={2} opacity={0.5} />
          {arm(1)}

          {/* neck */}
          <line x1={0} x2={0} y1={shY} y2={shY - 22} stroke={INK} strokeWidth={7} strokeLinecap="round" />

          {/* head */}
          <g transform={`translate(${headCx} ${shY - 92 + headDip + breath}) rotate(${headRot} 0 60)`}>
            {/* face */}
            <rect x={-78} y={-66} width={156} height={140} rx={34} fill="#f6e7a1" stroke={INK} strokeWidth={5} />
            {/* hair: solid black, short, centre-parted */}
            <path
              d="M-78 -26 Q-82 -76 -34 -78 L-4 -64 L0 -80 L6 -64 L34 -78 Q82 -76 78 -26 Q70 -52 36 -56 Q8 -50 2 -40 Q-8 -50 -36 -56 Q-70 -52 -78 -26 Z"
              fill={INK}
              stroke={INK}
              strokeWidth={4}
              strokeLinejoin="round"
            />
            {/* eyebrows (slightly sad) */}
            <path d="M-50 -10 Q-34 -22 -16 -16" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
            <path d="M16 -16 Q34 -22 50 -10" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
            {/* glasses */}
            <g stroke={INK} strokeWidth={6} fill="#fff8d6" fillOpacity={0.35}>
              <circle cx={-32} cy={14} r={27} />
              <circle cx={32} cy={14} r={27} />
              <line x1={-5} x2={5} y1={12} y2={12} />
              <line x1={-59} x2={-78} y1={10} y2={6} />
              <line x1={59} x2={78} y1={10} y2={6} />
            </g>
            {/* dot eyes */}
            <circle cx={-32 + eyeDx} cy={14 + eyeDy} r={4.5} fill={INK} />
            <circle cx={32 + eyeDx} cy={14 + eyeDy} r={4.5} fill={INK} />
            {/* flat-line mouth */}
            <path d={`M${-18 + eyeDx * 0.6} 54 Q${eyeDx * 0.6} ${52 - sigh * 2} ${18 + eyeDx * 0.6} 55`} stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" />
          </g>
        </g>
      </g>
    </g>
  );
};

export const BankruptcyScene: React.FC = () => {
  const frame = useCurrentFrame();
  const seed = Math.floor(frame / 3) % 5;

  // slow push-in toward calendar/executive
  const t = interpolate(frame, [0, BANKRUPTCY_SCENE_FRAMES], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const zoom = 1 + t * 0.07;
  const camX = 960 + t * 40;
  const camY = 540 - t * 10;

  const fadeIn = interpolate(frame, [0, 10], [1, 0], clamp);

  return (
    <AbsoluteFill style={{ backgroundColor: "#1b1511" }}>
      <svg viewBox="0 0 1920 1080" width="100%" height="100%">
        <defs>
          <Boil id="boilBg" seed={seed} scale={5} />
          <Boil id="boilFg" seed={seed + 7} scale={3} />
          <radialGradient id="vignette" cx="0.5" cy="0.5" r="0.75">
            <stop offset="0.55" stopColor="#000" stopOpacity={0} />
            <stop offset="1" stopColor="#000" stopOpacity={0.55} />
          </radialGradient>
        </defs>
        <g transform={`translate(960 540) scale(${zoom}) translate(${-camX} ${-camY})`}>
          <g filter="url(#boilBg)">
            <Background frame={frame} />
          </g>
          <g filter="url(#boilFg)">
            <Executive frame={frame} />
          </g>
          <Dust frame={frame} />
          {/* cool blue cast on his side of the frame */}
          <rect x={0} y={0} width={1100} height={1080} fill="#3a6aa8" opacity={0.07} style={{ mixBlendMode: "multiply" }} />
        </g>
        <rect width={1920} height={1080} fill="url(#vignette)" />
        <rect width={1920} height={1080} fill="#000" opacity={fadeIn} />
      </svg>
    </AbsoluteFill>
  );
};
