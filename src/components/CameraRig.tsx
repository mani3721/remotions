import { useThree } from "@react-three/fiber";
import React, { createContext, useContext, useMemo } from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import * as THREE from "three";
import { z } from "zod";

/**
 * Cinematic camera system for the paper-cutout scenes.
 *
 * Every pose is a pure function of the frame (computeCameraPose), so renders
 * are deterministic: no useFrame, no OrbitControls, no shake. All motion is
 * Easing.inOut(Easing.cubic) or an over-damped spring (damping 28,
 * stiffness 90), so moves are weighted and never snap, whip or roll.
 *
 * Coordinates are relative to `focusTarget`. The paper sets sit around
 * z = 0, so a preset's "z: 6.8" means 6.8 units in front of the subject.
 */

/* -------------------------------------------------------------- schema */
export const CAMERA_PRESETS = [
  "dolly_in",
  "pull_back_reveal",
  "pan_horizontal",
  "low_angle_power",
  "over_shoulder_focus",
  "rack_focus_shift",
] as const;

export const FOREGROUND_KINDS = [
  "none",
  "desk_corner",
  "coffee_cup",
  "plant_leaves",
  "hanging_banner",
] as const;

export const cameraPresetSchema = z.enum(CAMERA_PRESETS);
export const vec3Schema = z.tuple([z.number(), z.number(), z.number()]);

/** Per-clip camera control. Every field is optional. */
export const cameraShotSchema = z.object({
  /** Leave unset to auto-alternate presets by clip index. */
  cameraPreset: cameraPresetSchema.optional(),
  /** What the camera frames. Defaults to the scene's own look target. */
  focusTarget: vec3Schema.optional(),
  /** Subject B for rack_focus_shift. Defaults to 2.4 units right of A. */
  secondaryTarget: vec3Schema.optional(),
  /** Scales every preset's distance; >1 for big sets that must not crop. */
  distanceScale: z.number().min(0.5).max(2.5).optional(),
  /** Out-of-focus cutout at z = 1.6, for foreground parallax. */
  foreground: z.enum(FOREGROUND_KINDS).optional(),
  foregroundSide: z.enum(["left", "right"]).optional(),
});

export type CameraPreset = z.infer<typeof cameraPresetSchema>;
export type ForegroundKind = (typeof FOREGROUND_KINDS)[number];
export type CameraShot = z.infer<typeof cameraShotSchema>;
export type Vec3 = [number, number, number];

/** Wide -> medium character -> low-angle -> push -> pan -> rack, repeating. */
export const AUTO_PRESET_CYCLE: readonly CameraPreset[] = [
  "pull_back_reveal",
  "over_shoulder_focus",
  "low_angle_power",
  "dolly_in",
  "pan_horizontal",
  "rack_focus_shift",
];

export const autoCameraPreset = (index: number): CameraPreset => {
  const n = AUTO_PRESET_CYCLE.length;
  return AUTO_PRESET_CYCLE[((index % n) + n) % n];
};

export type ResolvedShot = {
  readonly preset: CameraPreset;
  readonly target: Vec3;
  readonly secondary: Vec3;
  readonly distanceScale: number;
  readonly foreground: ForegroundKind;
  readonly foregroundSide: "left" | "right";
};

export const resolveShot = (
  shot: CameraShot,
  index: number,
  fallbackTarget: Vec3,
): ResolvedShot => {
  const target = shot.focusTarget ?? fallbackTarget;
  return {
    preset: shot.cameraPreset ?? autoCameraPreset(index),
    target,
    secondary: shot.secondaryTarget ?? [target[0] + 2.4, target[1], target[2]],
    distanceScale: shot.distanceScale ?? 1,
    foreground: shot.foreground ?? "none",
    foregroundSide: shot.foregroundSide ?? (target[0] > 0 ? "left" : "right"),
  };
};

/* ------------------------------------------------- clip -> scene context */
type ShotContextValue = { readonly shot: CameraShot; readonly index: number };

const ShotContext = createContext<ShotContextValue | null>(null);

/** Wrap a scene in this to drive its camera from a clip's settings. */
export const CameraShotProvider: React.FC<{
  readonly shot: CameraShot | undefined;
  readonly index: number;
  readonly children: React.ReactNode;
}> = ({ shot, index, children }) => {
  const value = useMemo(() => ({ shot: shot ?? {}, index }), [shot, index]);
  return <ShotContext.Provider value={value}>{children}</ShotContext.Provider>;
};

/** Read outside <ThreeCanvas>, then pass the result in as props. */
export const useCameraShot = (): ShotContextValue | null =>
  useContext(ShotContext);

/* ------------------------------------------------------------- the math */
export type CameraPose = {
  readonly position: Vec3;
  readonly lookAt: Vec3;
  readonly fov: number;
};

const EASE = Easing.inOut(Easing.cubic);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: Vec3, b: Vec3, t: number): Vec3 => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
  lerp(a[2], b[2], t),
];
const deg = (d: number) => (d * Math.PI) / 180;

export const computeCameraPose = (
  shot: ResolvedShot,
  frame: number,
  durationInFrames: number,
  fps: number,
): CameraPose => {
  const last = Math.max(1, durationInFrames - 1);
  const p = interpolate(frame, [0, last], [0, 1], {
    easing: EASE,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const [tx, ty, tz] = shot.target;
  const s = shot.distanceScale;

  let pose: CameraPose;

  switch (shot.preset) {
    case "dolly_in": {
      // Push in with a slight horizontal drift so the layers separate.
      pose = {
        position: [tx + lerp(-0.35, 0.25, p), ty + lerp(0.38, 0.24, p), tz + lerp(6.8, 4.3, p) * s],
        lookAt: [tx + lerp(-0.12, 0.04, p), ty, tz],
        fov: lerp(42, 40, p),
      };
      break;
    }
    case "pull_back_reveal": {
      pose = {
        position: [tx + lerp(0.12, -0.1, p), ty + lerp(0.12, 0.5, p), tz + lerp(3.6, 6.8, p) * s],
        lookAt: [tx, ty + lerp(0, 0.25, p), tz],
        fov: lerp(40, 42, p),
      };
      break;
    }
    case "pan_horizontal": {
      // The look point trails the camera slightly, like a tracking dolly.
      const x = lerp(-1.8, 1.8, p);
      pose = {
        position: [tx + x, ty + 0.3, tz + 5.2 * s],
        lookAt: [tx + x * 0.75, ty, tz],
        fov: 42,
      };
      break;
    }
    case "low_angle_power": {
      const camY = Math.min(-0.45, ty - 1.1) + lerp(0, 0.15, p);
      pose = {
        position: [tx + lerp(0.5, -0.25, p), camY, tz + lerp(5.6, 4.7, p) * s],
        lookAt: [tx, ty + lerp(0.05, 0.15, p), tz],
        fov: lerp(44, 43, p),
      };
      break;
    }
    case "over_shoulder_focus": {
      // Medium close-up orbited 18° off-axis, settling in from 22°.
      const side = tx <= 0 ? 1 : -1;
      const a = deg(side * lerp(22, 18, p));
      const r = lerp(3.6, 3.2, p) * s;
      pose = {
        position: [tx + Math.sin(a) * r, ty + lerp(0.3, 0.22, p), tz + Math.cos(a) * r],
        lookAt: [tx, ty, tz],
        fov: 40,
      };
      break;
    }
    case "rack_focus_shift": {
      // Gaze shifts A -> B around the clip's midpoint, over-damped (no overshoot).
      const shift = spring({
        frame: frame - Math.round(durationInFrames * 0.35),
        fps,
        config: { damping: 28, stiffness: 90, mass: 1 },
        durationInFrames: Math.max(1, Math.round(durationInFrames * 0.32)),
      });
      const A = shot.target;
      const B = shot.secondary;
      const mid = lerp3(A, B, 0.5);
      pose = {
        position: [
          mid[0] + lerp((A[0] - mid[0]) * 0.35, (B[0] - mid[0]) * 0.35, shift),
          mid[1] + 0.3,
          mid[2] + lerp(5.6, 5.2, p) * s,
        ],
        lookAt: lerp3(A, B, shift),
        fov: 42,
      };
      break;
    }
    default: {
      const never: never = shot.preset;
      throw new Error(`Unknown camera preset ${String(never)}`);
    }
  }

  // A barely-there smooth float so the camera never feels locked off.
  return {
    ...pose,
    position: [
      pose.position[0] + Math.sin(frame * 0.03) * 0.012,
      pose.position[1] + Math.cos(frame * 0.025) * 0.01,
      pose.position[2],
    ],
  };
};

/* ------------------------------------------------------------ the rig */
export const CameraRig: React.FC<{
  readonly cameraPreset: CameraPreset;
  readonly focusTarget: Vec3;
  readonly secondaryTarget?: Vec3;
  readonly distanceScale?: number;
  /**
   * The clip's length. Pass it from outside <ThreeCanvas>: inside the canvas
   * useVideoConfig() reports the whole composition, not the Sequence.
   */
  readonly durationInFrames?: number;
}> = ({
  cameraPreset,
  focusTarget,
  secondaryTarget,
  distanceScale = 1,
  durationInFrames: clipDuration,
}) => {
  const frame = useCurrentFrame();
  const config = useVideoConfig();
  const durationInFrames = clipDuration ?? config.durationInFrames;
  const { fps } = config;
  const camera = useThree((st) => st.camera);

  const shot = resolveShot(
    { cameraPreset, focusTarget, secondaryTarget, distanceScale },
    0,
    focusTarget,
  );
  const pose = computeCameraPose(shot, frame, durationInFrames, fps);

  camera.position.set(...pose.position);
  if (camera instanceof THREE.PerspectiveCamera) {
    camera.fov = pose.fov;
  }
  camera.lookAt(...pose.lookAt);
  camera.updateProjectionMatrix();

  return null;
};

/* ------------------------------------------------- warm rim lighting */
/** A grazing warm back-light that picks out the paper edges. */
export const RimLight: React.FC<{ readonly intensity?: number }> = ({
  intensity = 0.85,
}) => (
  <>
    <directionalLight position={[5.5, 3.2, -2.5]} intensity={intensity} color="#ffcf8f" />
    <directionalLight position={[-5.5, 2.0, -2.0]} intensity={intensity * 0.35} color="#ffe2b8" />
  </>
);

/* --------------------------------------------- soft studio edge vignette */
export const DepthVignette: React.FC = () => (
  <AbsoluteFill
    style={{
      pointerEvents: "none",
      background:
        "radial-gradient(ellipse 78% 72% at 50% 47%, rgba(0,0,0,0) 58%, rgba(28,20,12,0.30) 100%)",
    }}
  />
);

/* ------------------------------------------ out-of-focus foreground */
const FG_Z = 1.6;

/** Draws the cutout on a canvas, blurred to read as out of focus. */
const createForegroundTexture = (kind: ForegroundKind, mirror: boolean) => {
  const W = 512;
  const H = 512;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return new THREE.CanvasTexture(canvas);
  }
  if (mirror) {
    ctx.translate(W, 0);
    ctx.scale(-1, 1);
  }
  ctx.filter = "blur(9px)";

  if (kind === "desk_corner") {
    ctx.fillStyle = "#3b2a20";
    ctx.beginPath();
    ctx.moveTo(30, 200);
    ctx.lineTo(W, 150);
    ctx.lineTo(W, H);
    ctx.lineTo(30, H);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#8a6646";
    ctx.beginPath();
    ctx.moveTo(30, 200);
    ctx.lineTo(W, 150);
    ctx.lineTo(W, 178);
    ctx.lineTo(30, 228);
    ctx.closePath();
    ctx.fill();
  } else if (kind === "coffee_cup") {
    ctx.fillStyle = "#d8cdb8";
    ctx.beginPath();
    ctx.ellipse(250, 470, 210, 40, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#efe7d6";
    ctx.beginPath();
    ctx.moveTo(110, 170);
    ctx.lineTo(390, 170);
    ctx.lineTo(360, 455);
    ctx.lineTo(140, 455);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#efe7d6";
    ctx.lineWidth = 34;
    ctx.beginPath();
    ctx.arc(400, 290, 62, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
    ctx.fillStyle = "#4a3022";
    ctx.beginPath();
    ctx.ellipse(250, 172, 140, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(60,40,25,0.25)";
    ctx.fillRect(300, 190, 70, 260);
  } else if (kind === "plant_leaves") {
    const leaves: [number, number, number, number, string][] = [
      [120, 430, 70, 210, "#3f5a3a"],
      [190, 400, 60, 190, "#56744c"],
      [80, 330, 55, 170, "#4a6a42"],
      [250, 460, 60, 200, "#3a5236"],
      [150, 250, 50, 150, "#5f7f54"],
      [300, 380, 50, 160, "#4a6a42"],
    ];
    leaves.forEach(([x, y, rx, ry, c], i) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-0.9 + i * 0.32);
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.ellipse(0, -ry * 0.6, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  } else if (kind === "hanging_banner") {
    const colors = ["#c2412f", "#e3b74e", "#8a9a84", "#2f3a52"];
    ctx.strokeStyle = "#2a2522";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(0, 60);
    ctx.quadraticCurveTo(W / 2, 170, W, 60);
    ctx.stroke();
    for (let i = 0; i < 7; i++) {
      const t = (i + 0.5) / 7;
      const x = t * W;
      // The string's quadratic curve sags 55px at its midpoint.
      const y = 60 + 4 * t * (1 - t) * 55 - 4;
      ctx.fillStyle = colors[i % colors.length];
      ctx.beginPath();
      ctx.moveTo(x - 30, y);
      ctx.lineTo(x + 30, y);
      ctx.lineTo(x, y + 90);
      ctx.closePath();
      ctx.fill();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
};

/**
 * Places an out-of-focus cutout at z = 1.6, framed against the edge of the
 * view as seen from the shot's mid-point pose. It stays fixed in the world,
 * so the camera's motion gives real foreground parallax.
 */
export const ForegroundFrame: React.FC<{
  readonly shot: ResolvedShot;
  /** The clip's length; see CameraRig. */
  readonly durationInFrames?: number;
}> = ({ shot, durationInFrames: clipDuration }) => {
  const frame = useCurrentFrame();
  const config = useVideoConfig();
  const durationInFrames = clipDuration ?? config.durationInFrames;
  const { fps, width, height } = config;
  const kind = shot.foreground;
  const mirror = shot.foregroundSide === "left";
  const texture = useMemo(
    () => (kind === "none" ? null : createForegroundTexture(kind, mirror)),
    [kind, mirror],
  );

  if (!texture || kind === "none") {
    return null;
  }

  const mid = computeCameraPose(shot, Math.round(durationInFrames / 2), durationInFrames, fps);
  const [cx0, cy0, cz0] = mid.position;
  const [lx, ly, lz] = mid.lookAt;
  const dist = cz0 - FG_Z;
  if (dist < 0.4 || cz0 - lz < 0.01) {
    return null;
  }

  // Where the view axis crosses the foreground plane.
  const k = (cz0 - FG_Z) / (cz0 - lz);
  const cx = cx0 + (lx - cx0) * k;
  const cy = cy0 + (ly - cy0) * k;
  const halfH = Math.tan(deg(mid.fov / 2)) * dist;
  const halfW = halfH * (width / height);
  const sign = mirror ? -1 : 1;

  let w: number;
  let h: number;
  let x: number;
  let y: number;
  let sway = 0;

  if (kind === "desk_corner") {
    w = halfW * 0.95;
    h = halfH * 0.6;
    x = cx + sign * (halfW - w * 0.38);
    y = cy - halfH + h * 0.28;
  } else if (kind === "coffee_cup") {
    h = halfH * 0.72;
    w = h;
    x = cx + sign * (halfW - w * 0.3);
    y = cy - halfH + h * 0.32;
  } else if (kind === "plant_leaves") {
    h = halfH * 1.15;
    w = h * 0.85;
    x = cx + sign * (halfW - w * 0.22);
    y = cy - halfH * 0.2;
    sway = Math.sin(frame * 0.045) * 0.025;
  } else {
    w = halfW * 1.7;
    h = halfH * 0.42;
    x = cx + sign * halfW * 0.3;
    y = cy + halfH - h * 0.32;
    sway = Math.sin(frame * 0.035) * 0.012;
  }

  return (
    <mesh position={[x, y, FG_Z]} rotation={[0, 0, sway]} renderOrder={10}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial
        map={texture}
        transparent
        depthWrite={false}
        toneMapped={false}
        opacity={0.94}
      />
    </mesh>
  );
};
