export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Deterministic pseudo-random in [0, 1)
export const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
export const msToFrame = (ms: number, fps: number) => Math.round((ms / 1000) * fps);

export const FONT = "'Helvetica Neue', Helvetica, Arial, sans-serif";
export const GOLD = "#ffc35c";
export const RIM = "#ffb45c";

// Full-frame SVG. overflow visible so parallax layers can reveal off-canvas art.
export const Svg: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({
  children,
  style,
}) => (
  <svg
    viewBox="0 0 1920 1080"
    width={1920}
    height={1080}
    style={{ position: "absolute", inset: 0, overflow: "visible", ...style }}
  >
    {children}
  </svg>
);
