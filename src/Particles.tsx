import { useCurrentFrame } from "remotion";
import { hash } from "./Skyline";

const PARTICLES = Array.from({ length: 45 }, (_, i) => ({
  x: hash(i + 200) * 1920,
  y: hash(i + 300) * 1080,
  r: 2 + hash(i + 400) * 5,
  speed: 0.4 + hash(i + 500) * 0.9,
  opacity: 0.15 + hash(i + 600) * 0.35,
}));

export const Particles: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
      {PARTICLES.map((p, i) => {
        const y = (((p.y - frame * p.speed) % 1100) + 1100) % 1100 - 10;
        const x = p.x + Math.sin(frame / 40 + i) * 15;
        return <circle key={i} cx={x} cy={y} r={p.r} fill="#fff" opacity={p.opacity} />;
      })}
    </svg>
  );
};
