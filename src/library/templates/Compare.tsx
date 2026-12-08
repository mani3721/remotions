import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { CompareSide, TemplateProps } from "../types";
import { FONT, GOLD } from "../util";
import { Stage } from "./Stage";

const Card: React.FC<{ side: CompareSide; x: number; accent: string; delay: number }> = ({
  side,
  x,
  accent,
  delay,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - delay, fps, config: { damping: 13 } });
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: 200,
        width: 560,
        height: 380,
        borderRadius: 32,
        background: "rgba(25,15,35,0.72)",
        border: `5px solid ${accent}`,
        boxShadow: `0 0 40px ${accent}55`,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        transform: `translateY(${(1 - s) * 80}px) scale(${0.8 + 0.2 * s})`,
        opacity: Math.min(1, s * 1.4),
        fontFamily: FONT,
        color: "#fff",
        textAlign: "center",
      }}
    >
      <div style={{ fontSize: 96, fontWeight: 900, color: accent, lineHeight: 1 }}>{side.title}</div>
      {side.subtitle ? (
        <div style={{ fontSize: 46, fontWeight: 700, marginTop: 18, opacity: 0.9 }}>{side.subtitle}</div>
      ) : null}
    </div>
  );
};

/** Two cards side by side ("X vs Y"), hero standing between them. */
export const Compare: React.FC<TemplateProps> = ({ scene, toLocal }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = scene.props ?? {};
  const left = p.left ?? { title: "A" };
  const right = p.right ?? { title: "B" };
  const vs = spring({ frame: frame - 10, fps, config: { damping: 9 } });
  return (
    <Stage background={scene.background} mood={scene.mood} pose={scene.pose} spot="center" facing={1} scale={1}>
      <Card side={left} x={150} accent="#ff7a8a" delay={left.at !== undefined ? toLocal(left.at) : 0} />
      <Card side={right} x={1210} accent={GOLD} delay={right.at !== undefined ? toLocal(right.at) : 8} />
      <div
        style={{
          position: "absolute",
          left: 960 - 80,
          top: 300,
          width: 160,
          textAlign: "center",
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: 110,
          color: "#fff",
          transform: `scale(${vs})`,
          textShadow: "0 6px 24px rgba(40,10,40,0.7)",
        }}
      >
        VS
      </div>
    </Stage>
  );
};
