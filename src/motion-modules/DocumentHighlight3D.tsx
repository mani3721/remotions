import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { BASE, hexA, ModuleBaseProps, prog, SANS, SERIF, useLayout } from "./shared";

export type DocumentHighlight3DProps = ModuleBaseProps & {
  headline: string;
  highlight: string;
};

const BODY_1 =
  "Filings reviewed by analysts show a pattern that repeats across every quarter, with transfers routed through a chain of shell entities before reaching their final account.";
const KEY_1 = "Transfers were routed through nine shell entities.";
const BODY_2 =
  "Internal memos, obtained under disclosure rules, describe the arrangement as routine. Auditors, however, flagged the same ledger entries twice and received no response.";
const KEY_2 = "Auditors flagged the same entries twice.";
const BODY_3 =
  "By the time the final statement was published, the totals no longer matched the underlying records, a gap that grew larger with each reporting period.";
const KEY_3 = "The totals no longer matched the records.";

const Hl: React.FC<{ text: string; color: string; p: number; size: number }> = ({ text, color, p, size }) => (
  <div
    style={{
      display: "inline-block",
      fontWeight: 800,
      fontSize: size,
      lineHeight: 1.45,
      padding: "0 6px",
      margin: "6px 0",
      backgroundImage: `linear-gradient(${color}, ${color})`,
      backgroundRepeat: "no-repeat",
      backgroundSize: `${p * 100}% 100%`,
      color: "#111",
    }}
  >
    {text}
  </div>
);

export const DocumentHighlight3D: React.FC<DocumentHighlight3DProps> = ({ accent, headline, highlight }) => {
  const frame = useCurrentFrame();
  const { w, h, vertical, dur } = useLayout();

  const drift = prog(frame, 0, dur);
  const camY = interpolate(drift, [0, 1], [vertical ? 520 : 260, vertical ? -240 : -330]);
  const camScale = interpolate(drift, [0, 1], [1.0, 1.08]);

  const pw = vertical ? 940 : 920;
  const ph = 1800;
  const body = vertical ? 28 : 28;

  const h1 = prog(frame, 38, 62);
  const h2 = prog(frame, 74, 98);
  const h3 = prog(frame, 108, 132);

  return (
    <AbsoluteFill style={{ background: BASE, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at 50% 40%, ${hexA(accent, 0.2)} 0%, rgba(7,9,14,0) 60%), linear-gradient(180deg,#0b0f18,#07090e)`,
        }}
      />
      <AbsoluteFill style={{ perspective: 1800, perspectiveOrigin: "50% 50%" }}>
        {/* distant blurred page for depth */}
        <div
          style={{
            position: "absolute",
            left: w * (vertical ? 0.62 : 0.74),
            top: h * 0.1 + camY * 0.5,
            width: pw * 0.8,
            height: ph,
            background: "#cfcabd",
            opacity: 0.25,
            filter: "blur(14px)",
            transform: "translateZ(-420px) rotateX(18deg) rotateY(-12deg) rotateZ(-3deg)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: (w - pw) / 2,
            top: (h - 1000) / 2 - 80,
            width: pw,
            height: ph,
            transformStyle: "preserve-3d",
            transform: `translateY(${camY}px) scale(${camScale}) rotateX(18deg) rotateY(-12deg) rotateZ(-3deg)`,
          }}
        >
          {/* page */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "linear-gradient(160deg,#f7f4ec 0%,#ece7da 100%)",
              boxShadow: "0 60px 140px rgba(0,0,0,0.75), 0 0 0 1px rgba(0,0,0,0.2)",
              padding: "56px 64px",
              boxSizing: "border-box",
              fontFamily: SERIF,
              color: "#1c1b18",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", borderBottom: "4px double #1c1b18", paddingBottom: 14, fontFamily: SANS, letterSpacing: 4, fontSize: 18, fontWeight: 800 }}>
              <span>THE CAPITAL REPORT</span>
              <span style={{ fontWeight: 500, letterSpacing: 2 }}>SPECIAL INVESTIGATION</span>
            </div>
            <div style={{ fontSize: 66, lineHeight: 1.08, fontWeight: 900, margin: "34px 0 16px", letterSpacing: -1 }}>{headline}</div>
            <div style={{ fontFamily: SANS, fontSize: 22, color: "#6b6558", marginBottom: 30, borderBottom: "1px solid #bdb6a4", paddingBottom: 16 }}>
              By Staff Reporters · Filed 06:42 GMT · 14 min read
            </div>
            <p style={{ fontSize: body, lineHeight: 1.55, margin: "0 0 14px" }}>{BODY_1}</p>
            <Hl text={KEY_1} color={highlight} p={h1} size={body - 2} />
            <p style={{ fontSize: body, lineHeight: 1.55, margin: "18px 0 14px" }}>{BODY_2}</p>
            <Hl text={KEY_2} color={accent} p={h2} size={body - 2} />
            <p style={{ fontSize: body, lineHeight: 1.55, margin: "18px 0 14px" }}>{BODY_3}</p>
            <Hl text={KEY_3} color={highlight} p={h3} size={body - 2} />
            <p style={{ fontSize: body, lineHeight: 1.55, margin: "18px 0 0", color: "#4a463d" }}>
              Regulators have since opened a formal inquiry, and several of the named entities have been dissolved. Lawyers for the parties declined to comment on the record, citing the ongoing review of all related documents.
            </p>
            <div style={{ marginTop: 34, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 30 }}>
              {[0, 1].map((c) => (
                <div key={c}>
                  {Array.from({ length: 9 }).map((_, i) => (
                    <div key={i} style={{ height: 12, background: "#cfc8b6", marginBottom: 14, width: `${88 - ((i * 13 + c * 7) % 28)}%`, borderRadius: 2 }} />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </AbsoluteFill>
      {/* shallow depth-of-field: screen-space blur masked to the edges */}
      <AbsoluteFill
        style={{
          backdropFilter: "blur(7px)",
          WebkitBackdropFilter: "blur(7px)",
          WebkitMaskImage: "radial-gradient(ellipse at 50% 50%, transparent 40%, black 85%)",
          maskImage: "radial-gradient(ellipse at 50% 50%, transparent 40%, black 85%)",
        }}
      />
      {/* top & bottom fall-off */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(7,9,14,0.7) 0%, rgba(7,9,14,0) 22%, rgba(7,9,14,0) 78%, rgba(7,9,14,0.7) 100%)" }} />
    </AbsoluteFill>
  );
};
