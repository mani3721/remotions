import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Img, Sequence, staticFile } from "remotion";
import { z } from "zod";
import { CharacterView } from "../characters/CharacterRegistry";
import { elementRegistry } from "../elements/ElementRegistry";
import { ElementSlot } from "../elements/common";
import { projectVisuals } from "../projects";
import { CameraRig2D, Plane } from "./CameraRig2D";
import { ChapterCard, ClipTransition } from "./Transitions";
import { Clip, timelineSchema } from "./types";
import { TimeScale } from "./TimeScale";

export const storyPlayerSchema = z.object({
  voiceFile: z.string(), // file in the project folder; "" = no voiceover yet
  projectFolder: z.string(), // public/projects/<projectFolder>/{voiceover.mp3, visuals/}
  accentColorA: z.string(),
  accentColorB: z.string(),
  colorGrade: z.string(),
  timelineData: z.array(z.any()), // see src/engine/types.ts (clipSchema); e.g. src/data/current-video.json
});
export type StoryPlayerProps = z.infer<typeof storyPlayerSchema>;

/** Total length of a timeline = end of the last enabled clip. */
export const timelineFrames = (timelineData: unknown[]) =>
  Math.max(1, ...timelineSchema.parse(timelineData).filter((c) => c.enabled).map((c) => c.start + c.frames));

/** Characters (each on its own parallax plane) and overlay elements (foreground plane) of a clip. */
const ClipLayers: React.FC<{ clip: Clip; projectFolder: string; a: string; b: string }> = ({ clip, projectFolder, a, b }) => (
  <>
    {clip.characters.map((ch, i) => (
      <Plane key={`c${i}`} depth={ch.depth}>
        <ElementSlot at={clip.lead + ch.at} duration={ch.duration}>
          <CharacterView character={{ ...ch, accentColor: ch.accentColor ?? a }} projectFolder={projectFolder} />
        </ElementSlot>
      </Plane>
    ))}
    <Plane depth={1}>
      {clip.overlayElements.map((el, i) => {
        const { type, at, duration, ...rest } = el;
        const Element = elementRegistry[type];
        if (!Element) return null;
        // accent colours are defaults; any value written in the JSON wins
        return (
          <ElementSlot key={`e${i}`} at={clip.lead + at} duration={duration}>
            <Element color={a} accentColor={b} leftColor={a} rightColor={b} {...rest} />
          </ElementSlot>
        );
      })}
    </Plane>
  </>
);

const ClipView: React.FC<{ clip: Clip; projectFolder: string; a: string; b: string }> = ({ clip, projectFolder, a, b }) => {
  if (clip.kind === "chapter") return <ChapterCard title={clip.title ?? ""} subtitle={clip.subtitle} accent={a} />;
  const hasLayers = clip.characters.length > 0 || clip.overlayElements.length > 0;
  const layers = hasLayers ? <ClipLayers clip={clip} projectFolder={projectFolder} a={a} b={b} /> : null;

  if (clip.kind === "image") {
    return (
      <ClipTransition kind={clip.transition === "native" ? "crossfade" : clip.transition} lead={clip.lead}>
        <CameraRig2D move={clip.camera} frames={clip.frames}>
          <Plane depth={0.6}>
            <Img src={staticFile(`projects/${projectFolder}/visuals/${clip.visual}`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </Plane>
          {layers}
        </CameraRig2D>
      </ClipTransition>
    );
  }

  const Visual = clip.visual ? projectVisuals[projectFolder]?.[clip.visual] : undefined;
  if (!Visual) {
    return (
      <AbsoluteFill style={{ background: "#300", color: "#fff", justifyContent: "center", alignItems: "center", fontSize: 48 }}>
        Missing visual: {clip.visual}
      </AbsoluteFill>
    );
  }
  return (
    <ClipTransition kind={clip.transition} lead={clip.lead}>
      <CameraRig2D move={clip.camera} frames={clip.frames}>
        <Plane depth={clip.camera === "none" || Visual.layered ? 0 : 0.6}>
          <TimeScale scale={clip.nominal ? Math.min(2.2, Math.max(1, clip.nominal / clip.frames)) : 1}>
            <Visual withAudio={false} />
          </TimeScale>
        </Plane>
        {layers}
      </CameraRig2D>
    </ClipTransition>
  );
};

/**
 * Reusable story engine: plays any `timelineData` against `public/projects/<projectFolder>/voiceover.mp3`.
 * A new video = a new timeline JSON + a new project folder (+ a visual registry for component clips).
 */
export const StoryPlayer: React.FC<StoryPlayerProps> = ({ projectFolder, voiceFile, accentColorA, accentColorB, colorGrade, timelineData }) => {
  const clips = useMemo(() => timelineSchema.parse(timelineData).filter((c) => c.enabled), [timelineData]);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", filter: colorGrade }}>
      {voiceFile ? <Audio src={staticFile(`projects/${projectFolder}/${voiceFile}`)} /> : null}
      {clips.map((clip, idx) => (
        <Sequence key={clip.id} from={clip.start} durationInFrames={clip.frames + (clips[idx + 1] && clips[idx + 1].transition !== "native" && clips[idx + 1].transition !== "cut" ? clips[idx + 1].lead : 0)} name={clip.id}>
          <ClipView clip={clip} projectFolder={projectFolder} a={accentColorA} b={accentColorB} />
          {clip.sfx.map((fx, i) => (
            <Sequence key={`s${i}`} from={clip.lead + fx.at} durationInFrames={fx.frames}>
              <Audio src={staticFile(`sfx/${fx.file}`)} volume={fx.volume} />
            </Sequence>
          ))}
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
