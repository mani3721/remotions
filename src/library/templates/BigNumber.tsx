import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { TemplateProps } from "../types";
import { clamp, FONT, GOLD } from "../util";
import { Stage } from "./Stage";

/** Counter that rolls up to `value` and lands on the `at` word timestamp. */
export const BigNumber: React.FC<TemplateProps> = ({ scene, toLocal }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = scene.props ?? {};
  const land = p.at !== undefined ? toLocal(p.at) : 15;
  const n = interpolate(frame, [0, land], [0, p.value ?? 0], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const pop = spring({ frame: frame - land, fps, config: { damping: 8, stiffness: 200 } });
  const sub = spring({ frame: frame - (p.subAt !== undefined ? toLocal(p.subAt) : land + 10), fps, config: { damping: 14 } });
  return (
    <Stage background={scene.background} mood={scene.mood} pose={scene.pose} spot="right" scale={1}>
      <div
        style={{
          position: "absolute",
          left: 80,
          top: 120,
          width: 1200,
          textAlign: "center",
          fontFamily: FONT,
          color: "#fff",
        }}
      >
        <div
          style={{
            fontSize: 380,
            fontWeight: 900,
            lineHeight: 1,
            color: GOLD,
            transform: `scale(${1 + pop * 0.12 - Math.max(0, pop - 1) * 0.12})`,
            textShadow: `0 0 ${30 + pop * 40}px rgba(255,180,80,0.75)`,
          }}
        >
          {Math.round(n)}
        </div>
        {p.label ? <div style={{ fontSize: 90, fontWeight: 900, letterSpacing: 6 }}>{p.label}</div> : null}
        {p.sub ? (
          <div
            style={{
              fontSize: 60,
              fontWeight: 700,
              marginTop: 24,
              opacity: interpolate(sub, [0, 1], [0, 0.9]),
              transform: `translateY(${(1 - sub) * 30}px)`,
            }}
          >
            {p.sub}
          </div>
        ) : null}
      </div>
    </Stage>
  );
};
