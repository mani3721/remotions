import React from "react";
import { Img, staticFile } from "remotion";
import { z } from "zod";
import { CharacterBase } from "./CharacterBase";
import { ArchetypeProps, CasualCreator, SuitedExec, WorkerCap } from "./archetypes";
import { BobGlasses, CapMustache, PresetProps } from "./presets";

/** A character placed in a clip (`characters: [...]` in the timeline JSON). */
export const characterSchema = z.object({
  id: z.string(), // key in the registry below, e.g. "suited_exec"
  at: z.number().default(0), // frames after the clip's lead
  duration: z.number().optional(),
  x: z.number().default(960), // feet position on the 1920x1080 canvas
  y: z.number().default(940),
  scale: z.number().default(1),
  flipX: z.boolean().default(false),
  depth: z.number().default(0.85), // parallax plane: 0 = far background, 1 = foreground
  accentColor: z.string().optional(),
  glasses: z.boolean().optional(),
  gesture: z.enum(["idle", "point", "wave"]).default("idle"),
  action: z.enum(["idle", "tear_envelope"]).default("idle"), // story action (presets only)
  carry: z.enum(["none", "folder", "newspaper"]).default("none"),
  carryColor: z.string().optional(),
  customImage: z.string().optional(), // transparent PNG in public/projects/<projectFolder>/characters/
});
export type CharacterData = z.infer<typeof characterSchema>;

/**
 * Character registry: `character.id` -> component. To add a story-specific character, build a
 * component on top of <CharacterBase> (see archetypes.tsx) and register it here.
 */
export const characterRegistry: Record<string, React.ComponentType<ArchetypeProps & PresetProps>> = {
  suited_exec: SuitedExec,
  casual_creator: CasualCreator,
  worker_cap: WorkerCap,
  bob_glasses: BobGlasses,
  cap_mustache: CapMustache,
};

/** Renders one character: a custom transparent PNG when `customImage` is set, otherwise the registered archetype. */
export const CharacterView: React.FC<{ character: CharacterData; projectFolder: string }> = ({ character, projectFolder }) => {
  const { x, y, scale, flipX, accentColor, glasses, gesture, customImage } = character;
  if (customImage) {
    return (
      <CharacterBase x={x} y={y} scale={scale} flipX={flipX} gesture={gesture} width={520} height={720}>
        {(s) => (
          <foreignObject x={-260} y={-680 + s.breathe} width={520} height={680}>
            <Img
              src={staticFile(`projects/${projectFolder}/characters/${customImage}`)}
              style={{ width: "100%", height: "100%", objectFit: "contain", objectPosition: "50% 100%", transform: `rotate(${s.nod * 0.4}deg)`, transformOrigin: "50% 90%" }}
            />
          </foreignObject>
        )}
      </CharacterBase>
    );
  }
  const Archetype = characterRegistry[character.id];
  if (!Archetype) return null;
  return <Archetype x={x} y={y} scale={scale} flipX={flipX} accentColor={accentColor} glasses={glasses} gesture={gesture} action={character.action} carry={character.carry} carryColor={character.carryColor} seed={Math.round(x) % 7} />;
};
