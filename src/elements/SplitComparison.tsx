import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { clamp, easeInOut, FONT } from "./common";

export type SplitComparisonProps = {
  leftLabel: string;
  rightLabel: string;
  leftColor?: string;
  rightColor?: string;
  leftSrc?: string; // optional images inside public/ (staticFile path)
  rightSrc?: string;
  x?: number; // unused (full-frame element), kept for a uniform element signature
  y?: number;
};

/** Full-frame side-by-side comparison; the divider draws in from the middle outwards. */
export const SplitComparison: React.FC<SplitComparisonProps> = ({ leftLabel, rightLabel, leftColor = "#2a5fc4", rightColor = "#e8792b", leftSrc, rightSrc }) => {
  const f = useCurrentFrame();
  const draw = easeInOut(interpolate(f, [0, 30], [0, 1], clamp));
  const labelIn = interpolate(f, [18, 40], [0, 1], clamp);
  const panel = (side: "l" | "r") => {
    const src = side === "l" ? leftSrc : rightSrc;
    const color = side === "l" ? leftColor : rightColor;
    return (
      <div style={{ position: "absolute", top: 0, bottom: 0, [side === "l" ? "left" : "right"]: 0, width: "50%", overflow: "hidden", background: `${color}22` }}>
        {src ? <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : null}
        <div style={{ position: "absolute", bottom: 70, left: 0, right: 0, textAlign: "center", opacity: labelIn }}>
          <span style={{ background: color, color: "#fff", fontFamily: FONT, fontWeight: 900, fontSize: 52, letterSpacing: 4, padding: "10px 34px", borderRadius: 14, border: "5px solid #141414" }}>
            {side === "l" ? leftLabel : rightLabel}
          </span>
        </div>
      </div>
    );
  };
  return (
    <AbsoluteFill>
      {panel("l")}
      {panel("r")}
      <div style={{ position: "absolute", left: "50%", top: `${50 - 50 * draw}%`, height: `${100 * draw}%`, width: 8, marginLeft: -4, background: "#f4efe3", boxShadow: "0 0 18px rgba(0,0,0,0.5)" }} />
    </AbsoluteFill>
  );
};
