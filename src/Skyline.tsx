import { useCurrentFrame } from "remotion";

const HORIZON = 600;

// Deterministic pseudo-random in [0, 1)
export const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const BUILDINGS = Array.from({ length: 16 }, (_, i) => {
  const w = 90 + hash(i) * 90;
  const h = 140 + hash(i + 50) * 300;
  return { x: i * 125 - 20 + hash(i + 9) * 20, w, h };
});

export const Skyline: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
      {BUILDINGS.map((b, i) => {
        const top = HORIZON - b.h;
        const cols = Math.floor((b.w - 16) / 22);
        const rows = Math.floor((b.h - 20) / 30);
        return (
          <g key={i}>
            <rect x={b.x} y={top} width={b.w} height={b.h} fill="#4a3f5c" />
            {Array.from({ length: rows * cols }, (_, k) => {
              const seed = i * 100 + k;
              if (hash(seed) < 0.55) return null;
              const blinking = hash(seed + 7) > 0.8;
              const opacity = blinking
                ? 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(frame / 30 + seed))
                : 0.85;
              return (
                <rect
                  key={k}
                  x={b.x + 12 + (k % cols) * 22}
                  y={top + 14 + Math.floor(k / cols) * 30}
                  width={9}
                  height={11}
                  fill="#ffd27a"
                  opacity={opacity}
                />
              );
            })}
          </g>
        );
      })}
    </svg>
  );
};
