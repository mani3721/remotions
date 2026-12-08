# High-Premium 2D Animation Rulebook (Remotion & Claude Code)

## 1. Visual Craft & Framing Rules (Anti-Slideshow Standard)
- **Waist-Up Medium Framing (60–75% Height):** Frame main characters from the waist/knees up so facial expressions, glasses, hats, and hand gestures are bold and immediately readable. Reserve wide shots strictly for 3-second establishing cuts.
- **3-Layer Parallax Depth (Mandatory):** Every scene must separate **Foreground** (`1.25x` speed, overlapping bottom/side edges), **Midground Hero** (`1.0x` speed, characters + interactive props), and **Background** (`0.9x` speed, edge-to-edge detailed environment). Never move the entire screen as one flat image.
- **Bold Ink & Inner Volume:** Use crisp dark-brown ink outlines (`#231b15`, `4px–6px` at 1080p) with subtle inner crescent shading (`rgba(35, 27, 21, 0.14)`) on heads, hats, and garments, paired with a warm diagonal light beam across the scene.
- **Edge-to-Edge Environmental Storytelling:** Fill 80%+ of the background with story-relevant details (shelves, charts, clocks, labeled folders, storefronts, handwritten notes)—never leave large blank walls or empty floors.

## 2. The "1.5-Second Alive" Motion Rule
- **Continuous Internal Action:** At least one element inside the scene must animate every **1.5–2 seconds** (character eye blink, subtle head nod, hand gesture, self-drawing SVG chart line, rolling number counter, or prop entrance).
- **Dual-Cadence Animation:** 
  - Run **camera movements** at smooth native **30fps** (`Easing.inOut(Easing.cubic)`).
  - Quantize **character micro-gestures** to a crisp **15fps stop-motion cadence** (`Math.floor(frame / 2) * 2`) to preserve handcrafted paper charm.

## 3. Non-Irritating Cinematography & Transition Rules
- **Zero Black Empty Gaps:** Always place a persistent warm paper base layer (`#f5f0e6`) at `zIndex: 0`, and overlap consecutive scenes by **12 frames** (`from = prevEnd - 12`) with incrementing `zIndex`.
- **Single-Layer Incoming Transitions:** Keep the outgoing scene stationary at `opacity: 1` while the incoming scene enters smoothly over top (`opacity: 0 -> 1` with a subtle `35px–45px` micro-push using `Easing.out(Easing.cubic)`). NEVER slide an outgoing scene off into empty black space.
- **Weighted Physics (Zero Rubber Bounce):** All UI stamps, charts, and counters must use high-damping springs (`damping: 26, stiffness: 120, mass: 1`) so they settle cleanly without elastic overshoot.
- **Strict Ban List:** Never use screen shakes, flashing strobes, rapid whip-pans, or two consecutive clips with the exact same camera move (`zoom_in`, `zoom_out`, `pan_left`, `pan_right`, `split_screen`, `chapter_card`).

## 4. Audio-Visual Sync & Pacing Rules
- **0.5-Second Visual Payoff:** Whenever the voiceover states a year, dollar figure, or turning point, the matching visual counter, chart spike, or paper stamp must animate on screen within **15 frames (0.5s)**.
- **Attention Reset Breaks:** Insert a clean matte-black `ChapterCard` (`#0b0b0b`) with handwritten white title text and a subtle page-turn SFX every **60–90 seconds** to give viewers mental breathing room.

## 5. Deterministic Render & Performance Rules
- **100% Frame-Driven:** Drive all motion strictly with `useCurrentFrame()`, `interpolate()`, `spring()`, and seeded `random()`. Never use `useFrame()`, `requestAnimationFrame()`, or `Math.random()`.
- **Preloaded & Cached Assets:** Always use Remotion's `<Img>` for images and `useMemo()` for procedural textures, and export via terminal with `--concurrency=2 --x264-preset=veryfast --crf=18 --gl=angle`.
