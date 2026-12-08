import React from "react";
import { AbsoluteFill, interpolate, random, Sequence, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import timeline from "./data/pureMotionDemo.json";
import {
  DataGridReveal,
  DocumentHighlight3D,
  KineticImpactCard,
  RetroCRTOutro,
  TerminalScreenPush,
  VectorDossierCallout,
} from "./motion-modules";
import { BASE, hexA, SANS, SceneDurationContext, useLayout } from "./motion-modules/shared";

const hex = z.string().regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, "Use a hex colour like #22d3ee");

export const pureMotionDocSchema = z.object({
  accentColor: hex,
  highlightColor: hex,
  terminalTitle: z.string(),
  subject: z.string(),
  status: z.string(),
  date: z.string(),
  articleHeadline: z.string(),
  metric: z.string(),
  metricLabel: z.string(),
  kineticText: z.string(),
  outroText: z.string(),
  showCaptions: z.boolean(),
});

export type PureMotionDocProps = z.infer<typeof pureMotionDocSchema>;

export const defaultPureMotionDocProps: PureMotionDocProps = {
  accentColor: "#22d3ee",
  highlightColor: "#facc15",
  showCaptions: true,
  ...timeline.texts,
};

export const PURE_MOTION_FRAMES = timeline.meta.durationInFrames;
export const PURE_MOTION_FPS = timeline.meta.fps;
const FADE = timeline.meta.crossfadeFrames;

/* ---------- atmosphere ---------- */

const GRAIN_SVG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='256' height='256'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' seed='7' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.9 0'/></filter><rect width='256' height='256' filter='url(#n)'/></svg>`,
  );

const Atmosphere: React.FC<{ accent: string }> = ({ accent }) => {
  const frame = useCurrentFrame();
  // deterministic grain jitter, ~12 changes per second
  const step = Math.floor(frame / 2.5);
  const gx = Math.floor(random(`gx${step}`) * 256);
  const gy = Math.floor(random(`gy${step}`) * 256);
  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 50 }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 28%, ${hexA(accent, 0.1)} 0%, rgba(255,255,255,0.04) 28%, rgba(0,0,0,0) 62%)`, mixBlendMode: "screen" }} />
      <AbsoluteFill style={{ backgroundImage: `url("${GRAIN_SVG}")`, backgroundSize: "256px 256px", backgroundPosition: `${gx}px ${gy}px`, opacity: 0.07, mixBlendMode: "overlay" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.72) 100%)" }} />
    </AbsoluteFill>
  );
};

/* ---------- captions ---------- */

type Cap = { word: string; start: number; end: number; scene: number };
const CAPTIONS = timeline.captions as Cap[];
const GROUP = 4;

const Captions: React.FC<{ accent: string }> = ({ accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { vertical, h } = useLayout();

  let activeIdx = -1;
  for (let i = 0; i < CAPTIONS.length; i++) if (CAPTIONS[i].start <= frame) activeIdx = i;
  if (activeIdx < 0) return null;
  const active = CAPTIONS[activeIdx];
  if (frame > active.end + 10) return null;

  // chunk within the active word's scene
  const sceneWords = CAPTIONS.map((c, i) => ({ c, i })).filter((x) => x.c.scene === active.scene);
  const local = sceneWords.findIndex((x) => x.i === activeIdx);
  const g0 = Math.floor(local / GROUP) * GROUP;
  const group = sceneWords.slice(g0, g0 + GROUP);
  const fadeIn = interpolate(frame, [group[0].c.start, group[0].c.start + 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ zIndex: 60, justifyContent: "flex-end", alignItems: "center", paddingBottom: vertical ? h * 0.12 : 70, pointerEvents: "none" }}>
      <div style={{ display: "flex", gap: vertical ? 18 : 22, flexWrap: "wrap", justifyContent: "center", maxWidth: "90%", opacity: fadeIn, fontFamily: SANS }}>
        {group.map(({ c, i }) => {
          const spoken = i <= activeIdx;
          const isActive = i === activeIdx;
          const s = isActive ? spring({ frame: frame - c.start, fps, config: { damping: 26, stiffness: 120 } }) : 1;
          return (
            <span
              key={i}
              style={{
                fontSize: vertical ? 78 : 66,
                fontWeight: 900,
                textTransform: "uppercase",
                letterSpacing: -1,
                color: isActive ? accent : "#fff",
                opacity: spoken ? 1 : 0.28,
                transform: `scale(${isActive ? 0.9 + 0.1 * s : 1})`,
                textShadow: "0 4px 24px rgba(0,0,0,0.95), 0 0 3px rgba(0,0,0,0.9)",
              }}
            >
              {c.word}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- scene shell: fades in over the previous one ---------- */

const SceneShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, FADE], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};

export const PureMotionDoc: React.FC<PureMotionDocProps> = (p) => {
  const render = (module: string): React.ReactNode => {
    switch (module) {
      case "TerminalScreenPush":
        return <TerminalScreenPush accent={p.accentColor} title={p.terminalTitle} />;
      case "VectorDossierCallout":
        return <VectorDossierCallout accent={p.accentColor} subject={p.subject} status={p.status} date={p.date} />;
      case "DocumentHighlight3D":
        return <DocumentHighlight3D accent="#ef4444" highlight={p.highlightColor} headline={p.articleHeadline} />;
      case "DataGridReveal":
        return <DataGridReveal accent={p.accentColor} metric={p.metric} metricLabel={p.metricLabel} />;
      case "KineticImpactCard":
        return <KineticImpactCard accent={p.accentColor} text={p.kineticText} />;
      case "RetroCRTOutro":
        return <RetroCRTOutro accent={p.accentColor} text={p.outroText} />;
      default:
        return null;
    }
  };

  return (
    <AbsoluteFill style={{ background: BASE }}>
      {timeline.scenes.map((s, i) => (
        <Sequence key={s.id} from={s.start} durationInFrames={s.duration} style={{ zIndex: i }}>
          <SceneDurationContext.Provider value={s.duration}>
            <SceneShell>{render(s.module)}</SceneShell>
          </SceneDurationContext.Provider>
        </Sequence>
      ))}
      <Atmosphere accent={p.accentColor} />
      {p.showCaptions && <Captions accent={p.accentColor} />}
    </AbsoluteFill>
  );
};
