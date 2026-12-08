import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { TemplateProps } from "../types";
import { clamp, FONT, Svg } from "../util";
import { Stage } from "./Stage";

const SoundWave: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const amp = spring({ frame, fps, config: { damping: 14 } }) * 18;
  const pts = Array.from({ length: 41 }, (_, i) => {
    const env = Math.sin((i / 40) * Math.PI);
    const dy = Math.sin(i * 0.6 - frame * 0.35) * amp * env * (0.6 + 0.4 * Math.sin(frame / 7));
    return `${-110 + i * 5.5},${dy}`;
  });
  return (
    <Svg>
      <polyline
        transform={`translate(${x} ${y + Math.sin(frame / 15) * 6})`}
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

/** Character talking in a location, with a sound wave and an optional kicker line. */
export const TalkScene: React.FC<TemplateProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = scene.props ?? {};
  const atDesk = scene.background === "Office" && scene.pose === "sit";
  const waveX = atDesk ? 345 : 1420;
  const waveY = atDesk ? 540 : 520;
  const s = spring({ frame: frame - 6, fps, config: { damping: 15 } });
  return (
    <Stage background={scene.background} mood={scene.mood} pose={scene.pose} spot="right" foreground>
      {scene.pose === "talk" || atDesk ? <SoundWave x={waveX} y={waveY} /> : null}
      {p.headline ? (
        <div
          style={{
            position: "absolute",
            left: atDesk ? 860 : 220,
            top: 230,
            width: 900,
            opacity: interpolate(frame, [4, 14], [0, 1], clamp),
            transform: `translateY(${(1 - s) * 30}px) rotate(-2deg)`,
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 110,
            lineHeight: 1,
            color: "#fff",
            letterSpacing: 2,
            textShadow: "0 6px 24px rgba(60,20,50,0.6)",
          }}
        >
          {p.headline}
        </div>
      ) : null}
    </Stage>
  );
};
