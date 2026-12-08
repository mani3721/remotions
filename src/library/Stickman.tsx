import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { PoseName } from "./types";
import { lerp, RIM } from "./util";

// Angles in degrees: 0 = pointing straight down, positive = toward facing direction.
export type Pose = {
  frontArm: [number, number]; // [upper, forearm]
  backArm: [number, number];
  frontLeg: [number, number]; // [thigh, shin]
  backLeg: [number, number];
  headTilt?: number;
  sway?: number;
  smile?: number;
  lift?: number; // vertical body offset (negative = up)
};

/** Animated pose library. `frame` is scene-local so poses ease in at scene start. */
export const getPose = (name: PoseName, frame: number, fps: number): Pose => {
  const s = (d: number, o = 0) => Math.sin(frame / d + o);
  const e = spring({ frame, fps, config: { damping: 14 } });
  switch (name) {
    case "idle":
      return {
        frontArm: [8 + s(20) * 2, 6],
        backArm: [-8 - s(20) * 2, -4],
        frontLeg: [6, -2],
        backLeg: [-6, 2],
        sway: 1.2 * s(24),
        headTilt: 2 * s(30),
      };
    case "talk": {
      const g = s(6);
      return {
        frontArm: [45 + g * 18, 60 + g * 25],
        backArm: [-10, 8],
        frontLeg: [8, -4],
        backLeg: [-8, 4],
        headTilt: 3 * s(9),
        sway: 1.5 * s(18),
        smile: 6 + 6 * Math.abs(s(3.5)),
      };
    }
    case "point":
      return {
        frontArm: [lerp(10, 92, e) + s(12) * 2, lerp(5, -4, e)],
        backArm: [-12, 14],
        frontLeg: [10, -4],
        backLeg: [-8, 4],
        headTilt: -4,
        sway: -2 + s(30),
        smile: 10,
      };
    case "walk": {
      const w = s(4.5);
      return {
        frontArm: [-w * 24, 18],
        backArm: [w * 24, 18],
        frontLeg: [w * 26, -12 - 18 * Math.max(0, -w)],
        backLeg: [-w * 26, -12 - 18 * Math.max(0, w)],
        lift: -Math.abs(w) * 6,
        sway: 3,
        smile: 8,
      };
    }
    case "sit": {
      const t = Math.sin(frame * 0.9);
      return {
        frontArm: [50 + t * 4, 30 + t * 8],
        backArm: [44 - t * 4, 36 - t * 8],
        frontLeg: [88, -88],
        backLeg: [82, -84],
        headTilt: 4 * s(8),
        sway: 2,
      };
    }
    case "shrug": {
      const k = e * (0.85 + 0.15 * s(8));
      return {
        frontArm: [lerp(8, 60, k), lerp(6, 95, k)],
        backArm: [lerp(-8, -60, k), lerp(-6, -95, k)],
        frontLeg: [6, -2],
        backLeg: [-6, 2],
        headTilt: 8 * k,
        smile: lerp(6, -3, k),
        lift: -4 * k,
      };
    }
    case "celebrate": {
      const jump = Math.max(0, s(5)) * 30 * e;
      return {
        frontArm: [lerp(10, 160, e) + s(4) * 8, 10],
        backArm: [lerp(-10, -160, e) - s(4) * 8, -10],
        frontLeg: [14 + jump * 0.3, -jump * 0.6],
        backLeg: [-14 - jump * 0.3, jump * 0.6],
        lift: -jump,
        smile: 14,
      };
    }
  }
};

type Props = {
  x: number;
  y: number; // hip position
  pose: Pose;
  scale?: number;
  facing?: 1 | -1;
  color?: string;
  jacket?: string;
  rim?: string;
  phase?: number;
  blur?: number; // depth-of-field blur for foreground figures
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
  pose,
  scale = 1,
  facing = 1,
  color = "#111",
  jacket,
  rim = RIM,
  phase = 0,
  blur = 0,
}) => {
  const frame = useCurrentFrame();
  const breath = Math.sin(frame / 14 + phase);
  const shoulderY = SHOULDER_Y - breath * 3;
  const headY = HEAD_Y - breath * 4;
  const smile = pose.smile ?? 6;

  const limb = (sy: number, a: [number, number], l1: number, l2: number) => {
    const [mx, my] = seg(0, sy, l1, a[0]);
    const [ex, ey] = seg(mx, my, l2, a[0] + a[1]);
    return { mx, my, ex, ey };
  };
  const arms = [pose.backArm, pose.frontArm].map((a) => limb(shoulderY + 8, a, UPPER, FORE));
  const legs = [pose.backLeg, pose.frontLeg].map((a) => limb(0, a, THIGH, SHIN));

  const line = (pts: number[], stroke: string, w: number, dx: number) => (
    <polyline
      points={pts.map((p, i) => (i % 2 === 0 ? p + dx : p)).join(" ")}
      fill="none"
      stroke={stroke}
      strokeWidth={w}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );

  // Rim-light pass (offset, warm) underneath the dark figure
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
            {line([0, shoulderY + 8, a.mx, a.my, a.ex, a.ey], rimPass ? s : (jacket ?? s), jacket ? 16 : 12, dx)}
            <circle cx={a.ex + dx} cy={a.ey} r={9} fill={s} />
          </g>
        ))}
        <circle cx={dx} cy={headY} r={HEAD_R} fill={s} />
      </>
    );
  };

  return (
    <g
      style={blur ? { filter: `blur(${blur}px)` } : undefined}
      transform={`translate(${x} ${y + (pose.lift ?? 0) * scale}) scale(${scale * facing} ${scale}) rotate(${pose.sway ?? 0})`}
    >
      {body(true)}
      {body(false)}
      <g transform={`rotate(${pose.headTilt ?? 0} 0 ${headY})`}>
        <circle cx={14} cy={headY - 8} r={5} fill="#fff" />
        <circle cx={36} cy={headY - 8} r={5} fill="#fff" />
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

/** Stickman positioned by feet, with animated pose and an optional stool when sitting. */
export const Actor: React.FC<{
  pose: PoseName;
  x: number;
  feet: number;
  scale?: number;
  facing?: 1 | -1;
  jacket?: string;
  phase?: number;
  blur?: number;
  stool?: boolean;
}> = ({ pose, x, feet, scale = 1.2, facing = 1, jacket, phase, blur, stool = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sit = pose === "sit";
  const hip = feet - (sit ? 78 : 143) * scale;
  return (
    <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      {sit && stool ? (
        <g fill="#1c1418" stroke="#1c1418" strokeLinecap="round">
          <rect x={x - 50 * scale} y={hip + 6 * scale} width={100 * scale} height={16 * scale} rx={6} />
          <line x1={x} y1={hip + 20 * scale} x2={x} y2={feet} strokeWidth={10 * scale} />
          <line x1={x - 40 * scale} y1={feet} x2={x + 40 * scale} y2={feet} strokeWidth={8 * scale} />
        </g>
      ) : null}
      <Stickman
        x={x}
        y={hip}
        scale={scale}
        facing={facing}
        jacket={jacket}
        phase={phase}
        blur={blur}
        pose={getPose(pose, frame, fps)}
      />
    </svg>
  );
};
