import { Audio } from "@remotion/media";
import { useMemo } from "react";
import { Sequence, staticFile, useVideoConfig } from "remotion";
import type { Scene, SfxName, Word } from "../library/types";
import { msToFrame } from "../library/util";

// Sound-effect files in public/sfx and their mix level (0.3 - 0.6)
const SFX: Record<SfxName, { file: string; volume: number; frames: number }> = {
  whoosh: { file: "Whoosh Fast 01.wav", volume: 0.45, frames: 20 },
  pop: { file: "pop-1.mp3", volume: 0.4, frames: 20 },
  impact: { file: "Cinematic 14.wav", volume: 0.6, frames: 90 },
  click: { file: "click.wav", volume: 0.3, frames: 14 },
  riser: { file: "Riser-2.MP3", volume: 0.35, frames: 45 },
  ding: { file: "Ding Sound Effect.mp3", volume: 0.5, frames: 60 },
};

const VOICE = 1;
const MUSIC = 0.12;
const MUSIC_DUCKED = 0.05;
export const MUSIC_FILE = "music/bg.mp3";

/** Music volume per frame: ducks while any word is spoken, with soft 250ms ramps. */
const useDuckCurve = (words: Word[], frames: number, fps: number) =>
  useMemo(() => {
    const speaking = new Float32Array(frames);
    for (const w of words) {
      const a = msToFrame(w.startMs - 150, fps);
      const b = msToFrame(w.endMs + 150, fps);
      for (let f = Math.max(0, a); f < Math.min(frames, b); f++) speaking[f] = 1;
    }
    // smooth with a moving average for gentle ramps
    const r = Math.round(fps / 4);
    const out = new Float32Array(frames);
    for (let f = 0; f < frames; f++) {
      let sum = 0;
      for (let k = -r; k <= r; k++) sum += speaking[Math.min(frames - 1, Math.max(0, f + k))];
      const d = sum / (2 * r + 1);
      out[f] = MUSIC + (MUSIC_DUCKED - MUSIC) * d;
    }
    return out;
  }, [words, frames, fps]);

export const AudioMix: React.FC<{ scenes: Scene[]; words: Word[] }> = ({ scenes, words }) => {
  const { fps, durationInFrames } = useVideoConfig();
  const duck = useDuckCurve(words, durationInFrames, fps);
  const fadeOut = (f: number) => Math.min(1, (durationInFrames - f) / fps);
  return (
    <>
      <Audio src={staticFile("voice.mp3")} volume={VOICE} />
      <Audio
        src={staticFile(MUSIC_FILE)}
        loop
        volume={(f) => (duck[Math.min(f, durationInFrames - 1)] ?? MUSIC) * fadeOut(f)}
      />
      {scenes.flatMap((s) =>
        s.sfx.map((e) => {
          const cfg = SFX[e.name];
          return (
            <Sequence
              key={`${e.name}-${e.at}`}
              name={`sfx ${e.name}`}
              from={Math.max(0, msToFrame(e.at, fps))}
              durationInFrames={cfg.frames}
              layout="none"
            >
              <Audio src={staticFile(`sfx/${cfg.file}`)} volume={cfg.volume} />
            </Sequence>
          );
        }),
      )}
    </>
  );
};
