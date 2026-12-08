import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

/**
 * Scene Archetype D — Chapter Break Card.
 *
 * A full-screen matte black card with crisp white marker-style typography
 * that fades smoothly in and out, used between major acts to reset viewer
 * attention. No motion other than a 2% drift and the fade: nothing that
 * can irritate at scale.
 */

export const CHAPTER_CARD_FRAMES = 60;

export const ChapterCard: React.FC<{
  readonly title: string;
  readonly kicker?: string;
  /** Total length of the card; the fade is derived from it. */
  readonly durationInFrames?: number;
  /** Paper-rustle SFX under the card. */
  readonly sfx?: string;
  readonly sfxVolume?: number;
}> = ({
  title,
  kicker,
  durationInFrames = CHAPTER_CARD_FRAMES,
  sfx = "Paper Flip 01.wav",
  sfxVolume = 0.35,
}) => {
  const frame = useCurrentFrame();

  const fadeIn = interpolate(frame, [0, 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.quad),
  });
  const fadeOut = interpolate(
    frame,
    [durationInFrames - 18, durationInFrames],
    [1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.quad),
    },
  );
  const opacity = Math.min(fadeIn, fadeOut);

  // A 2% settle so the type is never dead-still, but never distracting.
  const drift = interpolate(frame, [0, durationInFrames], [10, -10], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const marker =
    "'Caveat', 'Bradley Hand', 'Segoe Script', 'Archivo Black', Helvetica, sans-serif";

  return (
    <AbsoluteFill style={{ backgroundColor: "#080808" }}>
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          opacity,
          transform: `translateX(${drift}px)`,
        }}
      >
        {kicker ? (
          <div
            style={{
              fontFamily: marker,
              fontSize: 36,
              letterSpacing: 10,
              color: "rgba(255,255,255,0.55)",
              marginBottom: 26,
              textTransform: "uppercase",
            }}
          >
            {kicker}
          </div>
        ) : null}
        <div
          style={{
            fontFamily: marker,
            fontSize: 118,
            fontWeight: 700,
            color: "#ffffff",
            letterSpacing: 2,
            textAlign: "center",
            textShadow: "0 2px 0 rgba(255,255,255,0.18)",
          }}
        >
          {title}
        </div>
        {/* hand-drawn underline */}
        <div
          style={{
            marginTop: 26,
            width: interpolate(frame, [6, 34], [0, 380], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.inOut(Easing.quad),
            }),
            height: 5,
            borderRadius: 4,
            background: "#ffffff",
            opacity: 0.8,
          }}
        />
      </AbsoluteFill>

      <Sequence from={0} durationInFrames={durationInFrames} layout="none">
        <Audio src={staticFile(`sfx/${sfx}`)} volume={sfxVolume} />
      </Sequence>
    </AbsoluteFill>
  );
};

/**
 * A chapter card that overlays the scene beneath it, fading the black matte
 * on and off so an act can transition without a hard cut.
 */
export const ChapterOverlay: React.FC<{
  readonly title: string;
  readonly kicker?: string;
  readonly durationInFrames?: number;
}> = ({ title, kicker, durationInFrames = CHAPTER_CARD_FRAMES }) => {
  const { durationInFrames: total } = useVideoConfig();
  return (
    <Sequence
      from={0}
      durationInFrames={Math.min(durationInFrames, total)}
      layout="none"
    >
      <ChapterCard
        title={title}
        kicker={kicker}
        durationInFrames={durationInFrames}
      />
    </Sequence>
  );
};
