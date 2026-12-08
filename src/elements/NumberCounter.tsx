import React from "react";
import { ElementBase, FONT, useProgress } from "./common";

export type NumberCounterProps = ElementBase & {
  prefix?: string;
  from?: number;
  to: number;
  suffix?: string;
  label?: string;
  color?: string;
  fontSize?: number;
  countFrames?: number;
};

const decimalsOf = (n: number) => (String(n).split(".")[1] ?? "").length;

/** Smooth animated numeric counter, e.g. prefix "$", from 0, to 93.9, suffix "B". */
export const NumberCounter: React.FC<NumberCounterProps> = ({ prefix = "", from = 0, to, suffix = "", label, color = "#2a5fc4", fontSize = 110, x = 960, y = 540, countFrames = 45 }) => {
  const p = useProgress(countFrames);
  const dec = Math.max(decimalsOf(to), decimalsOf(from));
  const v = (from + (to - from) * p).toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec });
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%, -50%)", textAlign: "center", fontFamily: FONT }}>
      <div
        style={{
          background: "#fffaf0", border: "5px solid #141414", borderRadius: 22, padding: "10px 36px",
          fontSize, fontWeight: 900, color, letterSpacing: 2, fontVariantNumeric: "tabular-nums", boxShadow: "0 10px 24px rgba(0,0,0,0.28)",
        }}
      >
        {prefix}{v}{suffix}
      </div>
      {label ? <div style={{ marginTop: 10, fontSize: 32, fontWeight: 700, color: "#f4efe3", letterSpacing: 3, textShadow: "0 2px 6px rgba(0,0,0,0.6)" }}>{label}</div> : null}
    </div>
  );
};
