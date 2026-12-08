import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ElementBase, FONT } from "./common";

export type StampBadgeProps = ElementBase & {
  text: string;
  accentColor?: string;
  rotate?: number;
  fontSize?: number;
};

/** Hand-inked, slightly tilted paper badge with a heavily damped (no-bounce) entrance. */
export const StampBadge: React.FC<StampBadgeProps> = ({ text, accentColor = "#c7362b", rotate = -6, fontSize = 56, x = 960, y = 540 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 26, stiffness: 120 } });
  const scale = 0.7 + 0.3 * s;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) rotate(${rotate}deg) scale(${scale})`, opacity: s, fontFamily: FONT }}>
      <div
        style={{
          padding: "12px 34px", background: "#fffaf0", color: accentColor, border: `7px double ${accentColor}`, borderRadius: 12,
          fontSize, fontWeight: 900, letterSpacing: 6, textTransform: "uppercase", boxShadow: "0 8px 20px rgba(0,0,0,0.3)", whiteSpace: "nowrap",
        }}
      >
        {text}
      </div>
    </div>
  );
};
