# High-AVD Remotion Production System: Senior Video Editor Blueprint

## 1. Professional Retention & High-AVD Editing Rules (Mandatory)
- **Frame-0 Immediate Motion (First 3 Seconds Hook):** Never start on a frozen still frame or slow fade-in from black. Frame `0` MUST already be mid-motion (a camera dolly already moving, a character mid-gesture, or a counter actively rolling) to lock viewer retention immediately.
- **3.5-Second Visual Rhythm (Micro-Pacing):** Never hold a static shot scale for more than `105–135 frames` (3.5–4.5 seconds). Alternate visual energy across consecutive beats:
  - *Beat 1:* Waist-Up Character Reaction (`PaperBillionCharacterScene`)
  - *Beat 2:* Tight Data/Progress Payoff (`InteractiveUIProgress`)
  - *Beat 3:* 3D Screen Push-In or Tilted Document (`Camera3DScreenPush` / `DocumentHighlight3D`)
  - *Beat 4:* Rhythmic Kinetic Impact Card (`RhythmicTypographyCard`)
- **J-Cut & L-Cut Audio Continuity:** Let the voiceover and subtle SFX (`paper-slide`, `whoosh`, `digital-tick`) bridge across visual cuts by `6–10 frames` so edits feel invisible and seamless rather than choppy.
- **Zero Black Empty Gaps:** Maintain a persistent base layer (`#f5f0e6` warm cardstock or `#080a0f` deep studio dark) at `zIndex: 0`. Overlap consecutive scenes by **12 frames** (`from = prevEnd - 12`) with incrementing `zIndex`, fading ONLY the incoming scene (`opacity: 0 -> 1`).
- **Non-Irritating Motion Physics:** Use weighted cubic easing (`Easing.inOut(Easing.cubic)`) for camera moves and high-damping springs (`damping: 26, stiffness: 120, mass: 1`) for UI pop-ins. Zero screen shake, zero flashing strobes, and zero rubbery overshoot.
- **Dual-Cadence Craft:** Run camera movements at smooth **30fps** while quantizing character breathing, eye blinks, and hand gestures to a crisp **15fps stop-motion cadence** (`Math.floor(frame / 2) * 2`).

---

## 2. The 6 Story-Driven Visual Modules (`src/modules/`)

### Module A: `PaperBillionCharacterScene.tsx` (Human Decisions, Tension & Reactions)
- **Visual Design:** Rounded pill/bean torso + slightly overlapping oval head (`#fde6cc` -> `#e3b589` gradient shading), bold `#1c1714` ink outlines (`4.5px`), vertical black oval eyes with tiny white catchlights, thin curved eyebrows, thin stick legs, and curved arms holding a handwritten-labeled prop (`"5 YEARS"`, `"1923"`, `"$93.9B"`).
- **Retention Framing:** Waist-up medium shot (`60–75%` frame height) with two-speed parallax (`0.9x` background environment drift vs. `1.0x` character/foreground).

### Module B: `Camera3DScreenPush.tsx` (3D Monitor / TV Zoom-Through)
- **Visual Design:** CSS 3D perspective stage (`perspective: 1200px`) featuring an angled monitor, TV, or terminal (`rotateY` / `rotateX`) with glowing rim backlight.
- **Retention Motion:** Camera smoothly dollies straight into the screen (`scale: 1.0 -> 1.42`) while the screen UI animates live, handing off seamlessly into the next full-screen scene at the peak of the push-in.

### Module C: `InteractiveUIProgress.tsx` (Numbers, Market Share & Progress Bars)
- **Visual Design:** Editorial paper or sleek dark-mode UI cards with glowing LED counters, animated progress bars (`0% -> 100%`), self-drawing SVG line graphs (`strokeDashoffset`), and staggered evidence grids.
- **0.5s Payoff Rule:** Every number or bar must reach its target value within **15 frames (0.5s)** of the narrator speaking it.

### Module D: `DocumentHighlight3D.tsx` (3D-Tilted Articles, Contracts & Memos)
- **Visual Design:** High-contrast editorial/legal page tilted in 3D space (`perspective: 1200px`, `rotateX(18deg) rotateY(-12deg) rotateZ(-3deg)`) with shallow depth-of-field edge blur and a slow upward camera pan.
- **Retention Motion:** A translucent yellow (`#facc15`) or crimson (`#ef4444`) highlighter bar sweeps smoothly (`width: 0% -> 100%`) across the key sentence being narrated.

### Module E: `RhythmicTypographyCard.tsx` (Pattern Interrupts & Act Hooks)
- **Visual Design:** Matte dark `#080a0f` canvas with subtle procedural particle drift and bold centered kinetic typography (`"79 DAYS LATER"`, `"THE $93.9B SPLIT"`).
- **Retention Motion:** Staggered word-by-word reveals using high-damping springs, placed every **60–90 seconds** as a clean attention reset without adding extra dead air to the voiceover.

### Module F: `WordByWordCaptions.tsx` (Global Lower-Third Retention Layer)
- **Visual Design:** Crisp centered lower-third typography (`bottom: 7%`, `#ffffff` with subtle drop-shadow and active-word accent highlight) synced to Whisper word timestamps, automatically hidden during full-screen `RhythmicTypographyCard` beats.

---

## 3. Master Claude Code Update Prompt
Paste this into Claude Code to upgrade your project with all high-AVD video editor rules:

> "Read `MASTER_MOTION_SYSTEM_PRO.md` and upgrade our Remotion engine to senior video-editor retention standards:
> 1. **Frame-0 Hook Rule:** Ensure Clip 1 starts already in motion on frame 0 (no fade-in from black on the opening frame).
> 2. **Module Variety & Micro-Pacing:** Ensure `src/data/timeline.json` alternates smoothly across our 6 modules (`PaperBillionCharacterScene`, `Camera3DScreenPush`, `InteractiveUIProgress`, `DocumentHighlight3D`, `RhythmicTypographyCard`, and `WordByWordCaptions`) with 3.5–4.5s visual rhythm and zero consecutive identical shot scales.
> 3. **Seamless Overlap & Audio Bridging:** Enforce 12-frame incoming-only crossfades over our persistent base layer, subtle J-cut SFX triggers from `public/sfx/`, `damping: 26, stiffness: 120` springs, and 15-frame number/year payoffs.
> 4. Run `npx tsc --noEmit` to verify zero TypeScript errors."
