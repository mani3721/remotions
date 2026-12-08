import { useCurrentFrame } from "remotion";
import { Layer } from "../Camera";
import type { BackgroundProps } from "../types";
import { Svg } from "../util";
import { Particles, Skyline, Sky, Stars, Sun } from "./common";

const Lamp: React.FC<{ x: number; on: boolean }> = ({ x, on }) => (
  <g>
    {on ? (
      <ellipse cx={x + 60} cy={960} rx={150} ry={34} fill="#ffd9a0" opacity={0.18} />
    ) : null}
    <rect x={x - 8} y={560} width={16} height={400} fill="#1c1418" />
    <path d={`M ${x} 570 q 0 -40 60 -40`} stroke="#1c1418" strokeWidth={14} fill="none" />
    <rect x={x + 40} y={530} width={50} height={20} rx={8} fill="#1c1418" />
    <circle cx={x + 65} cy={556} r={on ? 14 : 8} fill="#ffe3a8" opacity={on ? 1 : 0.5} />
  </g>
);

const StreetFront: React.FC<{ mood: BackgroundProps["mood"] }> = ({ mood }) => {
  const frame = useCurrentFrame();
  const dash = (frame * 6) % 240;
  return (
    <Svg>
      {/* shop row */}
      <rect x={-300} y={520} width={2520} height={340} fill="#3b2a3a" />
      {[-200, 260, 720, 1180, 1640, 2100].map((x, i) => (
        <g key={x}>
          <rect x={x} y={600} width={300} height={200} rx={6} fill={mood === "dark" ? "#ffcf7a" : "#f6c58c"} opacity={0.55} />
          <rect x={x - 10} y={570} width={320} height={34} fill={i % 2 ? "#b8506a" : "#5b7aa0"} />
          <rect x={x + 148} y={600} width={6} height={200} fill="#3b2a3a" />
        </g>
      ))}
      {/* sidewalk + road */}
      <rect x={-300} y={860} width={2520} height={120} fill="#4a3a40" />
      <rect x={-300} y={860} width={2520} height={6} fill="#ffb877" opacity={0.3} />
      <rect x={-300} y={980} width={2520} height={300} fill="#241c22" />
      {Array.from({ length: 14 }, (_, i) => (
        <rect key={i} x={-300 + i * 240 - dash} y={1030} width={120} height={10} rx={5} fill="#d9c7a0" opacity={0.6} />
      ))}
      {[80, 980, 1880].map((x) => (
        <Lamp key={x} x={x} on={mood !== "normal"} />
      ))}
    </Svg>
  );
};

export const Street: React.FC<BackgroundProps> = ({ mood, behind, children }) => (
  <>
    <Layer depth={0.05}>
      <Sky mood={mood} />
      {mood === "dark" ? <Stars /> : null}
      <Sun mood={mood} x={960} y={520} />
    </Layer>
    <Layer depth={0.25}>
      <Skyline horizon={560} color="#4a3f5c" seed={21} count={16} minH={120} maxH={360} />
    </Layer>
    <Layer depth={0.8}>
      <StreetFront mood={mood} />
    </Layer>
    <Layer depth={1}>
      {behind}
      {children}
    </Layer>
    <Layer depth={1.4}>
      <Particles />
    </Layer>
  </>
);
