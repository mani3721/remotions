import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { TemplateProps } from "../types";
import { FONT, GOLD, norm } from "../util";
import { Stage } from "./Stage";

/** Huge headline popping in word by word; emphasis words turn gold. */
export const BigText: React.FC<TemplateProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = (scene.props?.headline ?? scene.text).split(" ");
  const emph = new Set(scene.emphasisWords.map(norm));
  return (
    <Stage background={scene.background} mood={scene.mood} pose={scene.pose} spot="right" scale={0.95}>
      <div
        style={{
          position: "absolute",
          left: 120,
          top: 170,
          width: 1150,
          display: "flex",
          flexWrap: "wrap",
          gap: "0 30px",
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: 150,
          lineHeight: 1.05,
          textTransform: "uppercase",
        }}
      >
        {words.map((w, i) => {
          const s = spring({ frame: frame - i * 4, fps, config: { damping: 11, stiffness: 160 } });
          const hot = emph.has(norm(w));
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                transform: `translateY(${(1 - s) * 60}px) scale(${0.6 + s * 0.4})`,
                opacity: Math.min(1, s * 1.5),
                color: hot ? GOLD : "#fff",
                textShadow: hot ? "0 0 30px rgba(255,180,80,0.7)" : "0 6px 24px rgba(40,10,40,0.6)",
              }}
            >
              {w}
            </span>
          );
        })}
      </div>
    </Stage>
  );
};
