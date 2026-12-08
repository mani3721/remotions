import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  Series,
  staticFile,
  useVideoConfig,
} from "remotion";
import { z } from "zod";
import clipsJson from "./clips.json";
import { CameraShotProvider, cameraShotSchema } from "./components/CameraRig";
import { ChapterOverlay } from "./components/environments/ChapterCard";
import { Scene01Hook } from "./scenes/Scene01Hook";
import { Scene02Problem } from "./scenes/Scene02Problem";
import { Scene03Idea } from "./scenes/Scene03Idea";
import { Scene04Building } from "./scenes/Scene04Building";
import { Scene05Traction } from "./scenes/Scene05Traction";
import { Scene06Pitch } from "./scenes/Scene06Pitch";
import { Scene07Deal } from "./scenes/Scene07Deal";
import { Scene08Scale } from "./scenes/Scene08Scale";
import { Scene09Crash } from "./scenes/Scene09Crash";
import { Scene10Pivot } from "./scenes/Scene10Pivot";
import { Scene11Milestone } from "./scenes/Scene11Milestone";
import { Scene12Outro } from "./scenes/Scene12Outro";

/**
 * "Paper Billion" — a 60 second (1800 frame) layered paper-cutout finance
 * documentary, stitched from twelve 150-frame scenes with <Series>.
 *
 * Every scene is deterministic: all motion comes from useCurrentFrame,
 * interpolate and spring, and all randomness from Remotion's seeded
 * random(). Nothing uses useFrame, requestAnimationFrame or Math.random.
 */

export const SCENE_FRAMES = 150;
export const SCENE_COUNT = 12;
export const TOTAL_FRAMES = SCENE_FRAMES * SCENE_COUNT;

/* ------------------------------------------------------------- schema */
/** One entry per clip; `id` is just a label. See components/CameraRig.tsx. */
export const clipSchema = cameraShotSchema.extend({ id: z.string() });
export type Clip = z.infer<typeof clipSchema>;

/** Validated at load so a typo in clips.json fails loudly. */
export const defaultClips: Clip[] = z.array(clipSchema).parse(clipsJson);

export const financePaperStorySchema = z.object({
  headlineText: z.string(),
  subLabel: z.string(),
  metricValue: z.string(),
  callToAction: z.string(),
  accentColor: z.string(),
  musicVolume: z.number().min(0).max(1),
  sfxVolume: z.number().min(0).max(1),
  /** Camera shot per clip, by index. Missing clips auto-alternate presets. */
  clips: z.array(clipSchema),
});

export type FinancePaperStoryProps = z.infer<typeof financePaperStorySchema>;

export const defaultFinancePaperStoryProps: FinancePaperStoryProps = {
  headlineText: "THE $1B LEAP",
  subLabel: "VALUATION GROWTH",
  metricValue: "$1,000,000,000",
  callToAction: "FOLLOW FOR PART 2",
  accentColor: "#16a34a",
  musicVolume: 0.12,
  sfxVolume: 0.45,
  clips: defaultClips,
};

/* ----------------------------------------------------------------- sfx */
/**
 * Every cue points at a file that already exists in public/sfx/.
 * `at` is an absolute frame in the 1800-frame timeline.
 */
type Cue = { readonly at: number; readonly file: string; readonly gain: number };

const S = (scene: number, offset: number) => (scene - 1) * SCENE_FRAMES + offset;

const SFX_CUES: readonly Cue[] = [
  // 1 — hook: the ledger lands, a clock ticks under the stress
  { at: S(1, 10), file: "Paper Flip 01.wav", gain: 0.5 },
  { at: S(1, 16), file: "Clock Ticking Sound Effect(MP3_160K).mp3", gain: 0.3 },
  // 2 — bills raining down
  { at: S(2, 2), file: "Transition-woosh.wav", gain: 0.5 },
  { at: S(2, 8), file: "Paper Crumple 01.wav", gain: 0.55 },
  { at: S(2, 34), file: "Paper Crumple 02.wav", gain: 0.5 },
  { at: S(2, 62), file: "Paper Crumple 03.wav", gain: 0.45 },
  // 3 — the idea
  { at: S(3, 0), file: "Short whoose_1.mp3", gain: 0.45 },
  { at: S(3, 14), file: "Pop sound effect.mp3", gain: 0.7 },
  { at: S(3, 16), file: "TING SOUND EFFECT.mp3", gain: 0.55 },
  // 4 — building
  { at: S(4, 0), file: "Swoosh.mp3", gain: 0.45 },
  { at: S(4, 6), file: "Writing on keyboard Sound Effect.mp3", gain: 0.4 },
  // 5 — first traction
  { at: S(5, 0), file: "Short whoose_2.mp3", gain: 0.45 },
  { at: S(5, 8), file: "pop-1.mp3", gain: 0.6 },
  { at: S(5, 18), file: "pop-2.mp3", gain: 0.6 },
  { at: S(5, 28), file: "pop-3.mp3", gain: 0.6 },
  { at: S(5, 38), file: "pop-4.mp3", gain: 0.65 },
  { at: S(5, 42), file: "quick-win.mp3", gain: 0.5 },
  // 6 — the pitch
  { at: S(6, 0), file: "Whoosh Digital 01.wav", gain: 0.45 },
  { at: S(6, 4), file: "Paper Flip 02.wav", gain: 0.5 },
  { at: S(6, 70), file: "Paper Ripping.mp3", gain: 0.4 },
  // 7 — the deal
  { at: S(7, 0), file: "Whoosh Big 01.wav", gain: 0.5 },
  { at: S(7, 8), file: "Paper Flip 01.wav", gain: 0.45 },
  { at: S(7, 60), file: "Corporate Rise and Hit 01.wav", gain: 0.6 },
  { at: S(7, 78), file: "Cash Register (Kaching) - Sound Effect (HD)(MP3_160K).mp3", gain: 0.55 },
  // 8 — rapid scale
  { at: S(8, 0), file: "Whoosh Big 03.wav", gain: 0.5 },
  { at: S(8, 6), file: "pop-5.mp3", gain: 0.5 },
  { at: S(8, 22), file: "pop-6.mp3", gain: 0.5 },
  { at: S(8, 38), file: "Riser-1.MP3", gain: 0.45 },
  // 9 — the crash
  { at: S(9, 0), file: "WHOOSH FIRE TRANSITION.mp3", gain: 0.5 },
  { at: S(9, 34), file: "Cinematic Rise and Hit 06.wav", gain: 0.6 },
  { at: S(9, 52), file: "Alarm sound effect(MP3_160K).mp3", gain: 0.35 },
  // 10 — the pivot
  { at: S(10, 0), file: "Whoosh Fast 01.wav", gain: 0.45 },
  { at: S(10, 44), file: "Click (2).wav", gain: 0.7 },
  { at: S(10, 48), file: "Riser-2.MP3", gain: 0.5 },
  // 11 — the milestone
  { at: S(11, 0), file: "Whoosh Big 05.wav", gain: 0.5 },
  { at: S(11, 4), file: "Corporate Rise and Hit 03.wav", gain: 0.55 },
  { at: S(11, 34), file: "Ding Sound Effect.mp3", gain: 0.6 },
  { at: S(11, 36), file: "8-Bit Coin Sound Effect (Copyright Free) (Lossless).flac", gain: 0.45 },
  // 12 — outro
  { at: S(12, 0), file: "Short whoose_4.mp3", gain: 0.45 },
  { at: S(12, 28), file: "Mouse Click Sound Effect.mp3", gain: 0.45 },
  { at: S(12, 42), file: "Mouse Click - Sound Effect (HD) (1).mp3", gain: 0.45 },
  { at: S(12, 56), file: "Mouse click 2.mp3", gain: 0.45 },
  { at: S(12, 92), file: "bells-positive-sound-SBA-300462621.mp3", gain: 0.55 },
];

const SfxTrack: React.FC<{ readonly volume: number }> = ({ volume }) => {
  return (
    <>
      {SFX_CUES.map((cue, i) => (
        <Sequence
          key={`${cue.file}-${i}`}
          from={cue.at}
          durationInFrames={SCENE_FRAMES}
          layout="none"
          name={`sfx ${cue.file}`}
        >
          <Audio src={staticFile(`sfx/${cue.file}`)} volume={cue.gain * volume} />
        </Sequence>
      ))}
    </>
  );
};

/* ------------------------------------------------------------- the film */
export const MainFinanceStory: React.FC<FinancePaperStoryProps> = ({
  headlineText,
  subLabel,
  metricValue,
  callToAction,
  accentColor,
  musicVolume,
  sfxVolume,
  clips,
}) => {
  const { durationInFrames } = useVideoConfig();

  const scenes: { name: string; node: React.ReactNode }[] = [
    { name: "1 · Hook", node: <Scene01Hook /> },
    { name: "2 · Problem", node: <Scene02Problem /> },
    { name: "3 · Idea", node: <Scene03Idea /> },
    {
      name: "4 · Building",
      node: (
        <>
          <Scene04Building />
          <ChapterOverlay title="The Build" kicker="Act II" />
        </>
      ),
    },
    { name: "5 · Traction", node: <Scene05Traction /> },
    { name: "6 · Pitch", node: <Scene06Pitch /> },
    {
      name: "7 · Deal",
      node: (
        <>
          <Scene07Deal />
          <ChapterOverlay title="The Deal" kicker="Act III" />
        </>
      ),
    },
    { name: "8 · Scale", node: <Scene08Scale /> },
    { name: "9 · Crash", node: <Scene09Crash /> },
    {
      name: "10 · Pivot",
      node: (
        <>
          <Scene10Pivot />
          <ChapterOverlay title="The Pivot" kicker="Act IV" />
        </>
      ),
    },
    {
      name: "11 · Milestone",
      node: (
        <Scene11Milestone
          metricValue={metricValue}
          subLabel={subLabel}
          accentColor={accentColor}
        />
      ),
    },
    {
      name: "12 · Outro",
      node: (
        <Scene12Outro
          headlineText={headlineText}
          callToAction={callToAction}
          accentColor={accentColor}
        />
      ),
    },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: "#f5f0e6" }}>
      <Series>
        {scenes.map((scene, i) => (
          <Series.Sequence
            key={scene.name}
            durationInFrames={SCENE_FRAMES}
            name={scene.name}
          >
            <CameraShotProvider shot={clips[i]} index={i}>
              {scene.node}
            </CameraShotProvider>
          </Series.Sequence>
        ))}
      </Series>

      {/* Music bed, faded out across the last second. */}
      <Audio
        src={staticFile("music/bg.mp3")}
        loop
        volume={(f) =>
          f > durationInFrames - 30
            ? musicVolume * ((durationInFrames - f) / 30)
            : musicVolume
        }
      />

      <SfxTrack volume={sfxVolume} />
    </AbsoluteFill>
  );
};
