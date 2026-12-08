import { z } from "zod";
import { characterSchema } from "../characters/CharacterRegistry";

/** Every overlay element is placed on the 1920x1080 canvas and appears `at` frames after the clip starts. */
export const overlayElementSchema = z
  .object({
    type: z.string(), // key in the element registry (src/elements/registry.ts)
    at: z.number().default(20), // frames after clip start (after its lead)
    duration: z.number().optional(), // frames visible; omit to stay until the clip ends
    x: z.number().default(960),
    y: z.number().default(540),
  })
  .passthrough(); // element-specific props (points, label, prefix, ...)
export type OverlayElementData = z.infer<typeof overlayElementSchema>;

export const cameraMoveSchema = z.enum(["none", "zoom_in", "zoom_in_slow", "zoom_out", "pan_left", "pan_right", "drift_up"]);
export type CameraMove = z.infer<typeof cameraMoveSchema>;

export const transitionSchema = z.enum(["native", "cut", "crossfade", "wipe_left", "wipe_right"]);
export type TransitionKind = z.infer<typeof transitionSchema>;

/**
 * One clip of the timeline.
 *  - kind "component": `visual` is a key in the project's component registry (hand-built SVG scenes).
 *  - kind "image":     `visual` is a file inside public/projects/<projectFolder>/visuals/.
 *  - kind "chapter":   a matte-black title card (`title`, `subtitle`).
 * `start` / `frames` are absolute timeline frames; `frames` already includes the `lead` overlap.
 */
export const clipSchema = z.object({
  id: z.string(),
  kind: z.enum(["component", "image", "chapter"]).default("component"),
  visual: z.string().optional(),
  enabled: z.boolean().default(true),
  start: z.number(),
  frames: z.number(),
  lead: z.number().default(12), // overlap / transition length in frames
  transition: transitionSchema.default("native"),
  camera: cameraMoveSchema.default("none"),
  title: z.string().optional(),
  subtitle: z.string().optional(),
  sfx: z.array(z.object({ file: z.string(), at: z.number().default(0), volume: z.number().default(0.4), frames: z.number().default(60) })).default([]), // files in public/sfx/, `at` = frames after the clip start
  nominal: z.number().optional(), // designed length of a component scene; shorter clips play it faster (max 2.2x)
  anchor: z.number().optional(), // frame where the narration line begins (for reference/editing)
  characters: z.array(characterSchema).default([]),
  overlayElements: z.array(overlayElementSchema).default([]),
});
export type Clip = z.infer<typeof clipSchema>;
export type ClipInput = z.input<typeof clipSchema>;

export const timelineSchema = z.array(clipSchema);
