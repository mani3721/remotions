import type { VisualComponent } from "../engine/visualTypes";

/**
 * Component registries per project folder. Image-only videos don't need an entry.
 * To add a video with hand-built visuals: create src/projects/<name>/visuals.ts and register it here.
 */
import { appleVsOpenAiVisuals } from "./apple-vs-openai/visuals";

export const projectVisuals: Record<string, Record<string, VisualComponent>> = {
  "apple-vs-openai": appleVsOpenAiVisuals,
};
