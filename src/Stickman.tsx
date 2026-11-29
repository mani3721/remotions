import { useCurrentFrame } from "remotion";

// Angles in degrees: 0 = pointing straight down, positive = toward facing direction.
export type Pose = {
  frontArm: [number, number]; // [upper, forearm]
  backArm: [number, number];
  frontLeg: [number, number]; // [thigh, shin]
  backLeg: [number, number];
  headTilt?: number;
  sway?: number; // whole-body rotation around the feet/hip
  smile?: number; // smile curvature
};

type Props = {
  x: number;
  y: number; // hip position
  scale?: number;
  facing?: 1 | -1;
  color?: string;
  jacket?: string;
  rim?: string;
  phase?: number;
  pose: Pose;
};

const UPPER = 60;
const FORE = 55;
const THIGH = 65;
const SHIN = 65;
const SHOULDER_Y = -105;
const HEAD_Y = -160;
const HEAD_R = 52;

const seg = (x: number, y: number, len: number, deg: number) => {
  const r = (deg * Math.PI) / 180;
  return [x + Math.sin(r) * len, y + Math.cos(r) * len] as const;
};

export const Stickman: React.FC<Props> = ({
  x,
  y,
  scale = 1,
  facing = 1,
  color = "#111",
  jacket,
  rim = "#ffb45c",
  phase = 0,
  pose,
}) => {
  const frame = useCurrentFrame();
  const breath = Math.sin(frame / 14 + phase);
  const shoulderY = SHOULDER_Y - breath * 3;

  const limb = (sx: number, sy: number, a: [number, number], l1: number, l2: number) => {
    const [mx, my] = seg(sx, sy, l1, a[0]);
    const [ex, ey] = seg(mx, my, l2, a[0] + a[1]);
    return { mx, my, ex, ey };
  };
  const arms = [pose.backArm, pose.frontArm].map((a) => limb(0, shoulderY + 8, a, UPPER, FORE));
  const legs = [pose.backLeg, pose.frontLeg].map((a) => limb(0, 0, a, THIGH, SHIN));

  const line = (pts: number[], stroke: string, w: number, dx = 0) => (
    <polyline
      points={pts.map((p, i) => (i % 2 === 0 ? p + dx : p)).join(" ")}
      fill="none"
      stroke={stroke}
      strokeWidth={w}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );

  const smile = pose.smile ?? 6;
  const headY = HEAD_Y - breath * 4;

  // Draw everything twice: an offset rim-light pass, then the dark figure on top
  const body = (rimPass: boolean) => {
    const dx = rimPass ? 4 : 0;
    const s = rimPass ? rim : color;
    return (
      <>
        {legs.map((l, i) => (
          <g key={`l${i}`}>
            {line([0, 0, l.mx, l.my, l.ex, l.ey], s, 12, dx)}
            <ellipse cx={l.ex + 10 + dx} cy={l.ey + 4} rx={24} ry={13} fill={s} />
          </g>
        ))}
        {jacket && !rimPass ? (
          <path
            d={`M -26 ${shoulderY} L 26 ${shoulderY} L 22 4 L -22 4 Z`}
            fill={jacket}
            stroke={jacket}
            strokeWidth={10}
            strokeLinejoin="round"
          />
        ) : (
          line([0, shoulderY, 0, 0], s, jacket ? 56 : 12, dx)
        )}
        {arms.map((a, i) => (
          <g key={`a${i}`}>
            {line([0, shoulderY + 8, a.mx, a.my, a.ex, a.ey], rimPass ? s : jacket ?? s, jacket ? 16 : 12, dx)}
            <circle cx={a.ex + dx} cy={a.ey} r={9} fill={s} />
          </g>
        ))}
        <circle cx={dx} cy={headY} r={HEAD_R} fill={s} />
      </>
    );
  };

  return (
    <g
      transform={`translate(${x} ${y}) scale(${scale * facing} ${scale}) rotate(${pose.sway ?? 0})`}
    >
      {body(true)}
      {body(false)}
      <g transform={`rotate(${pose.headTilt ?? 0} 0 ${headY})`}>
        <circle cx={24 - 10} cy={headY - 8} r={5} fill="#fff" />
        <circle cx={24 + 12} cy={headY - 8} r={5} fill="#fff" />
        <path
          d={`M 10 ${headY + 14} Q 25 ${headY + 14 + smile} 40 ${headY + 14}`}
          stroke="#fff"
          strokeWidth={4}
          strokeLinecap="round"
          fill="none"
        />
      </g>
    </g>
  );
};
