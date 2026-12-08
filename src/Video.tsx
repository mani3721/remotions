import { TransitionSeries } from "@remotion/transitions";
import { ALL_FORMATS, Input, UrlSource } from "mediabunny";
import { Fragment } from "react";
import { AbsoluteFill, staticFile, type CalculateMetadataFunction } from "remotion";
import { AudioMix } from "./engine/AudioMix";
import { Captions } from "./engine/Captions";
import { Camera } from "./library/Camera";
import { Grade, Look } from "./library/Look";
import { beatTransition, TEMPLATES, TRANSITION_FRAMES } from "./library/templates";
import type { Scene, Word } from "./library/types";
import { msToFrame } from "./library/util";
import scenesJson from "./scenes.json";
import wordsJson from "../public/voice.json";

const SCENES = scenesJson as Scene[];
const WORDS = wordsJson as Word[];
export const FPS = 30;

export type VideoProps = { scenes: Scene[]; words: Word[] };
export const defaultVideoProps: VideoProps = { scenes: SCENES, words: WORDS };

/**
 * Timeline: scene i covers [its first word, next scene's first word). When the beat
 * changes, the outgoing scene is extended by the transition length, so the overlap
 * doesn't shift later scenes and visuals stay in sync with voice.mp3.
 */
const layout = (scenes: Scene[], total: number) =>
  scenes.map((s, i) => {
    const from = i === 0 ? 0 : msToFrame(s.start, FPS);
    const to = i + 1 < scenes.length ? msToFrame(scenes[i + 1].start, FPS) : total;
    const transitionAfter = i + 1 < scenes.length && scenes[i + 1].beat !== s.beat;
    return { scene: s, from, base: to - from, transitionAfter };
  });

export const Video: React.FC<VideoProps> = ({ scenes, words }) => {
  const total = Math.max(...scenes.map((s) => msToFrame(s.end, FPS))) + FPS;
  const items = layout(scenes, total);
  let beatIndex = 0;
  return (
    <AbsoluteFill style={{ backgroundColor: "#140c18" }}>
      <TransitionSeries>
        {items.map(({ scene, from, base, transitionAfter }, i) => {
          const Template = TEMPLATES[scene.template];
          const toLocal = (ms: number) => msToFrame(ms, FPS) - from;
          return (
            <Fragment key={i}>
              <TransitionSeries.Sequence
                name={`${i} ${scene.beat}: ${scene.template}/${scene.background}`}
                durationInFrames={base + (transitionAfter ? TRANSITION_FRAMES : 0)}
              >
                <Grade mood={scene.mood}>
                  <Camera move={scene.camera} duration={base}>
                    <Template scene={scene} duration={base} toLocal={toLocal} />
                  </Camera>
                </Grade>
              </TransitionSeries.Sequence>
              {transitionAfter ? <TransitionSeries.Transition {...beatTransition(beatIndex++)} /> : null}
            </Fragment>
          );
        })}
      </TransitionSeries>
      <Look />
      <Captions words={words} scenes={scenes} />
      <AudioMix scenes={scenes} words={words} />
    </AbsoluteFill>
  );
};

/** Duration = length of voice.mp3 (falls back to the last word + 1s). */
export const calculateVideoMetadata: CalculateMetadataFunction<VideoProps> = async ({ props }) => {
  const lastWord = Math.max(...props.scenes.map((s) => s.end)) / 1000 + 1;
  let seconds = lastWord;
  try {
    const input = new Input({ formats: ALL_FORMATS, source: new UrlSource(staticFile("voice.mp3")) });
    seconds = Math.max(await input.computeDuration(), lastWord);
    input.dispose();
  } catch {
    // keep fallback
  }
  return { durationInFrames: Math.ceil(seconds * FPS), fps: FPS };
};
