import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import React, { useMemo } from "react";
import {
  AbsoluteFill,
  interpolate,
  random,
  Sequence,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { z } from "zod";
import {
  PaperArrow,
  PaperDisc,
  PaperRect,
} from "./PaperCutoutMesh";
import {
  createLedgerTexture,
  createPaperGrainTexture,
} from "./PaperTexture";

export const paperFinanceStory3DSchema = z.object({
  headlineText: z.string(),
  subLabel: z.string(),
  metricValue: z.string(),
  accentColor: z.string(),
});

export type PaperFinanceStory3DProps = z.infer<
  typeof paperFinanceStory3DSchema
>;

export const defaultPaperFinanceStory3DProps: PaperFinanceStory3DProps = {
  headlineText: "THE $1B LEAP",
  subLabel: "VALUATION GROWTH",
  metricValue: "$1,000,000,000",
  accentColor: "#16a34a",
};

/* ---------------------------------------------------------------- palette */
const CREAM = "#f5f0e6";
const SLATE = "#3f4654";
const SAGE = "#8a9a84";

/* -------------------------------------------------------------------------
 * Stop-motion cadence helper: quantize to every 2nd frame so hand-animated
 * wiggle reads at 15fps inside a 30fps render.
 * ---------------------------------------------------------------------- */
const useSteppedFrame = (): number => {
  const frame = useCurrentFrame();
  return Math.floor(frame / 2) * 2;
};

/* -------------------------------------------------------------------------
 * Camera: horizontal + dolly parallax glide across the 16:9 frame.
 * (-1.4, 0.2, 7.2) -> (1.1, -0.1, 5.6) across the whole composition.
 * ---------------------------------------------------------------------- */
const CameraRig: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const camera = useThree((s) => s.camera);

  const t = interpolate(frame, [0, durationInFrames - 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // Ease so the glide starts and ends softly.
  const eased = t * t * (3 - 2 * t);

  const x = interpolate(eased, [0, 1], [-1.4, 1.1]);
  const y = interpolate(eased, [0, 1], [0.2, -0.1]);
  const z = interpolate(eased, [0, 1], [7.2, 5.6]);

  camera.position.set(x, y, z);
  camera.lookAt(x * 0.3, y * 0.4, 0);
  camera.updateProjectionMatrix();

  return null;
};

/* ------------------------------------------------------------- lighting */
const Lighting: React.FC = () => {
  return (
    <>
      <ambientLight intensity={1.15} color="#fff6e6" />
      <directionalLight
        position={[-4.5, 5.5, 5]}
        intensity={2.3}
        color="#ffe9c4"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-camera-near={0.5}
        shadow-camera-far={24}
        shadow-bias={-0.0012}
        shadow-radius={6}
      />
      {/* Cool bounce fill from the right keeps the shadow sides readable. */}
      <directionalLight
        position={[5, -1.5, 4]}
        intensity={0.5}
        color="#cfd9e8"
      />
    </>
  );
};

/* ---------------------------------------------- Layer 1 — ledger backdrop */
const Backdrop: React.FC = () => {
  const texture = useMemo(() => createLedgerTexture(CREAM, "ledger"), []);

  return (
    <mesh position={[0, 0, -2.5]} receiveShadow>
      <planeGeometry args={[26, 15]} />
      <meshStandardMaterial map={texture} color={CREAM} roughness={0.98} />
    </mesh>
  );
};

/* --------------------------------------------- Layer 2 — skyline cutouts */
type Building = {
  x: number;
  w: number;
  h: number;
  z: number;
  color: string;
  delay: number;
  seed: string;
};

const BUILDINGS: Building[] = [
  { x: -5.0, w: 1.0, h: 2.3, z: -1.45, color: SAGE, delay: 0, seed: "b0" },
  { x: -3.8, w: 0.85, h: 3.2, z: -1.2, color: SLATE, delay: 2, seed: "b1" },
  { x: -2.6, w: 1.1, h: 2.5, z: -1.4, color: "#6b7a6a", delay: 4, seed: "b2" },
  { x: -1.3, w: 0.9, h: 3.9, z: -1.2, color: SLATE, delay: 3, seed: "b3" },
  { x: -0.1, w: 1.15, h: 2.8, z: -1.45, color: SAGE, delay: 6, seed: "b4" },
  { x: 1.2, w: 0.95, h: 3.5, z: -1.2, color: "#454c5b", delay: 5, seed: "b5" },
  { x: 2.5, w: 1.2, h: 2.4, z: -1.42, color: "#6b7a6a", delay: 8, seed: "b6" },
  { x: 3.8, w: 0.9, h: 3.1, z: -1.2, color: SLATE, delay: 7, seed: "b7" },
  { x: 5.1, w: 1.05, h: 2.6, z: -1.45, color: SAGE, delay: 9, seed: "b8" },
];

const Skyline: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const stepped = useSteppedFrame();

  return (
    // Pushed back and scaled down so the skyline reads as distant
    // mid-ground rather than competing with the hero chart.
    <group position={[0, -0.45, -1.6]} scale={0.62}>
      {BUILDINGS.map((b) => {
        // Rise from the bottom between frames 0-30.
        const rise = spring({
          frame: frame - b.delay,
          fps,
          config: { damping: 200, mass: 0.7 },
          durationInFrames: 26,
        });
        const y = interpolate(rise, [0, 1], [-b.h, b.h / 2]);
        const sway =
          Math.sin(stepped * 0.05 + random(`${b.seed}-phase`) * 6) * 0.006;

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
            {/* Window grid punched into the facade. */}
            {Array.from({ length: 12 }).map((_, i) => {
              const col = i % 3;
              const row = Math.floor(i / 3);
              const wy = b.h / 2 - 0.3 - row * 0.34;
              if (wy < -b.h / 2 + 0.2) {
                return null;
              }

              const lit = random(`${b.seed}-lit-${i}`) > 0.45;
              return (
                <mesh
                  key={i}
                  position={[(col - 1) * (b.w * 0.27), wy, 0.055]}
                >
                  <planeGeometry args={[b.w * 0.16, 0.14]} />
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

/* ------------------------------------- Layer 3 — hero bar chart + arrow */
const BARS = [
  { x: -2.55, h: 1.05, delay: 15, seed: "bar0" },
  { x: -1.35, h: 1.75, delay: 28, seed: "bar1" },
  { x: -0.15, h: 2.5, delay: 42, seed: "bar2" },
  { x: 1.05, h: 3.35, delay: 56, seed: "bar3" },
];

const BarChart: React.FC<{ readonly accentColor: string }> = ({
  accentColor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const stepped = useSteppedFrame();

  const grain = useMemo(
    () => createPaperGrainTexture("#ffffff", "bar-grain", 0.16),
    [],
  );

  const baseY = -1.85;
  const barW = 0.78;

  return (
    <group position={[0, 0, 0]}>
      {BARS.map((bar, i) => {
        // Snappy pop-up-book hinge: rotates up from flat on its base.
        const pop = spring({
          frame: frame - bar.delay,
          fps,
          config: { damping: 11, mass: 0.55, stiffness: 120 },
          durationInFrames: 22,
        });

        const hinge = interpolate(pop, [0, 1], [-Math.PI / 2, 0]);
        const wobble = pop > 0.98 ? Math.sin(stepped * 0.09 + i) * 0.008 : 0;

        // Lighter stock for earlier bars, full accent for the last one.
        const shade = i === BARS.length - 1 ? accentColor : SLATE;

        return (
          <group key={bar.seed} position={[bar.x, baseY, 0]}>
            <group rotation={[hinge + wobble, 0, 0]}>
              <group position={[0, bar.h / 2, 0]}>
                <PaperRect
                  width={barW}
                  height={bar.h}
                  color={shade}
                  texture={grain}
                  seed={bar.seed}
                  thickness={0.1}
                  border={0.055}
                  radius={0.02}
                />
                {/* Cap stripe so each pillar reads as stacked stock. */}
                <mesh position={[0, bar.h / 2 - 0.12, 0.11]}>
                  <planeGeometry args={[barW * 0.7, 0.05]} />
                  <meshBasicMaterial color="#ffffff" toneMapped={false} />
                </mesh>
              </group>
            </group>
          </group>
        );
      })}

      {/* Ground rule the bars stand on. */}
      <group position={[-0.7, baseY - 0.08, 0.02]}>
        <PaperRect
          width={5.6}
          height={0.09}
          color={SLATE}
          seed="baseline"
          thickness={0.05}
          border={0.03}
        />
      </group>
    </group>
  );
};

const GrowthArrow: React.FC<{ readonly accentColor: string }> = ({
  accentColor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const stepped = useSteppedFrame();

  // Sweeps diagonally across the bars from frame 45 to 95.
  const sweep = spring({
    frame: frame - 45,
    fps,
    config: { damping: 200, mass: 0.9 },
    durationInFrames: 50,
  });

  if (sweep <= 0.001) {
    return null;
  }

  const wiggle = Math.sin(stepped * 0.08) * 0.012;
  const length = 4.4;

  return (
    <group
      position={[-2.95, -1.55, 0.55]}
      rotation={[0, 0, 0.52 + wiggle]}
      scale={[sweep, 1, 1]}
    >
      <PaperArrow
        length={length}
        width={0.26}
        color={accentColor}
        seed="growth-arrow"
        thickness={0.09}
        border={0.05}
      />
    </group>
  );
};

/* ------------------------------- Layer 4 — foreground currency + coins */
type Accent = {
  seed: string;
  from: "left" | "right";
  pos: [number, number, number];
  rot: number;
  kind: "bill" | "coin";
  delay: number;
};

const ACCENTS: Accent[] = [
  { seed: "a0", from: "left", pos: [-3.3, -1.75, 1.0], rot: 0.22, kind: "bill", delay: 50 },
  { seed: "a1", from: "left", pos: [-2.75, -2.15, 1.1], rot: -0.14, kind: "coin", delay: 56 },
  { seed: "a2", from: "right", pos: [3.0, -1.8, 1.0], rot: -0.26, kind: "bill", delay: 52 },
  { seed: "a3", from: "right", pos: [2.45, -2.2, 1.12], rot: 0.18, kind: "coin", delay: 60 },
  { seed: "a4", from: "right", pos: [3.5, -1.0, 1.05], rot: 0.4, kind: "coin", delay: 66 },
];

const ForegroundAccents: React.FC<{ readonly accentColor: string }> = ({
  accentColor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const stepped = useSteppedFrame();

  const billTexture = useMemo(
    () => createPaperGrainTexture("#dfe8d6", "bill-grain", 0.14),
    [],
  );

  return (
    <>
      {ACCENTS.map((a) => {
        const slide = spring({
          frame: frame - a.delay,
          fps,
          config: { damping: 15, mass: 0.6 },
          durationInFrames: 26,
        });

        const offscreen = a.from === "left" ? -4.5 : 4.5;
        const x = interpolate(slide, [0, 1], [a.pos[0] + offscreen, a.pos[0]]);
        // Stepped wobble once settled.
        const wobble =
          Math.sin(stepped * 0.11 + random(`${a.seed}-ph`) * 6) * 0.05 * slide;

        return (
          <group
            key={a.seed}
            position={[x, a.pos[1], a.pos[2]]}
            rotation={[0, 0, a.rot + wobble]}
            scale={slide}
          >
            {a.kind === "bill" ? (
              <group>
                <PaperRect
                  width={1.15}
                  height={0.52}
                  color="#cfdcc4"
                  texture={billTexture}
                  seed={a.seed}
                  thickness={0.045}
                  border={0.04}
                  edge="torn"
                />
                <mesh position={[0, 0, 0.06]}>
                  <circleGeometry args={[0.14, 24]} />
                  <meshBasicMaterial color={accentColor} toneMapped={false} />
                </mesh>
              </group>
            ) : (
              <PaperDisc
                radius={0.3}
                color="#e3b74e"
                seed={a.seed}
                thickness={0.06}
                border={0.045}
              />
            )}
          </group>
        );
      })}
    </>
  );
};

/* --------------------------------------------------------------- 3D scene */
const Diorama: React.FC<{ readonly accentColor: string }> = ({
  accentColor,
}) => {
  return (
    <>
      <CameraRig />
      <Lighting />
      <Backdrop />
      <Skyline />
      <BarChart accentColor={accentColor} />
      <GrowthArrow accentColor={accentColor} />
      <ForegroundAccents accentColor={accentColor} />
    </>
  );
};

/* ------------------------------------------- Typography pop-up strip (2D) */
const TypographyCard: React.FC<{
  readonly headlineText: string;
  readonly subLabel: string;
  readonly metricValue: string;
  readonly accentColor: string;
}> = ({ headlineText, subLabel, metricValue, accentColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const stepped = Math.floor(frame / 2) * 2;

  // "Slap on" — overshoots then settles.
  const slap = spring({
    frame,
    fps,
    config: { damping: 12, mass: 0.6, stiffness: 140 },
    durationInFrames: 26,
  });

  const scale = interpolate(slap, [0, 1], [1.35, 1]);
  const tilt = interpolate(slap, [0, 1], [-9, -3.2]);
  const settleWobble = slap > 0.95 ? Math.sin(stepped * 0.08) * 0.35 : 0;

  const badge = spring({
    frame: frame - 8,
    fps,
    config: { damping: 13, mass: 0.6 },
    durationInFrames: 24,
  });

  const font =
    "'Archivo Black', 'Helvetica Neue', Helvetica, Arial, sans-serif";

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: 120,
          top: 110,
          opacity: slap,
          transform: `scale(${scale}) rotate(${tilt + settleWobble}deg)`,
          transformOrigin: "left top",
        }}
      >
        {/* Dark ink cardstock banner */}
        <div
          style={{
            display: "inline-block",
            background: "#23262e",
            color: CREAM,
            fontFamily: font,
            fontWeight: 900,
            fontSize: 86,
            letterSpacing: 2,
            padding: "22px 46px",
            border: "7px solid #ffffff",
            boxShadow: "16px 20px 0 rgba(60,45,30,0.28)",
          }}
        >
          {headlineText}
        </div>

        {/* Metric badge */}
        <div
          style={{
            marginTop: 22,
            marginLeft: 18,
            display: "inline-block",
            opacity: badge,
            transform: `translateY(${interpolate(badge, [0, 1], [26, 0])}px) rotate(1.6deg)`,
            background: CREAM,
            border: `7px solid ${accentColor}`,
            boxShadow: "12px 16px 0 rgba(60,45,30,0.22)",
            padding: "16px 34px",
          }}
        >
          <div
            style={{
              fontFamily: font,
              fontWeight: 900,
              fontSize: 60,
              color: accentColor,
              letterSpacing: 1,
              lineHeight: 1,
            }}
          >
            {metricValue}
          </div>
          <div
            style={{
              fontFamily: font,
              fontWeight: 700,
              fontSize: 25,
              color: "#5d6150",
              letterSpacing: 6,
              marginTop: 10,
            }}
          >
            {subLabel}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------- Paper grain / vignette */
const FilmLook: React.FC = () => {
  return (
    <>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 42% 40%, rgba(255,246,228,0.16) 0%, rgba(0,0,0,0) 48%, rgba(52,38,22,0.42) 100%)",
          pointerEvents: "none",
        }}
      />
    </>
  );
};

export const PaperFinanceStory3D: React.FC<PaperFinanceStory3DProps> = ({
  headlineText,
  subLabel,
  metricValue,
  accentColor,
}) => {
  const { width, height } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: CREAM }}>
      <ThreeCanvas
        shadows
        width={width}
        height={height}
        camera={{ fov: 42, position: [-1.4, 0.2, 7.2] }}
        gl={{ antialias: true }}
        style={{ backgroundColor: CREAM }}
      >
        <Diorama accentColor={accentColor} />
      </ThreeCanvas>

      <FilmLook />

      <Sequence from={40}>
        <TypographyCard
          headlineText={headlineText}
          subLabel={subLabel}
          metricValue={metricValue}
          accentColor={accentColor}
        />
      </Sequence>
    </AbsoluteFill>
  );
};
