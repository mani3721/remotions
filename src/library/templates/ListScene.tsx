import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { TemplateProps } from "../types";
import { FONT, GOLD } from "../util";
import { Stage } from "./Stage";

/** Numbered checklist; each item pops in on its word timestamp. */
export const ListScene: React.FC<TemplateProps> = ({ scene, toLocal }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = scene.props ?? {};
  const items = p.items ?? [];
  return (
    <Stage background={scene.background} mood={scene.mood} pose={scene.pose} spot="right">
      <div
        style={{
          position: "absolute",
          left: 140,
          top: 150,
          width: 1000,
          padding: "40px 56px",
          borderRadius: 32,
          background: "rgba(25,15,35,0.7)",
          fontFamily: FONT,
          color: "#fff",
        }}
      >
        {p.title ? (
          <div style={{ fontSize: 56, fontWeight: 900, color: GOLD, marginBottom: 20, letterSpacing: 3 }}>
            {p.title}
          </div>
        ) : null}
        {items.map((it, i) => {
          const s = spring({ frame: frame - toLocal(it.at), fps, config: { damping: 12 } });
          return (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 28,
                margin: "18px 0",
                fontSize: 64,
                fontWeight: 800,
                opacity: Math.min(1, s * 1.5),
                transform: `translateX(${(1 - s) * -80}px)`,
              }}
            >
              <div
                style={{
                  width: 76,
                  height: 76,
                  borderRadius: 38,
                  background: GOLD,
                  color: "#2b2233",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 44,
                  transform: `scale(${s})`,
                }}
              >
                {i + 1}
              </div>
              {it.text}
            </div>
          );
        })}
      </div>
    </Stage>
  );
};
