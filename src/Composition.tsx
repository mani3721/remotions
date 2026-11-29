import {
  AbsoluteFill,
  interpolate,
  Sequence,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Sky, Sun, Vignette } from "./Background";
import { Skyline } from "./Skyline";
import { Chairs, Desk, OfficeRoom, WindowFrame } from "./Office";
import { Particles } from "./Particles";
import { Stickman } from "./Stickman";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const B_X = 1380;
const B_HIP = 790;
const B_SCALE = 1.2;
const B_HEAD_TOP = B_HIP + (-160 - 52) * B_SCALE;

const Svg: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({
  children,
  style,
}) => (
  <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, ...style }}>
    {children}
  </svg>
);

const CharacterA: React.FC = () => {
  const frame = useCurrentFrame();
  const t1 = Math.sin(frame * 0.9);
  const t2 = Math.sin(frame * 0.9 + Math.PI);
  return (
    <Svg>
      <Stickman
        x={330}
        y={800}
        phase={1}
        pose={{
          frontArm: [50 + t1 * 4, 30 + t1 * 8],
          backArm: [44 + t2 * 4, 36 + t2 * 8],
          frontLeg: [90, -90],
          backLeg: [85, -85],
          headTilt: 4 * Math.sin(frame / 8),
          sway: 2,
        }}
      />
    </Svg>
  );
};

const CharacterB: React.FC = () => {
  const frame = useCurrentFrame();
  const talk = interpolate(frame, [60, 80, 280, 300], [0, 1, 1, 0], clamp);
  const g = Math.sin(frame / 9);
  return (
    <Svg>
      <Stickman
        x={B_X}
        y={B_HIP}
        scale={B_SCALE}
        facing={-1}
        jacket="#2f5f9e"
        phase={2.5}
        pose={{
          frontArm: [10 + talk * (55 + g * 20), talk * (70 + g * 25)],
          backArm: [-8, 8],
          frontLeg: [8, -4],
          backLeg: [-8, 4],
          headTilt: talk * 3 * Math.sin(frame / 11),
          sway: 1.5 * Math.sin(frame / 20),
          smile: 6 + talk * 6 * Math.abs(Math.sin(frame / 4)),
        }}
      />
    </Svg>
  );
};

const ForegroundCharacter: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Svg style={{ filter: "blur(12px)" }}>
      <Stickman
        x={160}
        y={1180}
        scale={2.6}
        phase={4}
        pose={{
          frontArm: [12, 6],
          backArm: [-10, -6],
          frontLeg: [4, 0],
          backLeg: [-4, 0],
          sway: Math.sin(frame / 24),
        }}
      />
    </Svg>
  );
};

const SoundWave: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const amp = spring({ frame, fps, config: { damping: 14 } }) * 18;
  const pts = Array.from({ length: 41 }, (_, i) => {
    const x = -110 + i * 5.5;
    const env = Math.sin((i / 40) * Math.PI);
    const y = Math.sin(i * 0.6 - frame * 0.35) * amp * env * (0.6 + 0.4 * Math.sin(frame / 7));
    return `${x},${y}`;
  });
  const bob = Math.sin(frame / 15) * 6;
  return (
    <Svg>
      <polyline
        transform={`translate(${B_X} ${B_HEAD_TOP - 45 + bob})`}
        points={pts.join(" ")}
        fill="none"
        stroke="#fff"
        strokeWidth={5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
};

const Caption: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const opacity = interpolate(frame, [15, 35], [0, 1], clamp);
  const lift = (1 - spring({ frame: frame - 15, fps, config: { damping: 200 } })) * 20;
  return (
    <div
      style={{
        position: "absolute",
        left: B_X - 380,
        top: B_HEAD_TOP - 40 + lift,
        opacity,
        color: "#fff",
        fontFamily: "Helvetica, Arial, sans-serif",
        fontWeight: 800,
        fontSize: 64,
        letterSpacing: 4,
        textShadow: "0 4px 16px rgba(60,20,50,0.6)",
      }}
    >
      HOW...
    </div>
  );
};

export const MyComponent: React.FC = () => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, 60], [1, 1.08], {
    ...clamp,
    easing: (t) => t * t * (3 - 2 * t),
  });
  return (
    <AbsoluteFill style={{ backgroundColor: "#2e201b", overflow: "hidden" }}>
      <AbsoluteFill
        style={{ transform: `scale(${zoom})`, transformOrigin: "60% 55%" }}
      >
        <Sky />
        <Sun />
        <Skyline />
        <WindowFrame />
        <OfficeRoom />
        <Chairs />
        <CharacterA />
        <Desk />
        <CharacterB />
        <Sequence from={60} durationInFrames={240} layout="none">
          <SoundWave />
          <Caption />
        </Sequence>
        <Particles />
        <ForegroundCharacter />
      </AbsoluteFill>
      <Vignette />
    </AbsoluteFill>
  );
};
