/**
 * Reusable visual kit: generic building blocks for any story video.
 *  - Core:      Shell (3-layer camera + lighting), Stick figure, room/props, palette, helpers
 *  - Studio:    bold-ink style tools, crescent shading, cash counter, desk edge, diagonal light
 *  - Retention: camera moves, counters, mini bars, prop pops
 */
export * from "./Studio";
export {
  Shell, Stick, Room, Chair, BenchFront, Gavel, Table, CloseBg, CloseGavel, Cert, Check, Chip, Sparkle, WallCal, Crt, Agreement,
  seg, wob, timing, INK, ORANGE, BLUE, PAPER, WOOD, WOOD_DARK, GOLD, inOutC,
} from "./Core";
export { cameraFor, parallaxX, CounterPop, MiniBars, PropPop, impactShake } from "./Retention";
