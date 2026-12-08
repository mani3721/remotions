import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { PaperCharacter } from "../components/PaperCharacter";
import {
  PALETTE,
  PaperSceneBase,
  useSteppedFrame,
} from "../components/PaperSceneBase";
import { PaperCard } from "../components/PaperSceneBase";
import { PaperSkyline } from "../components/PaperProps";

/**
 * Scene 12 (55-60s) — Outro.
 * A clean summary card with the three takeaways and a call to action.
 * Camera settles gently back to a centred wide.
 */

const TAKEAWAYS = [
  "START BEFORE YOU'RE READY",
  "SURVIVE THE DIP",
  "COMPOUND RELENTLESSLY",
];

export const Scene12Outro: React.FC<{
  readonly headlineText: string;
  readonly callToAction: string;
  readonly accentColor: string;
}> = ({ headlineText, callToAction, accentColor }) => {
  const frame = useCurrentFrame();
  const stepped = useSteppedFrame();
  const { fps } = useVideoConfig();

  const card = spring({
    frame: frame - 6,
    fps,
    config: { damping: 24, stiffness: 120, mass: 1 },
    durationInFrames: 26,
  });

  const cta = spring({
    frame: frame - 92,
    fps,
    config: { damping: 24, stiffness: 120, mass: 1 },
    durationInFrames: 22,
  });

  const font =
    "'Archivo Black', 'Helvetica Neue', Helvetica, Arial, sans-serif";
  const wobble = Math.sin(stepped * 0.06) * 0.35;

  return (
    <PaperSceneBase
      mood="warm"
      backdropColor="#f3ead6"
      camera={{
        from: [0.8, 0.2, 7.8],
        to: [-0.2, 0.1, 7.0],
        lookFrom: [0.3, 0, 0],
        lookTo: [0, 0, 0],
      }}
      overlay={
        <AbsoluteFill style={{ pointerEvents: "none" }}>
          <div
            style={{
              position: "absolute",
              left: 150,
              top: 190,
              opacity: card,
              transform: `translateY(${interpolate(card, [0, 1], [50, 0])}px) rotate(${-2 + wobble}deg)`,
            }}
          >
            <div
              style={{
                display: "inline-block",
                background: PALETTE.ink,
                color: PALETTE.cream,
                fontFamily: font,
                fontWeight: 900,
                fontSize: 78,
                letterSpacing: 2,
                padding: "20px 44px",
                border: "7px solid #ffffff",
                boxShadow: "16px 20px 0 rgba(60,45,30,0.26)",
              }}
            >
              {headlineText}
            </div>

            {TAKEAWAYS.map((t, i) => {
              const row = spring({
                frame: frame - 28 - i * 14,
                fps,
                config: { damping: 24, stiffness: 120, mass: 1 },
                durationInFrames: 20,
              });
              return (
                <div
                  key={t}
                  style={{
                    marginTop: 20,
                    marginLeft: 14,
                    opacity: row,
                    transform: `translateX(${interpolate(row, [0, 1], [-60, 0])}px)`,
                    display: "flex",
                    alignItems: "center",
                    gap: 18,
                  }}
                >
                  <div
                    style={{
                      width: 26,
                      height: 26,
                      background: accentColor,
                      border: "4px solid #ffffff",
                      boxShadow: "5px 6px 0 rgba(60,45,30,0.22)",
                    }}
                  />
                  <div
                    style={{
                      fontFamily: font,
                      fontWeight: 700,
                      fontSize: 40,
                      letterSpacing: 2,
                      color: "#3c4038",
                    }}
                  >
                    {t}
                  </div>
                </div>
              );
            })}
          </div>

          {/* call to action */}
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 110,
              textAlign: "center",
              opacity: cta,
              transform: `scale(${interpolate(cta, [0, 1], [1.25, 1])})`,
            }}
          >
            <div
              style={{
                display: "inline-block",
                background: accentColor,
                color: "#ffffff",
                fontFamily: font,
                fontWeight: 900,
                fontSize: 46,
                letterSpacing: 5,
                padding: "16px 48px",
                border: "6px solid #ffffff",
                boxShadow: "12px 14px 0 rgba(60,45,30,0.24)",
              }}
            >
              {callToAction}
            </div>
          </div>
        </AbsoluteFill>
      }
    >
      <PaperSkyline
        from={0}
        position={[1.4, -1.5, -2.6]}
        scale={0.6}
        seed="s12"
        count={9}
      />

      {/* Small signage card, kept clear of the character's head. */}
      <PaperCard
        width={1.7}
        height={1.1}
        color="#e6ddc6"
        seed="outro-card"
        position={[2.3, 1.15, -0.5]}
        rotation={0.06}
      />

      <PaperCharacter
        seed="founder-s12"
        role="founder"
        expression="neutral"
        position={[2.7, -1.7, 0.7]}
        scale={0.9}
        facing={-1}
        talking
        gesture={0.3}
      />
    </PaperSceneBase>
  );
};
