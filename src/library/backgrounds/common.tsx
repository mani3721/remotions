import { AbsoluteFill, useCurrentFrame } from "remotion";
import type { Mood } from "../types";
import { hash, Svg } from "../util";

export const SKY: Record<Mood, string> = {
  normal: "linear-gradient(180deg, #5b4a7a 0%, #8a5f8c 30%, #d98fa0 55%, #ffd9a0 80%)",
  warm: "linear-gradient(180deg, #6a3f6e 0%, #b05a7a 30%, #f08a78 55%, #ffd08a 80%)",
  dark: "linear-gradient(180deg, #0f0c24 0%, #221a44 40%, #3d2b5c 70%, #6a4a6e 90%)",
};

export const Sky: React.FC<{ mood: Mood }> = ({ mood }) => (
  <AbsoluteFill style={{ background: SKY[mood] }} />
);

export const Sun: React.FC<{ mood: Mood; x?: number; y?: number }> = ({ mood, x = 1500, y = 500 }) => {
  const frame = useCurrentFrame();
  const pulse = 1 + 0.03 * Math.sin(frame / 25);
  const core = mood === "dark" ? "rgba(235,235,255,1)" : "rgba(255,250,220,1)";
  const halo = mood === "dark" ? "rgba(170,170,255,0.35)" : "rgba(255,200,140,0.5)";
  const r = mood === "dark" ? 260 : 450;
  return (
    <div
      style={{
        position: "absolute",
        left: x - r,
        top: y - r,
        width: r * 2,
        height: r * 2,
        borderRadius: "50%",
        transform: `scale(${pulse})`,
        background: `radial-gradient(circle, ${core} 0%, ${core} ${mood === "dark" ? 12 : 8}%, ${halo} 30%, rgba(0,0,0,0) 65%)`,
      }}
    />
  );
};

export const Stars: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Svg>
      {Array.from({ length: 70 }, (_, i) => (
        <circle
          key={i}
          cx={hash(i + 700) * 1920}
          cy={hash(i + 800) * 420}
          r={1 + hash(i + 900) * 2}
          fill="#fff"
          opacity={0.3 + 0.5 * (0.5 + 0.5 * Math.sin(frame / 20 + i))}
        />
      ))}
    </Svg>
  );
};

type SkylineProps = {
  horizon: number;
  color: string;
  seed?: number;
  count?: number;
  minH?: number;
  maxH?: number;
  lit?: number; // share of lit windows
  windowColor?: string;
};

export const Skyline: React.FC<SkylineProps> = ({
  horizon,
  color,
  seed = 0,
  count = 18,
  minH = 140,
  maxH = 440,
  lit = 0.45,
  windowColor = "#ffd27a",
}) => {
  const frame = useCurrentFrame();
  const step = 2300 / count;
  return (
    <Svg>
      {Array.from({ length: count }, (_, i) => {
        const w = step * 0.7 + hash(i + seed) * step * 0.7;
        const h = minH + hash(i + seed + 50) * (maxH - minH);
        const bx = -190 + i * step + hash(i + seed + 9) * 20;
        const top = horizon - h;
        const cols = Math.floor((w - 16) / 22);
        const rows = Math.floor((h - 20) / 30);
        return (
          <g key={i}>
            <rect x={bx} y={top} width={w} height={h + 400} fill={color} />
            {Array.from({ length: rows * cols }, (_, k) => {
              const ws = seed * 1000 + i * 100 + k;
              if (hash(ws) > lit) return null;
              const blink = hash(ws + 7) > 0.8;
              return (
                <rect
                  key={k}
                  x={bx + 12 + (k % cols) * 22}
                  y={top + 14 + Math.floor(k / cols) * 30}
                  width={9}
                  height={11}
                  fill={windowColor}
                  opacity={blink ? 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(frame / 30 + ws)) : 0.85}
                />
              );
            })}
          </g>
        );
      })}
    </Svg>
  );
};

const PARTICLES = Array.from({ length: 45 }, (_, i) => ({
  x: hash(i + 200) * 1920,
  y: hash(i + 300) * 1080,
  r: 2 + hash(i + 400) * 5,
  speed: 0.4 + hash(i + 500) * 0.9,
  opacity: 0.15 + hash(i + 600) * 0.35,
}));

// Floating dust / bokeh drifting upward
export const Particles: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Svg>
      {PARTICLES.map((p, i) => {
        const y = ((((p.y - frame * p.speed) % 1100) + 1100) % 1100) - 10;
        const x = p.x + Math.sin(frame / 40 + i) * 15;
        return <circle key={i} cx={x} cy={y} r={p.r} fill="#fff" opacity={p.opacity} />;
      })}
    </Svg>
  );
};
