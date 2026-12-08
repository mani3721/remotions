import { useCurrentFrame } from "remotion";
import { BACKGROUNDS } from "../backgrounds";
import { Actor, getPose, Stickman } from "../Stickman";
import type { BackgroundName, Mood, PoseName } from "../types";
import { Svg } from "../util";

// Feet line per background
const FLOOR: Record<BackgroundName, number> = {
  Office: 960,
  NightCity: 930,
  Street: 930,
  Gradient: 965,
};

type Spot = "left" | "center" | "right";
const SPOT_X: Record<Spot, number> = { left: 420, center: 960, right: 1420 };

/** Blurred foreground figure for depth of field. */
export const ForegroundFigure: React.FC<{ side?: "left" | "right" }> = ({ side = "left" }) => {
  const frame = useCurrentFrame();
  const pose = getPose("idle", frame, 30);
  return (
    <Svg>
      <Stickman
        x={side === "left" ? 140 : 1780}
        y={1200}
        scale={2.6}
        facing={side === "left" ? 1 : -1}
        phase={4}
        blur={12}
        pose={pose}
      />
    </Svg>
  );
};

/**
 * Background + hero character. In the Office, `sit` places the hero at the desk
 * (drawn behind it); every other pose stands on the floor at `spot`.
 */
export const Stage: React.FC<{
  background: BackgroundName;
  mood: Mood;
  pose: PoseName;
  spot?: Spot;
  facing?: 1 | -1;
  scale?: number;
  foreground?: boolean;
  extras?: React.ReactNode; // more actors on the subject plane
  children?: React.ReactNode; // overlays (text, panels) that move with the camera
}> = ({ background, mood, pose, spot = "right", facing, scale = 1.2, foreground, extras, children }) => {
  const Bg = BACKGROUNDS[background];
  const atDesk = background === "Office" && pose === "sit";
  const hero = atDesk ? (
    <Actor pose="sit" x={330} feet={885} scale={1} stool />
  ) : (
    <Actor
      pose={pose}
      x={SPOT_X[spot]}
      feet={FLOOR[background]}
      scale={scale}
      facing={facing ?? (spot === "right" ? -1 : 1)}
      jacket="#2f5f9e"
      phase={2.5}
    />
  );
  return (
    <Bg mood={mood} behind={atDesk ? hero : null}>
      {atDesk ? null : hero}
      {extras}
      {children}
      {foreground ? <ForegroundFigure /> : null}
    </Bg>
  );
};

export { FLOOR, SPOT_X };
