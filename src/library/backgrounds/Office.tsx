import { Layer } from "../Camera";
import type { BackgroundProps } from "../types";
import { Svg } from "../util";
import { Particles, Skyline, Sky, Stars, Sun } from "./common";

const FRAME = "#2b2233";
const FLOOR_Y = 720;

const Room: React.FC = () => (
  <Svg>
    {/* window frame */}
    {[-200, 0, 630, 1270, 1880, 2080].map((x) => (
      <rect key={x} x={x} y={-100} width={40} height={720} fill={FRAME} />
    ))}
    <rect x={-300} y={-100} width={2520} height={136} fill={FRAME} />
    <rect x={-300} y={290} width={2520} height={22} fill={FRAME} />
    <rect x={-300} y={590} width={2520} height={40} fill={FRAME} />
    {/* wall + floor */}
    <rect x={-300} y={630} width={2520} height={FLOOR_Y - 630} fill="#3b2a24" />
    <rect x={-300} y={FLOOR_Y} width={2520} height={600} fill="#2e201b" />
    {[0, 1, 2, 3, 4, 5, 6].map((i) => {
      const y = FLOOR_Y + 12 + i * i * 8 + i * 22;
      return <line key={i} x1={-300} x2={2220} y1={y} y2={y} stroke="#46322a" strokeWidth={2} />;
    })}
    <rect x={-300} y={FLOOR_Y} width={2520} height={6} fill="#ffb877" opacity={0.25} />
  </Svg>
);

const Desk: React.FC = () => (
  <Svg>
    <rect x={380} y={760} width={620} height={22} rx={4} fill="#1f1512" />
    <rect x={380} y={760} width={620} height={3} fill="#ffb877" opacity={0.4} />
    <rect x={400} y={782} width={14} height={150} fill="#1f1512" />
    <rect x={966} y={782} width={14} height={150} fill="#1f1512" />
    <rect x={420} y={750} width={130} height={10} rx={3} fill="#3a3340" />
    <line x1={548} y1={756} x2={575} y2={672} stroke="#3a3340" strokeWidth={10} strokeLinecap="round" />
    <line x1={541} y1={750} x2={566} y2={676} stroke="#9fd4ff" strokeWidth={3} opacity={0.6} />
    <rect x={640} y={728} width={26} height={32} rx={4} fill="#f4f1ec" />
    <path d="M666 736 q14 6 0 16" stroke="#f4f1ec" strokeWidth={5} fill="none" />
    <rect x={820} y={720} width={70} height={40} fill="#8a6a4a" />
    <rect x={895} y={735} width={50} height={25} fill="#6f553c" />
    <rect x={835} y={692} width={44} height={28} fill="#a07d57" />
    {/* spare chair */}
    <g fill="#1c1418" stroke="#1c1418" strokeLinecap="round">
      <rect x={705} y={790} width={110} height={18} rx={8} />
      <rect x={698} y={660} width={18} height={140} rx={8} />
      <line x1={760} y1={808} x2={760} y2={870} strokeWidth={10} />
      <line x1={715} y1={885} x2={805} y2={885} strokeWidth={8} />
    </g>
  </Svg>
);

export const Office: React.FC<BackgroundProps> = ({ mood, behind, children }) => (
  <>
    <Layer depth={0.05}>
      <Sky mood={mood} />
      {mood === "dark" ? <Stars /> : null}
      <Sun mood={mood} />
    </Layer>
    <Layer depth={0.2}>
      <Skyline horizon={600} color="#4a3f5c" lit={mood === "dark" ? 0.6 : 0.45} />
    </Layer>
    <Layer depth={0.75}>
      <Room />
    </Layer>
    <Layer depth={1}>
      {behind}
      <Desk />
      {children}
    </Layer>
    <Layer depth={1.4}>
      <Particles />
    </Layer>
  </>
);
