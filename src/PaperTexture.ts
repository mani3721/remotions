import { random } from "remotion";
import * as THREE from "three";

/**
 * Procedural paper textures built with an HTML5 canvas and wrapped in a
 * THREE.CanvasTexture.
 *
 * Everything here is deterministic: all noise comes from Remotion's seeded
 * `random()` helper, never `Math.random()`, so every render of a given frame
 * produces an identical texture.
 */

const SIZE = 512;

const makeCanvas = (): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
} => {
  const canvas = document.createElement("canvas");
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Could not acquire a 2D canvas context for paper texture");
  }

  return { canvas, ctx };
};

const finish = (canvas: HTMLCanvasElement): THREE.CanvasTexture => {
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
};

/**
 * Speckled cardstock grain: a flat base colour dusted with light and dark
 * fibres plus a few long paper fibres.
 */
export const createPaperGrainTexture = (
  baseColor: string,
  seed: string,
  grainStrength = 0.1,
): THREE.CanvasTexture => {
  const { canvas, ctx } = makeCanvas();

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, SIZE, SIZE);

  // Fine speckle.
  const specks = 5200;
  for (let i = 0; i < specks; i++) {
    const x = random(`${seed}-sx-${i}`) * SIZE;
    const y = random(`${seed}-sy-${i}`) * SIZE;
    const r = random(`${seed}-sr-${i}`) * 1.6 + 0.3;
    const dark = random(`${seed}-sd-${i}`) > 0.5;
    const alpha = random(`${seed}-sa-${i}`) * grainStrength;
    ctx.fillStyle = dark
      ? `rgba(40,34,26,${alpha})`
      : `rgba(255,255,255,${alpha * 1.4})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Longer pressed fibres.
  ctx.lineWidth = 1;
  for (let i = 0; i < 140; i++) {
    const x = random(`${seed}-fx-${i}`) * SIZE;
    const y = random(`${seed}-fy-${i}`) * SIZE;
    const len = random(`${seed}-fl-${i}`) * 26 + 8;
    const angle = random(`${seed}-fa-${i}`) * Math.PI * 2;
    ctx.strokeStyle = `rgba(90,78,60,${random(`${seed}-fo-${i}`) * 0.06})`;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len);
    ctx.stroke();
  }

  return finish(canvas);
};

/**
 * The backdrop: warm cream stock with ruled ledger grid lines and a soft
 * corner vignette baked straight into the texture.
 */
export const createLedgerTexture = (
  baseColor: string,
  seed: string,
): THREE.CanvasTexture => {
  const { canvas, ctx } = makeCanvas();

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, SIZE, SIZE);

  // Ruled ledger grid.
  const minor = SIZE / 24;
  ctx.lineWidth = 1;
  ctx.strokeStyle = "rgba(120,130,120,0.16)";
  for (let i = 1; i < 24; i++) {
    const p = i * minor;
    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(SIZE, p);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, SIZE);
    ctx.stroke();
  }

  // Heavier accounting rules every 6th line.
  ctx.lineWidth = 2;
  ctx.strokeStyle = "rgba(110,124,112,0.26)";
  for (let i = 6; i < 24; i += 6) {
    const p = i * minor;
    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(SIZE, p);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, SIZE);
    ctx.stroke();
  }

  // Paper speckle over the grid.
  for (let i = 0; i < 3000; i++) {
    const x = random(`${seed}-lx-${i}`) * SIZE;
    const y = random(`${seed}-ly-${i}`) * SIZE;
    const alpha = random(`${seed}-la-${i}`) * 0.07;
    ctx.fillStyle =
      random(`${seed}-ld-${i}`) > 0.5
        ? `rgba(60,52,40,${alpha})`
        : `rgba(255,255,255,${alpha * 1.5})`;
    ctx.fillRect(x, y, 1.4, 1.4);
  }

  // Soft lighting vignette.
  const vignette = ctx.createRadialGradient(
    SIZE * 0.42,
    SIZE * 0.38,
    SIZE * 0.1,
    SIZE * 0.5,
    SIZE * 0.5,
    SIZE * 0.78,
  );
  vignette.addColorStop(0, "rgba(255,250,236,0.35)");
  vignette.addColorStop(0.55, "rgba(255,250,236,0)");
  vignette.addColorStop(1, "rgba(86,70,48,0.30)");
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, SIZE, SIZE);

  return finish(canvas);
};
