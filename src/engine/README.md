# Story engine: making a new video

The engine (`src/engine/`, `src/elements/`) is content-free. A video is **data**:

1. `public/projects/<name>/voiceover.mp3` (+ optional `visuals/*.png|jpg` for image clips). Shared SFX stay in `public/sfx/`.
2. `src/data/<name>.json`: array of clips (schema: `src/engine/types.ts`).
   - `kind: "image"`: `visual` = file in `public/projects/<name>/visuals/` (rendered with `<Img>`).
   - `kind: "component"`: `visual` = key of a hand-built scene registered in `src/projects/index.ts`.
   - `kind: "chapter"`: matte-black title card (`title`, `subtitle`).
   - `start`/`frames` = absolute frames (`frames` includes `lead`, the transition overlap).
   - `camera`: `zoom_in | zoom_out | pan_left | pan_right | drift_up | none` (multi-plane parallax).
   - `transition`: `native | cut | crossfade | wipe_left | wipe_right`.
   - `characters`: `[{ id, x, y, scale, flipX, depth, at, duration?, accentColor?, glasses?, gesture, customImage? }]`.
     `id` is a key of `src/characters/CharacterRegistry.tsx` (`suited_exec`, `casual_creator`, `worker_cap`).
     `customImage` = transparent PNG in `public/projects/<name>/characters/` (drawn with the same breathing + contact shadow).
     `depth` = parallax plane (0 far .. 1 foreground), `gesture` = `idle | point | wave`.
   - `overlayElements`: `[{ type, at, duration?, x, y, ...props }]` with `type` from `src/elements/ElementRegistry.tsx`:
     `AnimatedChart` (variant line|bars, points, label, color), `NumberCounter` (prefix, from, to, suffix, label),
     `StampBadge` (text, accentColor), `MapPinRoute` (points[{x,y,label}], color), `SplitComparison` (leftLabel, rightLabel, leftColor, rightColor, leftSrc?, rightSrc?).
3. Register in `src/Root.tsx`: copy the `StoryPlayer` composition, change `projectFolder` and `timelineData`
   (all editable in Studio). Duration is computed from the timeline.

Add a new element: create `src/elements/MyThing.tsx`, add it to `src/elements/ElementRegistry.tsx`, use its name as `type`.

`src/data/current-video.json` mirrors them for the StoryPlayer.

Add a new character: build it on `<CharacterBase>` (see `src/characters/archetypes.tsx`: ink `#2b2118`, paper `#f4efe6`)
and register it in `src/characters/CharacterRegistry.tsx`. Every character and element enters with a spring
(damping 26, stiffness 120): no bounce, no shake.
