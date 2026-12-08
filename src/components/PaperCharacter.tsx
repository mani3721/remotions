import React, { useEffect, useMemo } from "react";
import {
  continueRender,
  delayRender,
  interpolate,
  random,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import * as THREE from "three";

/**
 * 3/4-view paper-cutout stick man.
 *
 * Drawn procedurally on a 1024x1024 transparent canvas in thick warm brown ink
 * (#2b2118, 12px, round caps/joins) with a flat hand-cut paper garment layered
 * over the torso. No white sticker border. The canvas is mapped onto an
 * alpha-tested, shadow-casting plane; the head is a separate raised layer
 * (z + 0.03) so it can tilt. A soft contact-shadow oval sits under the feet.
 *
 * Faces right by default; `flipX` (or `facing={-1}`) mirrors it.
 * All motion is frame-driven and quantized to a 15fps stop-motion cadence.
 */

/* ------------------------------------------------------------ taxonomy */
export type CharacterRole =
  | "founder"
  | "investor"
  | "analyst"
  | "worker"
  | "barista"
  | "reporter"
  | "cameraman"
  | "scientist"
  | "shopper"
  | "crowd";

export type CharacterExpression =
  | "neutral"
  | "shocked"
  | "idea"
  | "stressed"
  | "happy"
  // legacy aliases kept for existing scenes
  | "presenting"
  | "celebrating"
  | "listening"
  | "surprised";

export type CharacterPose =
  | "idle"
  | "pointing"
  | "holding"
  | "thinking"
  | "celebrating"
  // legacy aliases
  | "shocked"
  | "holding_prop";

export type Outfit = "apron" | "sweater" | "blazer" | "trench" | "none";

export type CanvasAccessory = "none" | "briefcase" | "lightbulb" | "cash" | "clipboard";

export type HandProp =
  | "none"
  | "coffee"
  | "microphone"
  | "clipboard"
  | "notepad"
  | "camera"
  | "phone";

type Face = "neutral" | "shocked" | "idea" | "stressed" | "happy";

const FACE: Record<CharacterExpression, Face> = {
  neutral: "neutral",
  shocked: "shocked",
  idea: "idea",
  stressed: "stressed",
  happy: "happy",
  presenting: "happy",
  celebrating: "happy",
  listening: "neutral",
  surprised: "shocked",
};

type Headwear = "none" | "cap" | "tousled" | "neat" | "bun";

type Look = {
  readonly ink: string;
  readonly paper: string;
  readonly outfit: Outfit;
  readonly garment: string;
  readonly headwear: Headwear;
  readonly hairColor: string;
  readonly capColor: string;
  readonly tie: string;
  readonly glasses: boolean;
  readonly accessory: CanvasAccessory;
  readonly accent: string;
};

const INK = "#2b2118";
const PAPER = "#f4efe6";

const base = (o: Partial<Look>): Look => ({
  ink: INK,
  paper: PAPER,
  outfit: "none",
  garment: "#5a7896",
  headwear: "none",
  hairColor: "#4a3426",
  capColor: "#d9643a",
  tie: "#c2412f",
  glasses: false,
  accessory: "none",
  accent: "#d9643a",
  ...o,
});

const LOOKS: Record<CharacterRole, Look> = {
  founder: base({ outfit: "sweater", garment: "#5a7896", headwear: "tousled", accessory: "lightbulb", accent: "#5a7896" }),
  investor: base({ outfit: "blazer", garment: "#263238", headwear: "neat", hairColor: "#2b2118", accessory: "briefcase", accent: "#c2412f" }),
  analyst: base({ outfit: "trench", garment: "#b59e7a", headwear: "bun", accessory: "clipboard", accent: "#8a7350" }),
  worker: base({ outfit: "apron", garment: "#3d9ca8", headwear: "cap", accent: "#3d9ca8" }),
  barista: base({ outfit: "apron", garment: "#3d9ca8", headwear: "cap", accent: "#3d9ca8" }),
  reporter: base({ outfit: "blazer", garment: "#6b4f7a", headwear: "neat", tie: "#e3b74e", accent: "#e3b74e" }),
  cameraman: base({ outfit: "sweater", garment: "#4f6f5a", headwear: "cap", capColor: "#2f3a52", accent: "#4f7fb5" }),
  scientist: base({ outfit: "trench", garment: "#eeeae0", headwear: "tousled", glasses: true, accessory: "lightbulb", accent: "#4f7fb5" }),
  shopper: base({ outfit: "sweater", garment: "#c2724a", headwear: "bun", accessory: "cash", accent: "#c2724a" }),
  crowd: base({ ink: "#5b5148", paper: "#cfc8bb", outfit: "sweater", garment: "#8b919d", accent: "#666d7c" }),
};

const OUTFIT_ALIASES: Record<string, Outfit> = {
  apron: "apron",
  sweater: "sweater",
  hoodie: "sweater",
  vest: "sweater",
  blazer: "blazer",
  suit: "blazer",
  trench: "trench",
  cardigan: "trench",
  coat: "trench",
  none: "none",
};

const HAIR_ALIASES: Record<string, Headwear> = {
  none: "none",
  bald: "none",
  cap: "cap",
  tousled: "tousled",
  tuft: "tousled",
  curly: "tousled",
  afro: "tousled",
  neat: "neat",
  parted: "neat",
  bangs: "neat",
  blondSide: "neat",
  bun: "bun",
};

/* ------------------------------------------------------ canvas layout */
const SIZE = 1024;
const INK_W = 12;
const GARMENT_W = 10;
const HEAD = { x: 512, y: 178, rx: 95, ry: 105 };
const NECK: Pt = { x: 516, y: 290 };
const SHOULDER_Y = 345;
const SHOULDER_FAR: Pt = { x: 500, y: SHOULDER_Y };
const SHOULDER_NEAR: Pt = { x: 532, y: SHOULDER_Y + 4 };
const HIP: Pt = { x: 514, y: 610 };
const UPPER = 132;
const FORE = 122;
const FOOT_Y = 945;

type Pt = { x: number; y: number };
/** [upper, forearm] angles in radians: 0 = hanging down, + = forward (to the right). */
type ArmAngles = readonly [number, number];

const POSES: Record<CharacterPose, { far: ArmAngles; near: ArmAngles }> = {
  idle: { far: [-0.22, -0.05], near: [0.18, 0.4] },
  pointing: { far: [-0.2, -0.05], near: [1.5, 1.6] },
  holding: { far: [-0.2, -0.05], near: [0.3, 1.35] },
  thinking: { far: [0.25, 1.5], near: [0.5, -2.7] },
  celebrating: { far: [-2.5, -2.85], near: [2.5, 2.85] },
  shocked: { far: [-1.0, -2.5], near: [1.0, 2.5] },
  holding_prop: { far: [-0.2, -0.05], near: [0.3, 1.35] },
};

const armPoints = (s: Pt, a: ArmAngles) => {
  const e: Pt = { x: s.x + Math.sin(a[0]) * UPPER, y: s.y + Math.cos(a[0]) * UPPER };
  const h: Pt = { x: e.x + Math.sin(a[1]) * FORE, y: e.y + Math.cos(a[1]) * FORE };
  return { s, e, h };
};

const createCanvas = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  return { c, ctx };
};

const toTexture = (c: HTMLCanvasElement) => {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
};

/** Closed hand-cut polygon with a tiny seeded wobble per vertex. */
const cutPath = (ctx: CanvasRenderingContext2D, pts: Pt[], seed: string) => {
  ctx.beginPath();
  pts.forEach((p, i) => {
    const x = p.x + (random(`${seed}-x${i}`) - 0.5) * 4;
    const y = p.y + (random(`${seed}-y${i}`) - 0.5) * 4;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.closePath();
};

const fillInk = (ctx: CanvasRenderingContext2D, fill: string, ink: string, w = GARMENT_W) => {
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = ink;
  ctx.lineWidth = w;
  ctx.stroke();
};

/* ---------------------------------------------------------- garments */
const drawGarment = (ctx: CanvasRenderingContext2D, look: Look) => {
  const { ink, garment } = look;
  switch (look.outfit) {
    case "apron": {
      // neck strap
      ctx.strokeStyle = ink;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(488, 400);
      ctx.quadraticCurveTo(500, 320, NECK.x, NECK.y + 18);
      ctx.quadraticCurveTo(546, 320, 556, 400);
      ctx.stroke();
      cutPath(ctx, [
        { x: 482, y: 398 },
        { x: 562, y: 396 },
        { x: 592, y: 660 },
        { x: 452, y: 664 },
      ], "apron");
      fillInk(ctx, garment, ink);
      // waist tie
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(470, 500);
      ctx.lineTo(578, 498);
      ctx.stroke();
      // front pocket
      cutPath(ctx, [
        { x: 494, y: 540 },
        { x: 556, y: 538 },
        { x: 558, y: 588 },
        { x: 492, y: 590 },
      ], "pocket");
      fillInk(ctx, "#33838e", ink, 6);
      break;
    }
    case "sweater": {
      cutPath(ctx, [
        { x: 470, y: 336 },
        { x: 500, y: 322 },
        { x: 548, y: 322 },
        { x: 572, y: 338 },
        { x: 590, y: 628 },
        { x: 446, y: 632 },
      ], "sweater");
      fillInk(ctx, garment, ink);
      // v-neck + ribbed hem
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(508, 326);
      ctx.lineTo(530, 380);
      ctx.lineTo(552, 326);
      ctx.moveTo(450, 600);
      ctx.lineTo(587, 597);
      ctx.stroke();
      break;
    }
    case "blazer": {
      cutPath(ctx, [
        { x: 468, y: 338 },
        { x: 498, y: 322 },
        { x: 552, y: 322 },
        { x: 576, y: 340 },
        { x: 596, y: 640 },
        { x: 444, y: 644 },
      ], "blazer");
      fillInk(ctx, garment, ink);
      // shirt + white collar triangles
      cutPath(ctx, [
        { x: 506, y: 324 },
        { x: 554, y: 324 },
        { x: 530, y: 440 },
      ], "shirt");
      fillInk(ctx, "#ffffff", ink, 5);
      ctx.beginPath();
      ctx.moveTo(506, 324);
      ctx.lineTo(530, 350);
      ctx.lineTo(498, 370);
      ctx.closePath();
      fillInk(ctx, "#ffffff", ink, 5);
      ctx.beginPath();
      ctx.moveTo(554, 324);
      ctx.lineTo(530, 350);
      ctx.lineTo(562, 370);
      ctx.closePath();
      fillInk(ctx, "#ffffff", ink, 5);
      // red tie
      ctx.beginPath();
      ctx.moveTo(522, 350);
      ctx.lineTo(538, 350);
      ctx.lineTo(544, 430);
      ctx.lineTo(530, 452);
      ctx.lineTo(516, 430);
      ctx.closePath();
      fillInk(ctx, look.tie, ink, 5);
      // button
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.arc(546, 520, 6, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case "trench": {
      cutPath(ctx, [
        { x: 466, y: 338 },
        { x: 498, y: 322 },
        { x: 552, y: 322 },
        { x: 578, y: 340 },
        { x: 606, y: 700 },
        { x: 432, y: 704 },
      ], "trench");
      fillInk(ctx, garment, ink);
      ctx.lineWidth = 6;
      ctx.beginPath();
      // lapel V + belt + front opening
      ctx.moveTo(504, 326);
      ctx.lineTo(530, 400);
      ctx.lineTo(556, 326);
      ctx.moveTo(530, 400);
      ctx.lineTo(536, 700);
      ctx.moveTo(452, 520);
      ctx.lineTo(592, 516);
      ctx.stroke();
      ctx.fillStyle = ink;
      for (const y of [450, 580, 640]) {
        ctx.beginPath();
        ctx.arc(552, y, 5, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case "none":
    default:
      break;
  }
};

/* --------------------------------------------------- canvas accessories */
const drawAccessory = (ctx: CanvasRenderingContext2D, kind: CanvasAccessory, at: Pt, ink: string) => {
  ctx.save();
  ctx.translate(at.x, at.y);
  switch (kind) {
    case "briefcase":
      ctx.beginPath();
      ctx.roundRect(-24, -10, 48, 26, 8);
      ctx.strokeStyle = ink;
      ctx.lineWidth = 8;
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(-68, 12, 136, 96, 10);
      fillInk(ctx, "#7a4a2a", ink);
      ctx.fillStyle = "#e3b74e";
      ctx.fillRect(-10, 50, 20, 14);
      break;
    case "cash":
      ctx.beginPath();
      ctx.roundRect(-72, 0, 144, 76, 6);
      fillInk(ctx, "#8cc084", ink);
      ctx.fillStyle = "#2f6f3a";
      ctx.font = "bold 44px Helvetica, Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("$", 0, 40);
      break;
    case "lightbulb":
      ctx.beginPath();
      ctx.arc(0, -62, 48, 0, Math.PI * 2);
      fillInk(ctx, "#ffe27a", ink);
      ctx.beginPath();
      ctx.roundRect(-20, -18, 40, 32, 6);
      fillInk(ctx, "#b8bcc4", ink, 7);
      break;
    case "clipboard":
      ctx.rotate(-0.12);
      ctx.beginPath();
      ctx.roundRect(-10, -70, 120, 160, 8);
      fillInk(ctx, "#b98f58", ink);
      ctx.beginPath();
      ctx.rect(4, -50, 92, 126);
      fillInk(ctx, "#f7f3e8", ink, 5);
      ctx.beginPath();
      ctx.roundRect(28, -80, 44, 20, 5);
      fillInk(ctx, "#8f9399", ink, 5);
      ctx.strokeStyle = "#8a7d6c";
      ctx.lineWidth = 4;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(16, -28 + i * 26);
        ctx.lineTo(84 - (i % 2) * 18, -28 + i * 26);
        ctx.stroke();
      }
      break;
    case "none":
    default:
      break;
  }
  ctx.restore();
};

/* --------------------------------------------------------- body canvas */
type BodySpec = { look: Look; far: ArmAngles; near: ArmAngles; accessory: CanvasAccessory };

const createBodyTexture = ({ look, far, near, accessory }: BodySpec) => {
  const { c, ctx } = createCanvas(SIZE, SIZE);
  const ink = look.ink;
  const F = armPoints(SHOULDER_FAR, far);
  const N = armPoints(SHOULDER_NEAR, near);

  const stroke = (pts: Pt[], w = INK_W) => {
    ctx.strokeStyle = ink;
    ctx.lineWidth = w;
    ctx.beginPath();
    pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.stroke();
  };
  const hand = (p: Pt) => {
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 13, 0, Math.PI * 2);
    ctx.fill();
  };

  // far side (behind the garment): arm + back leg (knee bent backward)
  stroke([F.s, F.e, F.h]);
  hand(F.h);
  const farKnee: Pt = { x: HIP.x - 34, y: 780 };
  const farAnkle: Pt = { x: HIP.x - 16, y: FOOT_Y };
  stroke([HIP, farKnee, farAnkle, { x: farAnkle.x + 52, y: FOOT_Y }]);

  // spine / neck
  stroke([NECK, HIP]);

  // near leg (knee bent forward), flat L-foot
  const nearKnee: Pt = { x: HIP.x + 48, y: 776 };
  const nearAnkle: Pt = { x: HIP.x + 30, y: FOOT_Y };
  stroke([HIP, nearKnee, nearAnkle, { x: nearAnkle.x + 58, y: FOOT_Y }]);

  // shoulders line (short, mostly hidden by garments)
  stroke([SHOULDER_FAR, SHOULDER_NEAR]);

  // flat paper garment layered over the torso
  drawGarment(ctx, look);

  // near arm over the garment
  stroke([N.s, N.e, N.h]);
  hand(N.h);

  drawAccessory(ctx, accessory, { x: N.h.x, y: N.h.y + 6 }, ink);

  return { texture: toTexture(c), farHand: F.h, nearHand: N.h };
};

/* --------------------------------------------------------- head canvas */
const HEAD_BOX = 340;
const HEAD_RES = 512;

const createHeadTexture = (look: Look, face: Face, blink: boolean, talkOpen: number, seed: string) => {
  const { c, ctx } = createCanvas(HEAD_RES, HEAD_RES);
  const k = HEAD_RES / HEAD_BOX;
  ctx.scale(k, k);
  ctx.translate(HEAD_BOX / 2, HEAD_BOX / 2 + 10);
  const { rx, ry } = HEAD;
  const ink = look.ink;

  // organic hand-drawn oval
  ctx.beginPath();
  const n = 72;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const j = 1 + (random(`${seed}-head-${i % n}`) - 0.5) * 0.014;
    const x = Math.cos(a) * rx * j;
    const y = Math.sin(a) * ry * j;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  fillInk(ctx, look.paper, ink, INK_W);

  // headwear (drawn before face so brims never cover the eyes)
  switch (look.headwear) {
    case "cap": {
      ctx.beginPath();
      ctx.moveTo(-rx - 4, -ry * 0.28);
      ctx.bezierCurveTo(-rx - 2, -ry * 1.2, rx * 0.9, -ry * 1.25, rx * 0.98, -ry * 0.32);
      ctx.closePath();
      fillInk(ctx, look.capColor, ink);
      // long curved brim pointing forward
      ctx.beginPath();
      ctx.moveTo(rx * 0.55, -ry * 0.36);
      ctx.quadraticCurveTo(rx * 1.35, -ry * 0.5, rx * 1.65, -ry * 0.24);
      ctx.quadraticCurveTo(rx * 1.2, -ry * 0.16, rx * 0.6, -ry * 0.22);
      ctx.closePath();
      fillInk(ctx, look.capColor, ink);
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.arc(-4, -ry * 1.0, 7, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case "tousled": {
      ctx.beginPath();
      ctx.moveTo(-rx - 2, -ry * 0.2);
      const spikes = 8;
      for (let i = 0; i <= spikes; i++) {
        const a = Math.PI * (1.05 + (i / spikes) * 0.8);
        const r = i % 2 === 0 ? 1.18 : 0.98;
        ctx.lineTo(Math.cos(a) * rx * r, Math.sin(a) * ry * r);
      }
      ctx.lineTo(rx * 0.7, -ry * 0.55);
      ctx.quadraticCurveTo(0, -ry * 0.62, -rx - 2, -ry * 0.2);
      ctx.closePath();
      fillInk(ctx, look.hairColor, ink);
      break;
    }
    case "neat": {
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, Math.PI * 1.02, Math.PI * 1.85);
      ctx.quadraticCurveTo(rx * 0.1, -ry * 0.62, -rx * 0.5, -ry * 0.55);
      ctx.quadraticCurveTo(-rx * 0.85, -ry * 0.4, -rx, -ry * 0.02);
      ctx.closePath();
      fillInk(ctx, look.hairColor, ink);
      break;
    }
    case "bun": {
      ctx.beginPath();
      ctx.arc(-rx * 0.55, -ry * 0.92, 30, 0, Math.PI * 2);
      fillInk(ctx, look.hairColor, ink);
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, Math.PI * 0.95, Math.PI * 1.8);
      ctx.quadraticCurveTo(0, -ry * 0.5, -rx * 0.98, ry * 0.05);
      ctx.closePath();
      fillInk(ctx, look.hairColor, ink);
      break;
    }
    case "none":
    default:
      break;
  }

  // ---- minimalist face, shifted toward the forward (right) side, no eyebrows
  const eyeY = -2;
  const eyes = [12, 52];
  ctx.fillStyle = ink;
  ctx.strokeStyle = ink;
  for (const x of eyes) {
    ctx.beginPath();
    if (blink) {
      ctx.lineWidth = 6;
      ctx.moveTo(x - 9, eyeY + 2);
      ctx.lineTo(x + 9, eyeY + 2);
      ctx.stroke();
    } else if (face === "happy") {
      ctx.lineWidth = 6;
      ctx.moveTo(x - 10, eyeY + 4);
      ctx.quadraticCurveTo(x, eyeY - 12, x + 10, eyeY + 4);
      ctx.stroke();
    } else {
      const s = face === "shocked" ? 1.25 : 1;
      ctx.ellipse(x, eyeY, 8 * s, 12 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (look.glasses) {
    ctx.lineWidth = 5;
    for (const x of eyes) {
      ctx.beginPath();
      ctx.arc(x, eyeY, 20, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(eyes[0] + 20, eyeY);
    ctx.lineTo(eyes[1] - 20, eyeY);
    ctx.moveTo(eyes[0] - 20, eyeY);
    ctx.lineTo(-rx + 6, eyeY - 6);
    ctx.stroke();
  }

  // mouth
  const mx = 34;
  const my = 50;
  ctx.lineWidth = 6;
  ctx.beginPath();
  if (talkOpen > 0) {
    ctx.ellipse(mx, my, 8, 6 + talkOpen * 6, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    switch (face) {
      case "shocked":
        ctx.ellipse(mx, my + 2, 11, 14, 0, 0, Math.PI * 2);
        ctx.stroke();
        break;
      case "happy":
        ctx.moveTo(mx - 20, my - 4);
        ctx.quadraticCurveTo(mx, my + 16, mx + 20, my - 4);
        ctx.stroke();
        break;
      case "stressed":
        ctx.moveTo(mx - 18, my + 4);
        ctx.quadraticCurveTo(mx - 9, my - 4, mx, my + 2);
        ctx.quadraticCurveTo(mx + 9, my + 8, mx + 18, my);
        ctx.stroke();
        break;
      case "idea":
      case "neutral":
      default:
        ctx.arc(mx, my, 8, 0, Math.PI * 2);
        ctx.stroke();
    }
  }

  return toTexture(c);
};

/* ------------------------------------------------- optional custom art */
const useCharacterTexture = (imageSrc?: string): THREE.Texture | null => {
  const [texture, setTexture] = React.useState<THREE.Texture | null>(null);
  React.useEffect(() => {
    if (!imageSrc) return;
    const handle = delayRender(`Loading character art ${imageSrc}`);
    let cancelled = false;
    new THREE.TextureLoader().load(
      staticFile(`characters/${imageSrc}`),
      (t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        if (!cancelled) setTexture(t);
        continueRender(handle);
      },
      undefined,
      () => continueRender(handle),
    );
    return () => {
      cancelled = true;
    };
  }, [imageSrc]);
  return texture;
};

/* -------------------------------------------------------- 3D hand props */
const HeldProp: React.FC<{ readonly kind: HandProp; readonly accent: string }> = ({ kind, accent }) => {
  switch (kind) {
    case "coffee":
      return (
        <group position={[0, -0.06, 0.05]}>
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[0.07, 0.055, 0.17, 16]} />
            <meshStandardMaterial color="#f3ece0" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.09, 0]} castShadow>
            <cylinderGeometry args={[0.075, 0.075, 0.03, 16]} />
            <meshStandardMaterial color={accent} roughness={0.8} />
          </mesh>
        </group>
      );
    case "microphone":
      return (
        <group position={[0, -0.04, 0.07]} rotation={[0, 0, 0.3]}>
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[0.035, 0.035, 0.3, 12]} />
            <meshStandardMaterial color="#2b303b" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.14, 0.14, 0.14]} />
            <meshStandardMaterial color={accent} roughness={0.75} />
          </mesh>
        </group>
      );
    case "clipboard":
      return (
        <group position={[0.06, -0.12, 0.08]} rotation={[0, 0, -0.2]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.34, 0.44, 0.03]} />
            <meshStandardMaterial color="#b98f58" roughness={0.9} />
          </mesh>
          <mesh position={[0, -0.02, 0.025]} castShadow>
            <boxGeometry args={[0.28, 0.34, 0.01]} />
            <meshStandardMaterial color="#f7f3e8" roughness={0.95} />
          </mesh>
        </group>
      );
    case "notepad":
      return (
        <group position={[0.05, -0.1, 0.08]} rotation={[0, 0, -0.14]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.24, 0.3, 0.02]} />
            <meshStandardMaterial color="#f7f3e8" roughness={0.95} />
          </mesh>
          <mesh position={[0, 0.14, 0.02]} castShadow>
            <boxGeometry args={[0.24, 0.04, 0.02]} />
            <meshStandardMaterial color={accent} roughness={0.8} />
          </mesh>
        </group>
      );
    case "camera":
      return (
        <group position={[0.1, 0.05, 0.12]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.46, 0.3, 0.26]} />
            <meshStandardMaterial color="#2b303b" roughness={0.7} />
          </mesh>
          <mesh position={[0.3, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.1, 0.1, 0.16, 16]} />
            <meshStandardMaterial color="#141820" roughness={0.6} />
          </mesh>
        </group>
      );
    case "phone":
      return (
        <group position={[0.02, -0.06, 0.07]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.13, 0.24, 0.02]} />
            <meshStandardMaterial color="#20242c" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0, 0.015]}>
            <planeGeometry args={[0.1, 0.19]} />
            <meshBasicMaterial color={accent} toneMapped={false} />
          </mesh>
        </group>
      );
    case "none":
    default:
      return null;
  }
};

/* ------------------------------------------------------ the character */
export type PaperCharacterProps = {
  readonly role?: CharacterRole;
  readonly expression?: CharacterExpression;
  /** Arm pose. Defaults to a pose derived from the expression. */
  readonly pose?: CharacterPose;
  /** Flat paper garment; defaults per role. Legacy names (suit, hoodie...) accepted. */
  readonly outfit?: Outfit | string;
  /** Canvas-drawn prop in the near hand (defaults per role when pose is holding). */
  readonly accessory?: CanvasAccessory;
  readonly position?: [number, number, number];
  readonly scale?: number;
  /** Mirror so the character faces left (default faces right). */
  readonly flipX?: boolean;
  /** Legacy: -1 mirrors the character (same as flipX). */
  readonly facing?: 1 | -1;
  readonly seed?: string;
  /** Drives the mouth + head tilt for the speaking character. */
  readonly talking?: boolean;
  /** 0-1 extra arm gesture amplitude. */
  readonly gesture?: number;
  /** Frame this character springs into the scene. Omit for always present. */
  readonly enterAt?: number;
  /** Optional PNG from public/characters/ replacing the procedural figure. */
  readonly imageSrc?: string;
  /** Override upper-arm angle in radians (0 = hanging down). left = far arm, right = near arm. */
  readonly leftArmAngle?: number;
  readonly rightArmAngle?: number;
  readonly leftProp?: HandProp;
  readonly rightProp?: HandProp;
  readonly hairStyle?: string;
  readonly skin?: string;
  readonly hairColor?: string;
  readonly outfitColor?: string;
  readonly accentColor?: string;
  readonly glasses?: boolean;
  /** Show the soft contact-shadow oval under the feet. */
  readonly contactShadow?: boolean;
  readonly children?: React.ReactNode;
};

const DEFAULT_POSE: Record<Face, CharacterPose> = {
  neutral: "idle",
  shocked: "shocked",
  idea: "thinking",
  stressed: "idle",
  happy: "idle",
};

// Plane mapping (canvas px -> local units). Feet land ~0.75 below origin.
const PLANE = 2.0;
const PLANE_CY = PLANE / 2 - 0.9;
const toLocal = (p: Pt): [number, number] => [
  ((p.x - SIZE / 2) / SIZE) * PLANE,
  PLANE_CY + ((SIZE / 2 - p.y) / SIZE) * PLANE,
];
const HEAD_LOCAL = toLocal({ x: HEAD.x, y: HEAD.y - 10 });
const HEAD_SIZE = (HEAD_BOX / SIZE) * PLANE;
const FEET_LOCAL_Y = toLocal({ x: 0, y: FOOT_Y + 6 })[1];

export const PaperCharacter: React.FC<PaperCharacterProps> = ({
  role = "founder",
  expression = "neutral",
  pose,
  outfit,
  accessory,
  position = [0, 0, 0],
  scale = 1,
  flipX,
  facing = 1,
  seed = "char",
  talking = false,
  gesture = 0,
  enterAt,
  imageSrc,
  leftArmAngle,
  rightArmAngle,
  leftProp = "none",
  rightProp = "none",
  hairStyle,
  skin,
  hairColor,
  outfitColor,
  accentColor,
  glasses,
  contactShadow = true,
  children,
}) => {
  const frame = useCurrentFrame();
  // 15fps stop-motion cadence (on twos at 30fps)
  const steppedFrame = Math.floor(frame / 2) * 2;
  const { fps } = useVideoConfig();
  const customTexture = useCharacterTexture(imageSrc);
  const face = FACE[expression];
  const dir = flipX ?? facing === -1 ? -1 : 1;

  const look: Look = useMemo(() => {
    const b = LOOKS[role];
    return {
      ...b,
      paper: skin ?? b.paper,
      outfit: outfit ? (OUTFIT_ALIASES[outfit] ?? b.outfit) : b.outfit,
      garment: outfitColor ?? b.garment,
      headwear: hairStyle ? (HAIR_ALIASES[hairStyle] ?? b.headwear) : b.headwear,
      hairColor: hairColor ?? b.hairColor,
      accent: accentColor ?? b.accent,
      glasses: glasses ?? b.glasses,
    };
  }, [role, skin, outfit, outfitColor, hairStyle, hairColor, accentColor, glasses]);

  const phase = useMemo(() => random(`${seed}-phase`) * 6.283, [seed]);

  /* ---- arms: preset + overrides + quantized gesture ---------------- */
  const resolvedPose = pose ?? DEFAULT_POSE[face];
  const preset = POSES[resolvedPose];
  const swing = Math.round(Math.sin(steppedFrame * 0.09 + phase) * 0.2 * gesture * 20) / 20;
  const far: ArmAngles =
    leftArmAngle !== undefined
      ? [-leftArmAngle + swing, -leftArmAngle - 0.25 + swing]
      : [preset.far[0] + swing, preset.far[1] + swing];
  const near: ArmAngles =
    rightArmAngle !== undefined
      ? [rightArmAngle + swing, rightArmAngle + 0.25 + swing]
      : [preset.near[0] + swing, preset.near[1] + swing];

  const isHolding = resolvedPose === "holding" || resolvedPose === "holding_prop";
  const resolvedAccessory: CanvasAccessory =
    accessory ?? (isHolding && rightProp === "none" ? look.accessory : "none");

  const body = useMemo(
    () => createBodyTexture({ look, far, near, accessory: resolvedAccessory }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [look, far[0], far[1], near[0], near[1], resolvedAccessory],
  );

  /* ---- blink + talk (stepped) -------------------------------------- */
  const blinkCycle = 72 + Math.floor(random(`${seed}-blink`) * 26);
  const blinkOffset = Math.floor(random(`${seed}-boff`) * blinkCycle);
  const blink = role !== "crowd" && (steppedFrame + blinkOffset) % blinkCycle < 4;
  const talkOpen = talking ? [1, 0.45, 0][Math.floor(steppedFrame / 4) % 3] : 0;

  const headTexture = useMemo(
    () => createHeadTexture(look, face, blink, talkOpen, seed),
    [look, face, blink, talkOpen, seed],
  );

  useEffect(() => () => body.texture.dispose(), [body]);
  useEffect(() => () => headTexture.dispose(), [headTexture]);

  /* ---- entrance (high damping, zero overshoot) --------------------- */
  const enter =
    enterAt === undefined
      ? 1
      : spring({
          frame: frame - enterAt,
          fps,
          config: { damping: 26, stiffness: 120, mass: 1 },
          durationInFrames: 34,
        });
  if (enter <= 0.001) return null;

  /* ---- stepped breathing + head tilt ------------------------------- */
  const breathe = Math.sin(steppedFrame * 0.06 + phase) * 0.01;
  const headTilt = Math.sin(steppedFrame * (talking ? 0.2 : 0.05) + phase) * (talking ? 0.05 : 0.02);

  const enterY = interpolate(enter, [0, 1], [-0.5, 0]);
  const opacity = interpolate(enter, [0, 0.6, 1], [0, 0.9, 1], { extrapolateRight: "clamp" });

  const rootProps = {
    position: [position[0], position[1] + enterY, position[2]] as [number, number, number],
    scale: [scale * dir, scale, scale] as [number, number, number],
  };

  const shadow = contactShadow ? (
    <mesh position={[0.02, FEET_LOCAL_Y, 0.08]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 0.32, 1]}>
      <circleGeometry args={[0.34, 32]} />
      <meshBasicMaterial color="#2b2118" transparent opacity={0.2 * opacity} depthWrite={false} />
    </mesh>
  ) : null;

  if (customTexture) {
    return (
      <group {...rootProps}>
        {shadow}
        <mesh castShadow position={[0, 1.2 + breathe, 0]}>
          <planeGeometry args={[1.6, 2.4]} />
          <meshStandardMaterial map={customTexture} transparent alphaTest={0.5} roughness={0.95} />
        </mesh>
        {children}
      </group>
    );
  }

  const [fhx, fhy] = toLocal(body.farHand);
  const [nhx, nhy] = toLocal(body.nearHand);

  return (
    <group {...rootProps}>
      {shadow}

      {/* body: feet stay planted, breathing scales from the feet up */}
      <group position={[0, FEET_LOCAL_Y, 0]} scale={[1, 1 + breathe, 1]}>
        <mesh castShadow position={[0, PLANE_CY - FEET_LOCAL_Y, 0]}>
          <planeGeometry args={[PLANE, PLANE]} />
          <meshStandardMaterial
            map={body.texture}
            transparent
            alphaTest={0.1}
            opacity={opacity}
            roughness={0.96}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      <group position={[fhx, fhy + breathe, -0.02]}>
        <HeldProp kind={leftProp} accent={look.accent} />
      </group>
      <group position={[nhx, nhy + breathe, 0.06]}>
        <HeldProp kind={rightProp} accent={look.accent} />
      </group>

      {/* raised head layer (z + 0.03) */}
      <group position={[HEAD_LOCAL[0], HEAD_LOCAL[1] + breathe * 1.6, 0.03]} rotation={[0, 0, headTilt]}>
        <mesh castShadow>
          <planeGeometry args={[HEAD_SIZE, HEAD_SIZE]} />
          <meshStandardMaterial
            map={headTexture}
            transparent
            alphaTest={0.1}
            opacity={opacity}
            roughness={0.96}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      {children}
    </group>
  );
};
