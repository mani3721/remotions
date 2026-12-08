import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { PaperRect } from "../PaperCutoutMesh";
import { PaperCharacter } from "../components/PaperCharacter";
import {
  PALETTE,
  PaperConfetti,
  PaperSceneBase,
  useSteppedFrame,
} from "../components/PaperSceneBase";
import { CoinStack, PaperSkyline } from "../components/PaperProps";

/**
 * Scene 11 (50-55s) — The $1B Milestone.
 * A massive cardstock monument rises behind the hero character while
 * confetti falls. Camera cranes up the face of the monument.
 */

/** Stacked plinth blocks that rise in sequence to form the monument. */
const Monument: React.FC = () => {
  const frame = useCurrentFrame();
  const stepped = useSteppedFrame();
  const { fps } = useVideoConfig();

  const blocks = [
    { w: 5.4, h: 0.5, y: -1.9, delay: 4, color: "#6b7a6a" },
    { w: 4.7, h: 0.45, y: -1.4, delay: 12, color: "#7d8c7b" },
    { w: 4.1, h: 2.6, y: 0.2, delay: 20, color: PALETTE.cream },
  ];

  return (
    <group position={[0, 0, -0.3]}>
      {blocks.map((b, i) => {
        const rise = spring({
          frame: frame - b.delay,
          fps,
          config: { damping: 24, stiffness: 120, mass: 1 },
          durationInFrames: 30,
        });

        if (rise <= 0.001) {
          return null;
        }

        const y = interpolate(rise, [0, 1], [b.y - 4.5, b.y]);
        const settle = rise > 0.95 ? Math.sin(stepped * 0.06 + i) * 0.004 : 0;

        return (
          <group key={i} position={[0, y, -i * 0.05]} rotation={[0, 0, settle]}>
            <PaperRect
              width={b.w}
              height={b.h}
              color={b.color}
              seed={`mon-${i}`}
              thickness={0.16}
              border={0.07}
              radius={0.03}
            />
          </group>
        );
      })}
    </group>
  );
};

export const Scene11Milestone: React.FC<{
  readonly metricValue: string;
  readonly subLabel: string;
  readonly accentColor: string;
}> = ({ metricValue, subLabel, accentColor }) => {
  const frame = useCurrentFrame();
  const stepped = useSteppedFrame();
  const { fps } = useVideoConfig();

  const reveal = spring({
    frame: frame - 34,
    fps,
    config: { damping: 24, stiffness: 120, mass: 1 },
    durationInFrames: 26,
  });

  const wobble = reveal > 0.95 ? Math.sin(stepped * 0.07) * 0.4 : 0;

  return (
    <PaperSceneBase
      mood="warm"
      backdropColor="#f4e8cd"
      floorY={-2.6}
      camera={{
        from: [0.0, -1.2, 6.0],
        to: [0.0, 0.9, 8.4],
        lookFrom: [0, -1.4, 0],
        lookTo: [0, 0.3, 0],
      }}
      overlay={
        <AbsoluteFill style={{ pointerEvents: "none" }}>
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 140,
              textAlign: "center",
              opacity: reveal,
              transform: `scale(${interpolate(reveal, [0, 1], [1.3, 1])}) rotate(${wobble}deg)`,
            }}
          >
            <div
              style={{
                display: "inline-block",
                fontFamily:
                  "'Archivo Black', 'Helvetica Neue', Helvetica, Arial, sans-serif",
                fontWeight: 900,
                fontSize: 104,
                letterSpacing: 1,
                color: accentColor,
                lineHeight: 1,
                textShadow: "10px 12px 0 rgba(60,45,30,0.22)",
              }}
            >
              {metricValue}
            </div>
            <div
              style={{
                marginTop: 18,
                fontFamily:
                  "'Archivo Black', 'Helvetica Neue', Helvetica, Arial, sans-serif",
                fontWeight: 700,
                fontSize: 34,
                letterSpacing: 10,
                color: "#4f5447",
              }}
            >
              {subLabel}
            </div>
          </div>
        </AbsoluteFill>
      }
    >
      <PaperSkyline
        from={0}
        position={[0, -1.3, -2.6]}
        scale={0.66}
        seed="s11"
        count={13}
      />
      <Monument />
      {/* Pushed back off the foreground plane so they don't balloon at
          the frame edges as the camera cranes up. */}
      <CoinStack position={[-3.2, -2.2, 0.2]} count={6} from={24} seed="s11-coins" />
      <CoinStack position={[3.2, -2.2, 0.2]} count={5} from={30} seed="s11-coins2" />

      <PaperCharacter
        seed="founder-s11"
        role="founder"
        expression="celebrating"
        position={[0, -2.35, 1.4]}
        scale={0.78}
        gesture={0.4}
      />

      <PaperConfetti from={32} count={26} seed="s11-confetti" />
    </PaperSceneBase>
  );
};
