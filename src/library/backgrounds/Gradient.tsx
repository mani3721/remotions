import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Layer } from "../Camera";
import type { BackgroundProps, Mood } from "../types";
import { hash, Svg } from "../util";
import { Particles } from "./common";

const BG: Record<Mood, string> = {
  normal: "radial-gradient(ellipse at 50% 60%, #d98fa0 0%, #8a5f8c 45%, #3a2d52 100%)",
  warm: "radial-gradient(ellipse at 50% 60%, #ffd9a0 0%, #f08a78 40%, #6a3f6e 100%)",
  dark: "radial-gradient(ellipse at 50% 60%, #3d2b5c 0%, #1a1433 50%, #08060f 100%)",
};

const Shapes: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Svg>
      {Array.from({ length: 9 }, (_, i) => {
        const r = 80 + hash(i + 40) * 220;
        return (
          <circle
            key={i}
            cx={hash(i + 10) * 1920 + Math.sin(frame / 60 + i) * 30}
            cy={hash(i + 20) * 1080 + Math.cos(frame / 70 + i) * 30}
            r={r}
            fill="#fff"
            opacity={0.04 + hash(i + 30) * 0.05}
          />
        );
      })}
    </Svg>
  );
};

// Abstract stage for text-heavy templates
export const Gradient: React.FC<BackgroundProps> = ({ mood, behind, children }) => (
  <>
    <Layer depth={0.05}>
      <AbsoluteFill style={{ background: BG[mood] }} />
    </Layer>
    <Layer depth={0.3}>
      <Shapes />
    </Layer>
    <Layer depth={0.8}>
      <Svg>
        <ellipse cx={960} cy={965} rx={700} ry={40} fill="#000" opacity={0.18} />
      </Svg>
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
