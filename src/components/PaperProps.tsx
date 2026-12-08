import React from "react";
import {
  interpolate,
  random,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { PaperArrow, PaperDisc, PaperRect } from "../PaperCutoutMesh";
import { PALETTE, usePaperGrain, useSteppedFrame } from "./PaperSceneBase";

/**
 * Shared cardstock props used across the twelve scenes. Every one of these
 * animates continuously off `useCurrentFrame()` so no shot is ever static.
 */

/* ------------------------------------------------------------- the desk */
export const PaperDesk: React.FC<{
  readonly position?: [number, number, number];
  readonly width?: number;
  readonly color?: string;
}> = ({ position = [0, -1.6, 0], width = 3.4, color = "#9c7b55" }) => {
  const grain = usePaperGrain(color, "desk-grain", 0.16);

  return (
    <group position={position}>
      <PaperRect
        width={width}
        height={0.22}
        color={color}
        texture={grain}
        seed="desk-top"
        thickness={0.14}
        border={0.05}
        radius={0.04}
      />
      {[-1, 1].map((s) => (
        <group key={s} position={[s * (width / 2 - 0.26), -0.46, -0.03]}>
          <PaperRect
            width={0.18}
            height={0.75}
            color="#7d6044"
            seed={`desk-leg-${s}`}
            thickness={0.09}
            border={0.04}
          />
        </group>
      ))}
    </group>
  );
};

/* ----------------------------------------------------------- the laptop */
export const PaperLaptop: React.FC<{
  readonly position?: [number, number, number];
  readonly screenColor?: string;
  /** Adds a flicker + typing-light animation on the screen. */
  readonly active?: boolean;
}> = ({ position = [0, 0, 0], screenColor = "#3d566e", active = true }) => {
  const stepped = useSteppedFrame();
  const flicker = active ? 0.86 + Math.sin(stepped * 0.4) * 0.14 : 1;

  return (
    <group position={position}>
      {/* base */}
      <group rotation={[-0.35, 0, 0]}>
        <PaperRect
          width={0.86}
          height={0.5}
          color="#b9bfc8"
          seed="laptop-base"
          thickness={0.05}
          border={0.035}
          radius={0.04}
        />
      </group>
      {/* screen, hinged back */}
      <group position={[0, 0.32, -0.16]} rotation={[0.22, 0, 0]}>
        <PaperRect
          width={0.88}
          height={0.62}
          color="#848c98"
          seed="laptop-lid"
          thickness={0.05}
          border={0.035}
          radius={0.04}
        />
        <mesh position={[0, 0, 0.058]}>
          <planeGeometry args={[0.74, 0.48]} />
          <meshBasicMaterial color={screenColor} toneMapped={false} />
        </mesh>
        {/* scrolling code lines */}
        {Array.from({ length: 5 }).map((_, i) => {
          const w = 0.18 + random(`code-${i}`) * 0.42;
          const lit = active
            ? ((Math.floor(stepped / 6) + i) % 5) / 5 + 0.3
            : 0.6;
          return (
            <mesh key={i} position={[-0.3 + w / 2, 0.16 - i * 0.08, 0.062]}>
              <planeGeometry args={[w, 0.028]} />
              <meshBasicMaterial
                color="#9fe7c0"
                toneMapped={false}
                transparent
                opacity={Math.min(1, lit * flicker)}
              />
            </mesh>
          );
        })}
      </group>
    </group>
  );
};

/* ------------------------------------------------------ lightbulb cutout */
export const PaperLightbulb: React.FC<{
  readonly position?: [number, number, number];
  readonly from?: number;
}> = ({ position = [0, 0, 0], from = 0 }) => {
  const frame = useCurrentFrame();
  const stepped = useSteppedFrame();
  const { fps } = useVideoConfig();

  const pop = spring({
    frame: frame - from,
    fps,
    config: { damping: 24, stiffness: 120, mass: 1 },
    durationInFrames: 22,
  });

  if (pop <= 0.001) {
    return null;
  }

  const glow = 0.72 + Math.sin(stepped * 0.22) * 0.28;
  const bob = Math.sin(stepped * 0.08) * 0.05;

  return (
    <group position={[position[0], position[1] + bob, position[2]]} scale={pop}>
      {/* radiating rays */}
      {Array.from({ length: 10 }).map((_, i) => {
        const a = (i / 10) * Math.PI * 2 + stepped * 0.012;
        const len = 0.26 + Math.sin(stepped * 0.18 + i) * 0.08;
        return (
          <mesh
            key={i}
            position={[Math.cos(a) * 0.62, Math.sin(a) * 0.62, -0.05]}
            rotation={[0, 0, a]}
          >
            <planeGeometry args={[len, 0.05]} />
            <meshBasicMaterial
              color="#ffd34d"
              toneMapped={false}
              transparent
              opacity={glow}
            />
          </mesh>
        );
      })}

      {/* glow halo */}
      <mesh position={[0, 0, -0.03]}>
        <circleGeometry args={[0.52, 32]} />
        <meshBasicMaterial
          color="#ffe79a"
          toneMapped={false}
          transparent
          opacity={glow * 0.5}
        />
      </mesh>

      <PaperDisc
        radius={0.3}
        color="#ffd84d"
        seed="bulb"
        thickness={0.07}
        border={0.045}
      />
      {/* filament */}
      <mesh position={[0, 0, 0.06]}>
        <planeGeometry args={[0.06, 0.2]} />
        <meshBasicMaterial color="#b07d16" toneMapped={false} />
      </mesh>
      {/* screw base */}
      <group position={[0, -0.36, 0]}>
        <PaperRect
          width={0.22}
          height={0.18}
          color="#b9a07a"
          seed="bulb-base"
          thickness={0.06}
          border={0.035}
        />
      </group>
    </group>
  );
};

/* ------------------------------------------------------ expense bill pile */
export const ExpenseBills: React.FC<{
  readonly count?: number;
  readonly from?: number;
  readonly seed?: string;
}> = ({ count = 14, from = 0, seed = "bill" }) => {
  const frame = useCurrentFrame();
  const stepped = useSteppedFrame();
  const { fps } = useVideoConfig();
  const grain = usePaperGrain("#e8d9d4", `${seed}-grain`, 0.14);

  return (
    <group>
      {Array.from({ length: count }).map((_, i) => {
        const delay = from + i * 4;
        const drop = spring({
          frame: frame - delay,
          fps,
          config: { damping: 24, stiffness: 120, mass: 1 },
          durationInFrames: 26,
        });

        if (drop <= 0.001) {
          return null;
        }

        const side = i % 2 === 0 ? -1 : 1;
        const tx = side * (1.4 + random(`${seed}-x-${i}`) * 1.9);
        const ty = -2.0 + Math.floor(i / 2) * 0.34;
        const tz = 0.4 + random(`${seed}-z-${i}`) * 0.7;
        const rot = (random(`${seed}-r-${i}`) - 0.5) * 0.7;

        const y = interpolate(drop, [0, 1], [ty + 4.2, ty]);
        const settle = drop > 0.96 ? Math.sin(stepped * 0.1 + i) * 0.02 : 0;

        return (
          <group
            key={i}
            position={[tx, y, tz]}
            rotation={[0, 0, rot + settle]}
            scale={0.9}
          >
            <PaperRect
              width={0.84}
              height={1.08}
              color="#efe2dd"
              texture={grain}
              seed={`${seed}-${i}`}
              thickness={0.04}
              border={0.03}
              edge="torn"
            />
            {/* red "OVERDUE" band + ruled lines */}
            <mesh position={[0, 0.36, 0.05]}>
              <planeGeometry args={[0.66, 0.12]} />
              <meshBasicMaterial color={PALETTE.red} toneMapped={false} />
            </mesh>
            {Array.from({ length: 4 }).map((_, l) => (
              <mesh key={l} position={[0, 0.1 - l * 0.14, 0.05]}>
                <planeGeometry args={[0.56, 0.035]} />
                <meshBasicMaterial color="#b9aba6" toneMapped={false} />
              </mesh>
            ))}
          </group>
        );
      })}
    </group>
  );
};

/* ------------------------------------------------------------ bar chart */
export const PaperBarChart: React.FC<{
  readonly bars: readonly { h: number; delay: number }[];
  readonly position?: [number, number, number];
  readonly color?: string;
  readonly highlightColor?: string;
  readonly barWidth?: number;
  readonly gap?: number;
  readonly seed?: string;
}> = ({
  bars,
  position = [0, -1.9, 0],
  color = PALETTE.slate,
  highlightColor = PALETTE.green,
  barWidth = 0.6,
  gap = 0.26,
  seed = "chart",
}) => {
  const frame = useCurrentFrame();
  const stepped = useSteppedFrame();
  const { fps } = useVideoConfig();
  const grain = usePaperGrain("#ffffff", `${seed}-bar-grain`, 0.16);

  const step = barWidth + gap;
  const totalW = bars.length * step - gap;

  return (
    <group position={position}>
      {bars.map((bar, i) => {
        const pop = spring({
          frame: frame - bar.delay,
          fps,
          config: { damping: 24, stiffness: 120, mass: 1 },
          durationInFrames: 22,
        });

        if (pop <= 0.001) {
          return null;
        }

        // Pop-up-book hinge: swings up from flat on its base.
        const hinge = interpolate(pop, [0, 1], [-Math.PI / 2, 0]);
        const wobble = pop > 0.97 ? Math.sin(stepped * 0.09 + i) * 0.01 : 0;
        const shade = i === bars.length - 1 ? highlightColor : color;
        const x = -totalW / 2 + barWidth / 2 + i * step;

        return (
          <group key={i} position={[x, 0, 0]}>
            <group rotation={[hinge + wobble, 0, 0]}>
              <group position={[0, bar.h / 2, 0]}>
                <PaperRect
                  width={barWidth}
                  height={bar.h}
                  color={shade}
                  texture={grain}
                  seed={`${seed}-b-${i}`}
                  thickness={0.1}
                  border={0.055}
                  radius={0.02}
                />
                <mesh position={[0, bar.h / 2 - 0.1, 0.11]}>
                  <planeGeometry args={[barWidth * 0.7, 0.04]} />
                  <meshBasicMaterial color="#ffffff" toneMapped={false} />
                </mesh>
              </group>
            </group>
          </group>
        );
      })}

      <group position={[0, -0.09, 0.02]}>
        <PaperRect
          width={totalW + 0.6}
          height={0.08}
          color={PALETTE.slate}
          seed={`${seed}-baseline`}
          thickness={0.05}
          border={0.03}
        />
      </group>
    </group>
  );
};

/* ------------------------------------------------------- growth arrow */
export const GrowthArrow: React.FC<{
  readonly from: number;
  readonly duration?: number;
  readonly position?: [number, number, number];
  readonly angle?: number;
  readonly length?: number;
  readonly color?: string;
  readonly seed?: string;
}> = ({
  from,
  duration = 40,
  position = [-2.6, -1.6, 0.6],
  angle = 0.52,
  length = 4.2,
  color = PALETTE.green,
  seed = "growth",
}) => {
  const frame = useCurrentFrame();
  const stepped = useSteppedFrame();
  const { fps } = useVideoConfig();

  const sweep = spring({
    frame: frame - from,
    fps,
    config: { damping: 200, mass: 0.9 },
    durationInFrames: duration,
  });

  if (sweep <= 0.001) {
    return null;
  }

  const wiggle = Math.sin(stepped * 0.08) * 0.012;

  return (
    <group
      position={position}
      rotation={[0, 0, angle + wiggle]}
      scale={[sweep, 1, 1]}
    >
      <PaperArrow
        length={length}
        width={0.26}
        color={color}
        seed={seed}
        thickness={0.09}
        border={0.05}
      />
    </group>
  );
};

/* ------------------------------------------------------ gold coin stack */
export const CoinStack: React.FC<{
  readonly position?: [number, number, number];
  readonly count?: number;
  readonly from?: number;
  readonly seed?: string;
}> = ({ position = [0, -2, 0.8], count = 5, from = 0, seed = "coins" }) => {
  const frame = useCurrentFrame();
  const stepped = useSteppedFrame();
  const { fps } = useVideoConfig();

  return (
    <group position={position}>
      {Array.from({ length: count }).map((_, i) => {
        const pop = spring({
          frame: frame - from - i * 5,
          fps,
          config: { damping: 24, stiffness: 120, mass: 1 },
          durationInFrames: 20,
        });

        if (pop <= 0.001) {
          return null;
        }

        const wob = Math.sin(stepped * 0.1 + i) * 0.03;

        return (
          <group
            key={i}
            position={[wob, i * 0.13, 0]}
            rotation={[0, 0, wob * 0.6]}
            scale={pop}
          >
            <PaperDisc
              radius={0.3}
              color={PALETTE.gold}
              seed={`${seed}-${i}`}
              thickness={0.09}
              border={0.045}
            />
            <mesh position={[0, 0, 0.055]}>
              <ringGeometry args={[0.13, 0.17, 24]} />
              <meshBasicMaterial color="#a9801f" toneMapped={false} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

/* ------------------------------------------------------ skyline cutouts */
export const PaperSkyline: React.FC<{
  readonly from?: number;
  readonly position?: [number, number, number];
  readonly scale?: number;
  readonly seed?: string;
  readonly count?: number;
  readonly dark?: boolean;
}> = ({
  from = 0,
  position = [0, -0.6, -1.9],
  scale = 0.7,
  seed = "sky",
  count = 11,
  dark = false,
}) => {
  const frame = useCurrentFrame();
  const stepped = useSteppedFrame();
  const { fps } = useVideoConfig();

  const buildings = React.useMemo(
    () =>
      Array.from({ length: count }).map((_, i) => ({
        x: -(count - 1) * 0.65 + i * 1.3,
        w: 0.8 + random(`${seed}-w-${i}`) * 0.5,
        h: 1.9 + random(`${seed}-h-${i}`) * 2.4,
        z: i % 2 === 0 ? -0.25 : 0,
        color:
          i % 3 === 0
            ? dark
              ? "#2b3346"
              : PALETTE.sage
            : i % 3 === 1
              ? dark
                ? "#232a3b"
                : PALETTE.slate
              : dark
                ? "#323b50"
                : "#6b7a6a",
        delay: from + i * 1.4,
        seed: `${seed}-${i}`,
      })),
    [count, seed, dark, from],
  );

  return (
    <group position={position} scale={scale}>
      {buildings.map((b) => {
        const rise = spring({
          frame: frame - b.delay,
          fps,
          config: { damping: 200, mass: 0.7 },
          durationInFrames: 26,
        });
        const y = interpolate(rise, [0, 1], [-b.h, b.h / 2]);
        const sway = Math.sin(stepped * 0.05 + random(`${b.seed}-p`) * 6) * 0.006;

        return (
          <group key={b.seed} position={[b.x, y, b.z]} rotation={[0, 0, sway]}>
            <PaperRect
              width={b.w}
              height={b.h}
              color={b.color}
              seed={b.seed}
              thickness={0.05}
              border={0.035}
              radius={0.015}
            />
            {Array.from({ length: 12 }).map((_, i) => {
              const col = i % 3;
              const row = Math.floor(i / 3);
              const wy = b.h / 2 - 0.28 - row * 0.32;
              if (wy < -b.h / 2 + 0.2) {
                return null;
              }

              // Windows blink on a slow stepped cycle.
              const lit =
                random(`${b.seed}-lit-${i}`) >
                0.42 + Math.sin(stepped * 0.03 + i) * 0.08;
              return (
                <mesh key={i} position={[(col - 1) * (b.w * 0.27), wy, 0.055]}>
                  <planeGeometry args={[b.w * 0.16, 0.13]} />
                  <meshBasicMaterial
                    color={lit ? "#f3d9a4" : "#2c3240"}
                    toneMapped={false}
                  />
                </mesh>
              );
            })}
          </group>
        );
      })}
    </group>
  );
};

/* --------------------------------------------------------- storm cloud */
export const StormCloud: React.FC<{
  readonly position?: [number, number, number];
  readonly from?: number;
  readonly seed?: string;
}> = ({ position = [0, 2, 0.4], from = 0, seed = "storm" }) => {
  const frame = useCurrentFrame();
  const stepped = useSteppedFrame();
  const { fps } = useVideoConfig();

  const roll = spring({
    frame: frame - from,
    fps,
    config: { damping: 200, mass: 1.1 },
    durationInFrames: 34,
  });

  if (roll <= 0.001) {
    return null;
  }

  const x = interpolate(roll, [0, 1], [position[0] - 6, position[0]]);
  const drift = Math.sin(stepped * 0.04) * 0.14;
  // Lightning flashes on a deterministic stepped cycle.
  const flash = Math.floor(stepped / 2) % 17 === 0 ? 1 : 0;

  return (
    <group position={[x + drift, position[1], position[2]]}>
      {[
        [-0.8, 0, 0.62],
        [0, 0.17, 0.82],
        [0.85, 0, 0.6],
        [0.4, -0.2, 0.5],
        [-0.45, -0.2, 0.48],
      ].map(([cx, cy, r], i) => (
        <group key={i} position={[cx, cy, i * 0.01]}>
          <PaperDisc
            radius={r}
            color={i % 2 === 0 ? "#6f7b90" : "#5c687c"}
            seed={`${seed}-c-${i}`}
            thickness={0.07}
            border={0.04}
          />
        </group>
      ))}

      {/* rain streaks */}
      {Array.from({ length: 12 }).map((_, i) => {
        const rx = -1.1 + i * 0.2;
        const fall = ((stepped * 0.09 + random(`${seed}-d-${i}`) * 2) % 2) - 0.2;
        return (
          <mesh key={i} position={[rx, -0.9 - fall, 0.2]}>
            <planeGeometry args={[0.03, 0.24]} />
            <meshBasicMaterial
              color="#9fb6d4"
              toneMapped={false}
              transparent
              opacity={0.75}
            />
          </mesh>
        );
      })}

      {/* lightning bolt */}
      {flash ? (
        <mesh position={[0.1, -1.3, 0.3]} rotation={[0, 0, 0.15]}>
          <planeGeometry args={[0.18, 1.0]} />
          <meshBasicMaterial color="#ffe99a" toneMapped={false} />
        </mesh>
      ) : null}
    </group>
  );
};
