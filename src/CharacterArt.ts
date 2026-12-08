import { random } from "remotion";
import * as THREE from "three";

/**
 * High-DPI procedural character artwork.
 *
 * Every face, hairstyle and outfit is drawn into an HTML5 canvas and wrapped
 * in a THREE.CanvasTexture, including a crisp white die-cut cardstock border
 * around the silhouette. The textures are alpha-cut, so the planes they are
 * mapped onto cast real silhouette shadows onto the floor and backdrop.
 *
 * Everything is deterministic: the only randomness comes from Remotion's
 * seeded `random()` helper. No Math.random, no time-based drawing.
 */

/* --------------------------------------------------------------- types */
export type HairStyle =
  | "parted"
  | "afro"
  | "bangs"
  | "blondSide"
  | "bun"
  | "bald"
  | "cap";

export type BrowStyle =
  | "neutral"
  | "concerned"
  | "confident"
  | "surprised"
  | "angry";

export type MouthStyle = "closed" | "small" | "open" | "smile" | "frown";

export type OutfitStyle =
  | "suit"
  | "labcoat"
  | "sweater"
  | "shirt"
  | "vest"
  | "hoodie";

export type HeadArt = {
  readonly skin: string;
  readonly hair: string;
  readonly hairStyle: HairStyle;
  readonly glasses: boolean;
  readonly brow: BrowStyle;
  readonly mouth: MouthStyle;
  readonly blink: boolean;
  readonly beard?: boolean;
  readonly silhouette?: boolean;
};

export type TorsoArt = {
  readonly style: OutfitStyle;
  readonly base: string;
  readonly accent: string;
  readonly shirt: string;
  readonly silhouette?: boolean;
};

/* --------------------------------------------------------------- cache */
const TEXTURE_CACHE = new Map<string, THREE.CanvasTexture>();

const makeCanvas = (w: number, h: number) => {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Could not acquire a 2D canvas context for character art");
  }

  return { canvas, ctx };
};

const finish = (canvas: HTMLCanvasElement): THREE.CanvasTexture => {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
};

const cached = (
  key: string,
  build: () => HTMLCanvasElement,
): THREE.CanvasTexture => {
  const hit = TEXTURE_CACHE.get(key);
  if (hit) {
    return hit;
  }

  const texture = finish(build());
  TEXTURE_CACHE.set(key, texture);
  return texture;
};

/* ------------------------------------------------------- paint helpers */
const INK = "#23262e";
const CARD = "#ffffff";

/** Light cardstock speckle so the cutout matches the rest of the diorama. */
const speckle = (
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  seed: string,
) => {
  ctx.save();
  ctx.globalCompositeOperation = "source-atop";
  for (let i = 0; i < 1400; i++) {
    const x = random(`${seed}-px-${i}`) * w;
    const y = random(`${seed}-py-${i}`) * h;
    const a = random(`${seed}-pa-${i}`) * 0.06;
    ctx.fillStyle =
      random(`${seed}-pd-${i}`) > 0.5
        ? `rgba(40,34,26,${a})`
        : `rgba(255,255,255,${a * 1.5})`;
    ctx.fillRect(x, y, 2, 2);
  }

  ctx.restore();
};

const roundedRectPath = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) => {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
};

/* ------------------------------------------------------------ the head */
const HEAD_W = 512;
const HEAD_H = 512;
const CX = HEAD_W / 2;
const CY = 282;
const RX = 136;
const RY = 158;

const hairSilhouette = (
  ctx: CanvasRenderingContext2D,
  style: HairStyle,
): void => {
  switch (style) {
    case "afro":
      ctx.beginPath();
      ctx.ellipse(CX, CY - 56, RX + 58, RY * 0.86, 0, 0, Math.PI * 2);
      ctx.closePath();
      break;
    case "bun":
      ctx.beginPath();
      ctx.ellipse(CX, CY - 44, RX + 16, RY * 0.78, 0, 0, Math.PI * 2);
      ctx.closePath();
      ctx.moveTo(CX + 60, CY - RY - 34);
      ctx.arc(CX, CY - RY - 42, 54, 0, Math.PI * 2);
      break;
    case "cap":
      ctx.beginPath();
      ctx.ellipse(CX, CY - 56, RX + 14, RY * 0.6, 0, Math.PI, Math.PI * 2);
      ctx.lineTo(CX + RX + 92, CY - 68);
      ctx.lineTo(CX + RX + 92, CY - 36);
      ctx.lineTo(CX - RX - 14, CY - 36);
      ctx.closePath();
      break;
    case "bangs":
      ctx.beginPath();
      ctx.ellipse(CX, CY - 34, RX + 20, RY * 0.9, 0, Math.PI, Math.PI * 2);
      ctx.lineTo(CX + RX + 20, CY + 64);
      ctx.quadraticCurveTo(CX + RX + 4, CY - 56, CX, CY - 72);
      ctx.quadraticCurveTo(CX - RX - 4, CY - 56, CX - RX - 20, CY + 64);
      ctx.closePath();
      break;
    case "blondSide":
      ctx.beginPath();
      ctx.ellipse(CX, CY - 46, RX + 12, RY * 0.74, 0, Math.PI, Math.PI * 2);
      ctx.quadraticCurveTo(CX + RX + 36, CY - 30, CX + RX + 6, CY + 24);
      ctx.quadraticCurveTo(CX + 36, CY - 96, CX - 56, CY - 88);
      ctx.quadraticCurveTo(CX - RX - 10, CY - 72, CX - RX - 12, CY + 10);
      ctx.closePath();
      break;
    case "bald": {
      // A thin horseshoe of side hair hugging the temples. It must stay well
      // above the eye line (CY - 20) and away from the cheeks, otherwise it
      // reads as two black ovals smeared over the face.
      for (const side of [-1, 1] as const) {
        ctx.beginPath();
        ctx.ellipse(
          CX + side * (RX - 12),
          CY - 78,
          22,
          46,
          side * 0.18,
          0,
          Math.PI * 2,
        );
        ctx.closePath();
      }

      break;
    }
    case "parted":
    default:
      ctx.beginPath();
      ctx.ellipse(CX, CY - 48, RX + 14, RY * 0.8, 0, Math.PI, Math.PI * 2);
      ctx.quadraticCurveTo(CX + RX + 22, CY - 10, CX + RX + 2, CY + 36);
      ctx.lineTo(CX + RX - 18, CY + 30);
      ctx.quadraticCurveTo(CX + 40, CY - 102, CX - 70, CY - 84);
      ctx.quadraticCurveTo(CX - RX - 12, CY - 60, CX - RX - 6, CY + 36);
      ctx.lineTo(CX - RX - 20, CY + 30);
      ctx.closePath();
      break;
  }
};

const headSilhouette = (ctx: CanvasRenderingContext2D) => {
  ctx.beginPath();
  ctx.ellipse(CX, CY, RX, RY, 0, 0, Math.PI * 2);
  ctx.closePath();
  // Neck stub so the head reads as connected to the torso.
  ctx.rect(CX - 44, CY + RY - 30, 88, 92);
};

const drawBrows = (ctx: CanvasRenderingContext2D, brow: BrowStyle) => {
  const y = CY - 76;
  const dx = 58;
  ctx.strokeStyle = INK;
  ctx.lineCap = "round";
  // Thin, clean brows — heavy strokes read as black smears at scene scale.
  ctx.lineWidth = 5;

  const browLine = (side: -1 | 1) => {
    const x = CX + side * dx;
    ctx.beginPath();
    switch (brow) {
      case "concerned":
        ctx.moveTo(x - side * 30, y + 14);
        ctx.lineTo(x + side * 30, y - 2);
        break;
      case "confident":
        ctx.moveTo(x - side * 30, y - 4);
        ctx.lineTo(x + side * 30, y + 14);
        break;
      case "surprised":
        ctx.moveTo(x - side * 30, y - 16);
        ctx.quadraticCurveTo(x, y - 32, x + side * 30, y - 14);
        break;
      case "angry":
        ctx.moveTo(x - side * 32, y - 10);
        ctx.lineTo(x + side * 28, y + 18);
        break;
      case "neutral":
      default:
        ctx.moveTo(x - side * 30, y + 2);
        ctx.quadraticCurveTo(x, y - 10, x + side * 30, y + 2);
        break;
    }

    ctx.stroke();
  };

  browLine(-1);
  browLine(1);
};

const drawEyes = (ctx: CanvasRenderingContext2D, blink: boolean) => {
  const y = CY - 20;
  const dx = 58;
  ctx.fillStyle = INK;
  ctx.strokeStyle = INK;
  ctx.lineCap = "round";

  for (const side of [-1, 1] as const) {
    const x = CX + side * dx;
    if (blink) {
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(x - 8, y);
      ctx.quadraticCurveTo(x, y + 4, x + 8, y);
      ctx.stroke();
      continue;
    }

    // Eye socket: a neat white oval.
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.ellipse(x, y, 11, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // Crisp, proportional pupil — 2.5px radius on a 512px canvas.
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(x, y, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Tiny catch-light so the eye doesn't read as a flat dot.
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    ctx.beginPath();
    ctx.arc(x + 1.5, y - 1.5, 1.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = INK;
  }
};

const drawMouth = (ctx: CanvasRenderingContext2D, mouth: MouthStyle) => {
  const y = CY + 78;
  ctx.strokeStyle = INK;
  ctx.fillStyle = INK;
  ctx.lineCap = "round";
  ctx.lineWidth = 7;

  switch (mouth) {
    case "open": {
      // An outlined open mouth, not a solid black oval.
      ctx.fillStyle = "#8c4a44";
      ctx.beginPath();
      ctx.ellipse(CX, y + 4, 22, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.fillStyle = "#e2938a";
      ctx.beginPath();
      ctx.ellipse(CX, y + 11, 11, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case "small": {
      ctx.fillStyle = "#8c4a44";
      ctx.beginPath();
      ctx.ellipse(CX, y + 2, 12, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.stroke();
      break;
    }

    case "smile":
      ctx.beginPath();
      ctx.moveTo(CX - 38, y - 8);
      ctx.quadraticCurveTo(CX, y + 32, CX + 38, y - 8);
      ctx.stroke();
      break;
    case "frown":
      ctx.beginPath();
      ctx.moveTo(CX - 34, y + 14);
      ctx.quadraticCurveTo(CX, y - 14, CX + 34, y + 14);
      ctx.stroke();
      break;
    case "closed":
    default:
      ctx.beginPath();
      ctx.moveTo(CX - 30, y);
      ctx.quadraticCurveTo(CX, y + 10, CX + 30, y);
      ctx.stroke();
      break;
  }
};

const drawGlasses = (ctx: CanvasRenderingContext2D) => {
  const y = CY - 20;
  const dx = 58;
  ctx.strokeStyle = "#2b2f38";
  ctx.lineWidth = 7;

  for (const side of [-1, 1] as const) {
    const x = CX + side * dx;
    roundedRectPath(ctx, x - 44, y - 34, 88, 68, 24);
    ctx.stroke();
  }

  ctx.beginPath();
  ctx.moveTo(CX - 14, y - 6);
  ctx.lineTo(CX + 14, y - 6);
  ctx.stroke();
  // Temples running back to the ears.
  ctx.beginPath();
  ctx.moveTo(CX - dx - 44, y - 12);
  ctx.lineTo(CX - RX - 4, y - 22);
  ctx.moveTo(CX + dx + 44, y - 12);
  ctx.lineTo(CX + RX + 4, y - 22);
  ctx.stroke();
};

/** A full head cutout: white die-cut border, skin, hair, face, glasses. */
export const createHeadTexture = (
  art: HeadArt,
  seed: string,
): THREE.CanvasTexture => {
  const key = `head|${seed}|${art.skin}|${art.hair}|${art.hairStyle}|${art.glasses}|${art.brow}|${art.mouth}|${art.blink}|${art.beard}|${art.silhouette}`;

  return cached(key, () => {
    const { canvas, ctx } = makeCanvas(HEAD_W, HEAD_H);

    /* 1 — white cardstock die-cut border around the whole silhouette. */
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.strokeStyle = CARD;
    ctx.fillStyle = CARD;
    ctx.lineWidth = 30;

    headSilhouette(ctx);
    ctx.fill();
    ctx.stroke();
    hairSilhouette(ctx, art.hairStyle);
    ctx.fill();
    ctx.stroke();

    if (art.silhouette) {
      // Crowd extras: a flat tonal cutout inside the same white border.
      ctx.fillStyle = art.skin;
      headSilhouette(ctx);
      ctx.fill();
      hairSilhouette(ctx, art.hairStyle);
      ctx.fill();
      speckle(ctx, HEAD_W, HEAD_H, `${seed}-sil`);
      return canvas;
    }

    /* 2 — skin. */
    ctx.fillStyle = art.skin;
    headSilhouette(ctx);
    ctx.fill();

    // Ears.
    for (const side of [-1, 1] as const) {
      ctx.beginPath();
      ctx.ellipse(CX + side * (RX - 2), CY + 8, 20, 30, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Soft shading down the shadow side of the face.
    const shade = ctx.createLinearGradient(CX - RX, 0, CX + RX, 0);
    shade.addColorStop(0, "rgba(255,255,255,0.18)");
    shade.addColorStop(0.55, "rgba(0,0,0,0)");
    shade.addColorStop(1, "rgba(70,45,28,0.16)");
    ctx.save();
    headSilhouette(ctx);
    ctx.clip();
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, HEAD_W, HEAD_H);
    ctx.restore();

    /* 3 — hair on top of the skin. */
    ctx.fillStyle = art.hair;
    hairSilhouette(ctx, art.hairStyle);
    ctx.fill();

    if (art.hairStyle === "cap") {
      ctx.fillStyle = "rgba(255,255,255,0.22)";
      ctx.beginPath();
      ctx.ellipse(CX - 30, CY - 96, 36, 18, -0.4, 0, Math.PI * 2);
      ctx.fill();
    }

    if (art.beard) {
      // A neat, thin chin strap that follows the jaw instead of a filled blob
      // across the lower face. Drawn as a stroke so it stays crisp.
      ctx.save();
      headSilhouette(ctx);
      ctx.clip();
      ctx.strokeStyle = art.hair;
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.lineWidth = 16;
      ctx.beginPath();
      ctx.moveTo(CX - RX * 0.9, CY + 18);
      ctx.quadraticCurveTo(CX - RX * 0.74, CY + 112, CX, CY + 122);
      ctx.quadraticCurveTo(CX + RX * 0.74, CY + 112, CX + RX * 0.9, CY + 18);
      ctx.stroke();
      // Small goatee patch under the lip.
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.moveTo(CX - 26, CY + 104);
      ctx.quadraticCurveTo(CX, CY + 118, CX + 26, CY + 104);
      ctx.stroke();
      // Thin mustache above the upper lip.
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(CX - 46, CY + 54);
      ctx.quadraticCurveTo(CX, CY + 66, CX + 46, CY + 54);
      ctx.stroke();
      ctx.restore();
    }

    /* 4 — features. */
    drawBrows(ctx, art.brow);
    drawEyes(ctx, art.blink);

    // Nose: a subtle thin line, never a dark wedge.
    ctx.strokeStyle = "rgba(120,80,56,0.6)";
    ctx.lineCap = "round";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(CX - 1, CY + 16);
    ctx.quadraticCurveTo(CX + 11, CY + 36, CX - 5, CY + 38);
    ctx.stroke();

    // Cheeks.
    ctx.fillStyle = "rgba(208,118,104,0.22)";
    for (const side of [-1, 1] as const) {
      ctx.beginPath();
      ctx.ellipse(CX + side * 86, CY + 44, 28, 18, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    drawMouth(ctx, art.mouth);

    if (art.glasses) {
      drawGlasses(ctx);
    }

    speckle(ctx, HEAD_W, HEAD_H, `${seed}-head`);
    return canvas;
  });
};

/* ----------------------------------------------------------- the torso */
const T_W = 512;
const T_H = 640;

const torsoSilhouette = (ctx: CanvasRenderingContext2D) => {
  // A rounded pill body, slightly wider at the shoulders.
  ctx.beginPath();
  ctx.moveTo(140, 92);
  ctx.quadraticCurveTo(256, 24, 372, 92);
  ctx.quadraticCurveTo(438, 150, 430, 420);
  ctx.quadraticCurveTo(422, 596, 256, 600);
  ctx.quadraticCurveTo(90, 596, 82, 420);
  ctx.quadraticCurveTo(74, 150, 140, 92);
  ctx.closePath();
};

export const createTorsoTexture = (
  art: TorsoArt,
  seed: string,
): THREE.CanvasTexture => {
  const key = `torso|${seed}|${art.style}|${art.base}|${art.accent}|${art.shirt}|${art.silhouette}`;

  return cached(key, () => {
    const { canvas, ctx } = makeCanvas(T_W, T_H);

    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    /* white die-cut border */
    ctx.strokeStyle = CARD;
    ctx.fillStyle = CARD;
    ctx.lineWidth = 34;
    torsoSilhouette(ctx);
    ctx.fill();
    ctx.stroke();

    /* garment base */
    ctx.fillStyle = art.silhouette ? art.base : art.base;
    torsoSilhouette(ctx);
    ctx.fill();

    if (art.silhouette) {
      speckle(ctx, T_W, T_H, `${seed}-silbody`);
      return canvas;
    }

    ctx.save();
    torsoSilhouette(ctx);
    ctx.clip();

    const shirtV = () => {
      ctx.fillStyle = art.shirt;
      ctx.beginPath();
      ctx.moveTo(182, 72);
      ctx.lineTo(330, 72);
      ctx.lineTo(300, 300);
      ctx.lineTo(256, 360);
      ctx.lineTo(212, 300);
      ctx.closePath();
      ctx.fill();
    };

    const lapels = (color: string) => {
      ctx.fillStyle = color;
      for (const side of [-1, 1] as const) {
        ctx.beginPath();
        ctx.moveTo(256 + side * 10, 70);
        ctx.lineTo(256 + side * 108, 74);
        ctx.lineTo(256 + side * 72, 300);
        ctx.lineTo(256 + side * 16, 236);
        ctx.closePath();
        ctx.fill();
      }
    };

    const tie = () => {
      ctx.fillStyle = art.accent;
      ctx.beginPath();
      ctx.moveTo(256, 96);
      ctx.lineTo(284, 132);
      ctx.lineTo(256, 160);
      ctx.lineTo(228, 132);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(256, 160);
      ctx.lineTo(290, 236);
      ctx.lineTo(256, 348);
      ctx.lineTo(222, 236);
      ctx.closePath();
      ctx.fill();
      // Diagonal tie stripes.
      ctx.save();
      ctx.clip();
      ctx.strokeStyle = "rgba(255,255,255,0.3)";
      ctx.lineWidth = 9;
      for (let i = -2; i < 8; i++) {
        ctx.beginPath();
        ctx.moveTo(200, 150 + i * 34);
        ctx.lineTo(320, 110 + i * 34);
        ctx.stroke();
      }

      ctx.restore();
    };

    const buttons = (color: string, from: number, count: number) => {
      ctx.fillStyle = color;
      for (let i = 0; i < count; i++) {
        ctx.beginPath();
        ctx.arc(256, from + i * 76, 9, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const pocket = (x: number, y: number, w: number, h: number) => {
      ctx.strokeStyle = "rgba(35,38,46,0.35)";
      ctx.lineWidth = 6;
      roundedRectPath(ctx, x, y, w, h, 8);
      ctx.stroke();
    };

    switch (art.style) {
      case "suit":
        shirtV();
        lapels(art.base);
        tie();
        pocket(316, 296, 84, 52);
        break;
      case "labcoat":
        shirtV();
        ctx.fillStyle = "rgba(35,38,46,0.12)";
        ctx.fillRect(248, 70, 16, 530);
        buttons("#c8c4ba", 300, 4);
        pocket(300, 380, 96, 76);
        pocket(118, 380, 96, 76);
        // Pens in the chest pocket.
        ctx.fillStyle = art.accent;
        ctx.fillRect(316, 352, 12, 48);
        ctx.fillStyle = "#c2412f";
        ctx.fillRect(338, 352, 12, 48);
        break;
      case "sweater":
        ctx.fillStyle = art.accent;
        ctx.fillRect(74, 300, 370, 54);
        ctx.fillStyle = "rgba(255,255,255,0.16)";
        ctx.fillRect(74, 420, 370, 18);
        ctx.strokeStyle = "rgba(0,0,0,0.16)";
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(190, 76);
        ctx.quadraticCurveTo(256, 134, 322, 76);
        ctx.stroke();
        // Ribbed hem.
        ctx.strokeStyle = "rgba(0,0,0,0.12)";
        ctx.lineWidth = 5;
        for (let i = 0; i < 9; i++) {
          ctx.beginPath();
          ctx.moveTo(110 + i * 36, 540);
          ctx.lineTo(110 + i * 36, 596);
          ctx.stroke();
        }

        break;
      case "vest":
        shirtV();
        ctx.fillStyle = art.accent;
        for (const side of [-1, 1] as const) {
          ctx.beginPath();
          ctx.moveTo(256 + side * 24, 150);
          ctx.lineTo(256 + side * 180, 110);
          ctx.lineTo(256 + side * 180, 580);
          ctx.lineTo(256 + side * 22, 580);
          ctx.closePath();
          ctx.fill();
        }

        buttons("#3a3f4a", 330, 3);
        break;
      case "hoodie":
        ctx.fillStyle = "rgba(0,0,0,0.18)";
        ctx.beginPath();
        ctx.ellipse(256, 110, 128, 64, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = art.accent;
        ctx.lineWidth = 12;
        ctx.beginPath();
        ctx.moveTo(214, 150);
        ctx.lineTo(220, 268);
        ctx.moveTo(298, 150);
        ctx.lineTo(292, 268);
        ctx.stroke();
        pocket(150, 430, 212, 108);
        break;
      case "shirt":
      default:
        ctx.fillStyle = "rgba(255,255,255,0.9)";
        for (const side of [-1, 1] as const) {
          ctx.beginPath();
          ctx.moveTo(256, 80);
          ctx.lineTo(256 + side * 92, 70);
          ctx.lineTo(256 + side * 30, 186);
          ctx.closePath();
          ctx.fill();
        }

        ctx.fillStyle = art.accent;
        ctx.fillRect(248, 150, 16, 420);
        buttons("rgba(35,38,46,0.5)", 230, 5);
        pocket(306, 250, 84, 64);
        break;
    }

    // Fabric shading: light from the upper-left, shadow at the lower-right.
    const grad = ctx.createLinearGradient(80, 40, 440, 600);
    grad.addColorStop(0, "rgba(255,255,255,0.16)");
    grad.addColorStop(0.5, "rgba(0,0,0,0)");
    grad.addColorStop(1, "rgba(28,22,14,0.22)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, T_W, T_H);

    ctx.restore();

    speckle(ctx, T_W, T_H, `${seed}-body`);
    return canvas;
  });
};

/* ----------------------------------------------------------- the full body */

export type BodyArt = {
  readonly skin: string;
  readonly hair: string;
  readonly base: string;
  readonly accent: string;
  readonly shirt: string;
  readonly trouser: string;
  readonly beard: boolean;
  readonly silhouette: boolean;
};

const BODY_W = 1024;
const BODY_H = 1024;
const BCX = BODY_W / 2;

const HEAD_R = 110;
const HEAD_CY = 170;

const bodySilhouette = (ctx: CanvasRenderingContext2D) => {
  ctx.beginPath();
  ctx.ellipse(BCX, HEAD_CY, HEAD_R, HEAD_R * 1.05, 0, 0, Math.PI * 2);
  ctx.rect(BCX - 20, HEAD_CY + HEAD_R - 8, 40, 30);
  ctx.moveTo(BCX - 85, HEAD_CY + HEAD_R + 20);
  ctx.quadraticCurveTo(BCX - 105, HEAD_CY + HEAD_R + 60, BCX - 95, HEAD_CY + HEAD_R + 130);
  ctx.quadraticCurveTo(BCX - 80, HEAD_CY + HEAD_R + 230, BCX, HEAD_CY + HEAD_R + 240);
  ctx.quadraticCurveTo(BCX + 80, HEAD_CY + HEAD_R + 230, BCX + 95, HEAD_CY + HEAD_R + 130);
  ctx.quadraticCurveTo(BCX + 105, HEAD_CY + HEAD_R + 60, BCX + 85, HEAD_CY + HEAD_R + 20);
  ctx.closePath();
  ctx.moveTo(BCX - 85, HEAD_CY + HEAD_R + 50);
  ctx.lineTo(BCX - 150, HEAD_CY + HEAD_R + 140);
  ctx.lineTo(BCX - 130, HEAD_CY + HEAD_R + 170);
  ctx.lineTo(BCX - 85, HEAD_CY + HEAD_R + 60);
  ctx.closePath();
  ctx.moveTo(BCX + 85, HEAD_CY + HEAD_R + 50);
  ctx.lineTo(BCX + 150, HEAD_CY + HEAD_R + 140);
  ctx.lineTo(BCX + 130, HEAD_CY + HEAD_R + 170);
  ctx.lineTo(BCX + 85, HEAD_CY + HEAD_R + 60);
  ctx.closePath();
  ctx.moveTo(BCX - 34, HEAD_CY + HEAD_R + 240);
  ctx.lineTo(BCX - 62, HEAD_CY + HEAD_R + 420);
  ctx.lineTo(BCX - 42, HEAD_CY + HEAD_R + 450);
  ctx.lineTo(BCX - 34, HEAD_CY + HEAD_R + 260);
  ctx.closePath();
  ctx.moveTo(BCX + 34, HEAD_CY + HEAD_R + 240);
  ctx.lineTo(BCX + 62, HEAD_CY + HEAD_R + 420);
  ctx.lineTo(BCX + 42, HEAD_CY + HEAD_R + 450);
  ctx.lineTo(BCX + 34, HEAD_CY + HEAD_R + 260);
  ctx.closePath();
};

const drawInkLimb = (
  ctx: CanvasRenderingContext2D,
  fromX: number,
  fromY: number,
  cpX: number,
  cpY: number,
  toX: number,
  toY: number,
  width = 4,
) => {
  ctx.strokeStyle = "#1e1e1e";
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(fromX, fromY);
  ctx.quadraticCurveTo(cpX, cpY, toX, toY);
  ctx.stroke();
};

const drawStraightLimb = (
  ctx: CanvasRenderingContext2D,
  fromX: number,
  fromY: number,
  toX: number,
  toY: number,
  width = 4,
) => {
  ctx.strokeStyle = "#1e1e1e";
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(fromX, fromY);
  ctx.lineTo(toX, toY);
  ctx.stroke();
};

const drawHand = (ctx: CanvasRenderingContext2D, x: number, y: number, skin: string) => {
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.arc(x, y, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#1e1e1e";
  ctx.lineWidth = 2;
  ctx.stroke();
};

const drawShoe = (ctx: CanvasRenderingContext2D, x: number, y: number, side: -1 | 1) => {
  ctx.fillStyle = "#20242c";
  ctx.beginPath();
  ctx.moveTo(x - 12 * side, y);
  ctx.lineTo(x + 4 * side, y);
  ctx.lineTo(x + 6 * side, y + 10);
  ctx.lineTo(x - 10 * side, y + 10);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#1e1e1e";
  ctx.lineWidth = 2;
  ctx.stroke();
};

export const createBodyTexture = (
  art: BodyArt,
  seed: string,
): THREE.CanvasTexture => {
  const key = `body|${seed}|${art.skin}|${art.hair}|${art.base}|${art.accent}|${art.shirt}|${art.trouser}|${art.beard}|${art.silhouette}`;

  return cached(key, () => {
    const { canvas, ctx } = makeCanvas(BODY_W, BODY_H);

    /* 1 — white cardstock die-cut border around the full silhouette. */
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.strokeStyle = "#ffffff";
    ctx.fillStyle = "#ffffff";
    ctx.lineWidth = 30;
    bodySilhouette(ctx);
    ctx.fill();
    ctx.stroke();

    if (art.silhouette) {
      ctx.fillStyle = art.base;
      bodySilhouette(ctx);
      ctx.fill();
      speckle(ctx, BODY_W, BODY_H, `${seed}-sil`);
      return canvas;
    }

    /* 2 — torso fill. */
    ctx.fillStyle = art.base;
    ctx.beginPath();
    ctx.moveTo(BCX - 85, HEAD_CY + HEAD_R + 20);
    ctx.quadraticCurveTo(BCX - 105, HEAD_CY + HEAD_R + 60, BCX - 95, HEAD_CY + HEAD_R + 130);
    ctx.quadraticCurveTo(BCX - 80, HEAD_CY + HEAD_R + 230, BCX, HEAD_CY + HEAD_R + 240);
    ctx.quadraticCurveTo(BCX + 80, HEAD_CY + HEAD_R + 230, BCX + 95, HEAD_CY + HEAD_R + 130);
    ctx.quadraticCurveTo(BCX + 105, HEAD_CY + HEAD_R + 60, BCX + 85, HEAD_CY + HEAD_R + 20);
    ctx.closePath();
    ctx.fill();

    /* 3 — shirt detail. */
    ctx.fillStyle = art.shirt;
    ctx.beginPath();
    ctx.moveTo(BCX - 55, HEAD_CY + HEAD_R + 55);
    ctx.lineTo(BCX + 55, HEAD_CY + HEAD_R + 55);
    ctx.lineTo(BCX + 40, HEAD_CY + HEAD_R + 150);
    ctx.lineTo(BCX, HEAD_CY + HEAD_R + 170);
    ctx.lineTo(BCX - 40, HEAD_CY + HEAD_R + 150);
    ctx.closePath();
    ctx.fill();

    /* 4 — thin ink arms (quadratic Bezier). */
    const shoulderLY = HEAD_CY + HEAD_R + 50;
    const shoulderRY = shoulderLY;
    drawInkLimb(ctx, BCX - 85, shoulderLY, BCX - 130, HEAD_CY + HEAD_R + 90, BCX - 150, HEAD_CY + HEAD_R + 140, 4);
    drawInkLimb(ctx, BCX + 85, shoulderRY, BCX + 130, HEAD_CY + HEAD_R + 90, BCX + 150, HEAD_CY + HEAD_R + 140, 4);
    drawHand(ctx, BCX - 150, HEAD_CY + HEAD_R + 140, art.skin);
    drawHand(ctx, BCX + 150, HEAD_CY + HEAD_R + 140, art.skin);

    /* 5 — straight thin ink legs. */
    const hipY = HEAD_CY + HEAD_R + 240;
    drawStraightLimb(ctx, BCX - 30, hipY, BCX - 56, HEAD_CY + HEAD_R + 400, 4);
    drawStraightLimb(ctx, BCX + 30, hipY, BCX + 56, HEAD_CY + HEAD_R + 400, 4);
    drawShoe(ctx, BCX - 56, HEAD_CY + HEAD_R + 410, -1);
    drawShoe(ctx, BCX + 56, HEAD_CY + HEAD_R + 410, 1);

    /* 6 — trouser fill inside the leg strokes. */
    ctx.fillStyle = art.trouser;
    ctx.beginPath();
    ctx.moveTo(BCX - 30, hipY);
    ctx.lineTo(BCX - 56, HEAD_CY + HEAD_R + 400);
    ctx.lineTo(BCX - 44, HEAD_CY + HEAD_R + 420);
    ctx.lineTo(BCX - 24, HEAD_CY + HEAD_R + 260);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(BCX + 30, hipY);
    ctx.lineTo(BCX + 56, HEAD_CY + HEAD_R + 400);
    ctx.lineTo(BCX + 44, HEAD_CY + HEAD_R + 420);
    ctx.lineTo(BCX + 24, HEAD_CY + HEAD_R + 260);
    ctx.closePath();
    ctx.fill();

    /* 7 — subtle fabric shading on torso. */
    const grad = ctx.createLinearGradient(
      BCX - 90,
      HEAD_CY + HEAD_R + 20,
      BCX + 90,
      HEAD_CY + HEAD_R + 240,
    );
    grad.addColorStop(0, "rgba(255,255,255,0.12)");
    grad.addColorStop(0.5, "rgba(0,0,0,0)");
    grad.addColorStop(1, "rgba(28,22,14,0.18)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(BCX - 85, HEAD_CY + HEAD_R + 20);
    ctx.quadraticCurveTo(BCX - 105, HEAD_CY + HEAD_R + 60, BCX - 95, HEAD_CY + HEAD_R + 130);
    ctx.quadraticCurveTo(BCX - 80, HEAD_CY + HEAD_R + 230, BCX, HEAD_CY + HEAD_R + 240);
    ctx.quadraticCurveTo(BCX + 80, HEAD_CY + HEAD_R + 230, BCX + 95, HEAD_CY + HEAD_R + 130);
    ctx.quadraticCurveTo(BCX + 105, HEAD_CY + HEAD_R + 60, BCX + 85, HEAD_CY + HEAD_R + 20);
    ctx.closePath();
    ctx.fill();

    speckle(ctx, BODY_W, BODY_H, `${seed}-body`);
    return canvas;
  });
};

/** World-space aspect of the generated cutouts. */
export const HEAD_ASPECT = HEAD_W / HEAD_H;
export const TORSO_ASPECT = T_W / T_H;
export const BODY_ASPECT = BODY_W / BODY_H;
