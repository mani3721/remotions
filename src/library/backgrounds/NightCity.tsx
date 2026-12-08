import { useCurrentFrame } from "remotion";
import { Layer } from "../Camera";
import type { BackgroundProps } from "../types";
import { hash, Svg } from "../util";
import { Particles, Skyline, Sky, Stars, Sun } from "./common";

// Rooftop at night: far + near skylines, neon sign, rooftop ledge
const Rooftop: React.FC = () => {
  const frame = useCurrentFrame();
  const flicker = hash(Math.floor(frame / 3)) > 0.93 ? 0.35 : 1;
  return (
    <Svg>
      <rect x={-300} y={860} width={2520} height={400} fill="#1a1424" />
      <rect x={-300} y={860} width={2520} height={5} fill="#ff6fb1" opacity={0.35} />
      <rect x={1480} y={700} width={22} height={160} fill="#120e1a" />
      <rect x={1340} y={640} width={300} height={74} rx={10} fill="#120e1a" />
      <text
        x={1490}
        y={692}
        textAnchor="middle"
        fontFamily="Helvetica, Arial, sans-serif"
        fontWeight={900}
        fontSize={46}
        fill="#ff7ac0"
        opacity={flicker}
        style={{ filter: "drop-shadow(0 0 12px #ff4fa8)" }}
      >
        OPEN 24/7
      </text>
      {[-80, 260, 600].map((x) => (
        <g key={x}>
          <rect x={x} y={800} width={120} height={60} fill="#120e1a" />
          <rect x={x + 50} y={770} width={20} height={30} fill="#120e1a" />
        </g>
      ))}
    </Svg>
  );
};

export const NightCity: React.FC<BackgroundProps> = ({ mood, behind, children }) => {
  const sky = mood === "warm" ? "normal" : "dark";
  return (
    <>
      <Layer depth={0.05}>
        <Sky mood={sky} />
        <Stars />
        <Sun mood="dark" x={380} y={240} />
      </Layer>
      <Layer depth={0.15}>
        <Skyline horizon={760} color="#2c2540" seed={3} count={22} minH={220} maxH={560} lit={0.35} />
      </Layer>
      <Layer depth={0.4}>
        <Skyline
          horizon={880}
          color="#1f1a2e"
          seed={11}
          count={12}
          minH={200}
          maxH={420}
          lit={0.3}
          windowColor={mood === "warm" ? "#ffcf7a" : "#9fd4ff"}
        />
      </Layer>
      <Layer depth={0.8}>
        <Rooftop />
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
};
