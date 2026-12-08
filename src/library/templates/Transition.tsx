import { linearTiming, springTiming, type TransitionPresentation } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";

export const TRANSITION_FRAMES = 14;

const PRESETS = [
  () => slide({ direction: "from-right" }),
  () => wipe({ direction: "from-left" }),
  () => fade(),
  () => slide({ direction: "from-bottom" }),
  () => wipe({ direction: "from-top-right" }),
];

/** Beat-change transition: cycles through presets so consecutive beats differ. */
export const beatTransition = (index: number) => ({
  presentation: PRESETS[index % PRESETS.length]() as TransitionPresentation<Record<string, unknown>>,
  timing:
    index % 2
      ? linearTiming({ durationInFrames: TRANSITION_FRAMES })
      : springTiming({ durationInFrames: TRANSITION_FRAMES, config: { damping: 200 } }),
});
