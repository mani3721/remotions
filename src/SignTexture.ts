import { random } from "remotion";
import * as THREE from "three";

/**
 * Hand-lettered signage, whiteboard sketches and book spines drawn into
 * high-DPI canvases and wrapped as THREE.CanvasTextures.
 *
 * Deterministic: all jitter comes from Remotion's seeded `random()`.
 */

const CACHE = new Map<string, THREE.CanvasTexture>();

const makeCanvas = (w: number, h: number) => {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Could not acquire a 2D canvas context for sign texture");
  }

  return { canvas, ctx };
};

const finish = (canvas: HTMLCanvasElement): THREE.CanvasTexture => {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
};

const cached = (key: string, build: () => HTMLCanvasElement) => {
  const hit = CACHE.get(key);
  if (hit) {
    return hit;
  }

  const texture = finish(build());
  CACHE.set(key, texture);
  return texture;
};

const MARKER =
  "'Archivo Black', 'Helvetica Neue', Helvetica, Arial, sans-serif";

/** A painted shop sign: board colour, letterpress title, thin rule border. */
export const createSignTexture = (
  text: string,
  background: string,
  ink: string,
): THREE.CanvasTexture =>
  cached(`sign|${text}|${background}|${ink}`, () => {
    const w = 1024;
    const h = 256;
    const { canvas, ctx } = makeCanvas(w, h);

    ctx.fillStyle = background;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = ink;
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 8;
    ctx.strokeRect(22, 22, w - 44, h - 44);
    ctx.globalAlpha = 1;

    ctx.fillStyle = ink;
    ctx.font = `700 ${h * 0.46}px ${MARKER}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.save();
    ctx.translate(w / 2, h / 2 + 4);
    ctx.scale(1, 1.05);
    ctx.fillText(text, 0, 0);
    ctx.restore();

    // Paper speckle.
    for (let i = 0; i < 1800; i++) {
      const x = random(`${text}-sx-${i}`) * w;
      const y = random(`${text}-sy-${i}`) * h;
      const a = random(`${text}-sa-${i}`) * 0.07;
      ctx.fillStyle =
        random(`${text}-sd-${i}`) > 0.5
          ? `rgba(30,24,18,${a})`
          : `rgba(255,255,255,${a * 1.4})`;
      ctx.fillRect(x, y, 2, 2);
    }

    return canvas;
  });

/** A whiteboard with hand-drawn blue and red trend lines plus axis labels. */
export const createWhiteboardTexture = (seed = "wb"): THREE.CanvasTexture =>
  cached(`whiteboard|${seed}`, () => {
    const w = 1536;
    const h = 1024;
    const { canvas, ctx } = makeCanvas(w, h);

    ctx.fillStyle = "#f8f7f2";
    ctx.fillRect(0, 0, w, h);

    // Faint grid.
    ctx.strokeStyle = "rgba(60,70,90,0.08)";
    ctx.lineWidth = 2;
    for (let x = 0; x <= w; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }

    for (let y = 0; y <= h; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Axes.
    ctx.strokeStyle = "#3a414f";
    ctx.lineCap = "round";
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(140, 110);
    ctx.lineTo(140, h - 150);
    ctx.lineTo(w - 110, h - 150);
    ctx.stroke();

    // A marker-drawn polyline with seeded jitter so it reads hand-drawn.
    const line = (
      color: string,
      points: readonly [number, number][],
      lineSeed: string,
    ) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = 11;
      ctx.beginPath();
      points.forEach(([px, py], i) => {
        const jx = (random(`${lineSeed}-x-${i}`) - 0.5) * 10;
        const jy = (random(`${lineSeed}-y-${i}`) - 0.5) * 10;
        if (i === 0) {
          ctx.moveTo(px + jx, py + jy);
        } else {
          ctx.lineTo(px + jx, py + jy);
        }
      });
      ctx.stroke();
    };

    line(
      "#2f6fb5",
      [
        [180, 740],
        [370, 650],
        [560, 690],
        [760, 520],
        [960, 430],
        [1180, 300],
        [1390, 230],
      ],
      `${seed}-blue`,
    );

    line(
      "#c2412f",
      [
        [180, 500],
        [380, 540],
        [580, 470],
        [770, 620],
        [980, 700],
        [1190, 780],
        [1390, 840],
      ],
      `${seed}-red`,
    );

    // Legend swatches.
    ctx.fillStyle = "#2f6fb5";
    ctx.fillRect(1060, 110, 56, 22);
    ctx.fillStyle = "#c2412f";
    ctx.fillRect(1060, 162, 56, 22);
    ctx.fillStyle = "#3a414f";
    ctx.font = `700 34px ${MARKER}`;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText("GROWTH", 1140, 122);
    ctx.fillText("RATES", 1140, 174);

    ctx.font = `700 42px ${MARKER}`;
    ctx.fillText("MACRO OUTLOOK", 170, 70);

    return canvas;
  });

/**
 * The startup whiteboard: hand-drawn blue upward growth arrows, pie-chart
 * doodles, a funnel sketch and sticky notes. Deliberately loose/marker-like.
 */
export const createStartupBoardTexture = (seed = "sb"): THREE.CanvasTexture =>
  cached(`startupboard|${seed}`, () => {
    const w = 1536;
    const h = 1024;
    const { canvas, ctx } = makeCanvas(w, h);

    ctx.fillStyle = "#fbfaf6";
    ctx.fillRect(0, 0, w, h);

    // Faint grid.
    ctx.strokeStyle = "rgba(60,70,90,0.06)";
    ctx.lineWidth = 2;
    for (let x = 0; x <= w; x += 72) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }

    for (let y = 0; y <= h; y += 72) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    /* --- hand-drawn upward growth arrow (big, blue) --- */
    const arrow = (
      x0: number,
      y0: number,
      x1: number,
      y1: number,
      color: string,
      width: number,
    ) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo((x0 + x1) / 2, y0 - (y0 - y1) * 0.15, x1, y1);
      ctx.stroke();

      const ang = Math.atan2(y1 - y0, x1 - x0);
      const head = width * 4.5;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(
        x1 - Math.cos(ang - 0.45) * head,
        y1 - Math.sin(ang - 0.45) * head,
      );
      ctx.moveTo(x1, y1);
      ctx.lineTo(
        x1 - Math.cos(ang + 0.45) * head,
        y1 - Math.sin(ang + 0.45) * head,
      );
      ctx.stroke();
    };

    // Axis.
    ctx.strokeStyle = "#5a616e";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(150, 150);
    ctx.lineTo(150, 780);
    ctx.lineTo(820, 780);
    ctx.stroke();

    // Stepped bars under the growth curve.
    ctx.fillStyle = "rgba(47,111,181,0.18)";
    for (let i = 0; i < 5; i++) {
      const bh = 90 + i * 95;
      ctx.fillRect(200 + i * 120, 780 - bh, 78, bh);
    }

    arrow(195, 720, 800, 230, "#2f6fb5", 14);
    arrow(240, 790, 560, 600, "#2f6fb5", 8);

    /* --- pie chart doodle --- */
    const pcx = 1120;
    const pcy = 320;
    const pr = 150;
    const slices: readonly [number, number, string][] = [
      [-Math.PI / 2, 0.9, "#2f6fb5"],
      [-Math.PI / 2 + 0.9, 1.9, "#4ade80"],
      [-Math.PI / 2 + 2.8, 2.1, "#e3b74e"],
      [-Math.PI / 2 + 4.9, Math.PI * 2 - 4.9, "#c2412f"],
    ];
    slices.forEach(([start, span, color], i) => {
      ctx.fillStyle = `${color}55`;
      ctx.strokeStyle = color;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(pcx, pcy);
      ctx.arc(pcx, pcy, pr + random(`${seed}-pie-${i}`) * 6, start, start + span);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });

    /* --- funnel doodle --- */
    ctx.strokeStyle = "#5a616e";
    ctx.lineWidth = 6;
    for (let i = 0; i < 3; i++) {
      const top = 560 + i * 110;
      const inset = i * 58;
      ctx.beginPath();
      ctx.moveTo(1000 + inset, top);
      ctx.lineTo(1250 - inset, top);
      ctx.lineTo(1215 - inset, top + 86);
      ctx.lineTo(1035 + inset, top + 86);
      ctx.closePath();
      ctx.stroke();
    }

    /* --- sticky notes --- */
    const sticky = (
      x: number,
      y: number,
      color: string,
      label: string,
      tilt: number,
    ) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(tilt);
      ctx.fillStyle = "rgba(60,48,32,0.18)";
      ctx.fillRect(-72, -66, 150, 142);
      ctx.fillStyle = color;
      ctx.fillRect(-76, -72, 150, 142);
      ctx.fillStyle = "rgba(40,40,40,0.55)";
      ctx.font = `700 26px ${MARKER}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, -1, 0);
      ctx.restore();
    };

    sticky(900, 120, "#ffe066", "MRR", -0.08);
    sticky(1080, 760, "#9be6a8", "CAC", 0.1);
    sticky(1330, 130, "#f6a5a0", "ARR", 0.06);

    ctx.fillStyle = "#3a414f";
    ctx.font = `700 46px ${MARKER}`;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText("GROWTH PLAN", 160, 80);

    return canvas;
  });

/** A laptop screen showing a falling red chart. */
export const createScreenChartTexture = (
  seed = "screen",
  down = true,
): THREE.CanvasTexture =>
  cached(`screen|${seed}|${down}`, () => {
    const w = 1024;
    const h = 640;
    const { canvas, ctx } = makeCanvas(w, h);

    ctx.fillStyle = "#121722";
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = "rgba(255,255,255,0.07)";
    ctx.lineWidth = 2;
    for (let y = 80; y < h; y += 80) {
      ctx.beginPath();
      ctx.moveTo(60, y);
      ctx.lineTo(w - 50, y);
      ctx.stroke();
    }

    const color = down ? "#e4574a" : "#4ade80";
    ctx.strokeStyle = color;
    ctx.lineWidth = 8;
    ctx.lineCap = "round";
    ctx.beginPath();
    const n = 26;
    for (let i = 0; i < n; i++) {
      const x = 70 + (i / (n - 1)) * (w - 140);
      const trend = down ? i / (n - 1) : 1 - i / (n - 1);
      const y = 130 + trend * 340 + random(`${seed}-${i}`) * 70;
      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }

    ctx.stroke();

    // Filled candles under the line.
    ctx.fillStyle = `${color}33`;
    ctx.lineTo(w - 70, h - 60);
    ctx.lineTo(70, h - 60);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = color;
    ctx.font = `700 54px ${MARKER}`;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText(down ? "-18.4%" : "+24.1%", 70, 50);

    return canvas;
  });

/** A book spine with a small stamped title. */
export const createBookSpineTexture = (
  title: string,
  background: string,
  ink: string,
): THREE.CanvasTexture =>
  cached(`spine|${title}|${background}|${ink}`, () => {
    const w = 1024;
    const h = 192;
    const { canvas, ctx } = makeCanvas(w, h);

    ctx.fillStyle = background;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = `${ink}`;
    ctx.globalAlpha = 0.25;
    ctx.fillRect(0, 0, w, 14);
    ctx.fillRect(0, h - 14, w, 14);
    ctx.globalAlpha = 1;

    ctx.fillStyle = ink;
    ctx.font = `700 ${h * 0.46}px ${MARKER}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(title, w / 2, h / 2 + 2);

    return canvas;
  });

/** A vertical gauge/thermometer face labelled RATES. */
export const createGaugeTexture = (label = "RATES"): THREE.CanvasTexture =>
  cached(`gauge|${label}`, () => {
    const w = 320;
    const h = 1280;
    const { canvas, ctx } = makeCanvas(w, h);

    ctx.fillStyle = "#f3eee1";
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = "#3a414f";
    ctx.lineWidth = 6;
    ctx.strokeRect(14, 14, w - 28, h - 28);

    ctx.fillStyle = "#23262e";
    ctx.font = `700 60px ${MARKER}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, w / 2, 86);

    // Tick ladder.
    ctx.strokeStyle = "#5a616e";
    for (let i = 0; i < 20; i++) {
      const y = 180 + i * 52;
      const long = i % 4 === 0;
      ctx.lineWidth = long ? 6 : 3;
      ctx.beginPath();
      ctx.moveTo(w - 40, y);
      ctx.lineTo(w - (long ? 130 : 90), y);
      ctx.stroke();
    }

    // Mercury column.
    const grad = ctx.createLinearGradient(0, 1180, 0, 300);
    grad.addColorStop(0, "#e3b74e");
    grad.addColorStop(1, "#c2412f");
    ctx.fillStyle = grad;
    ctx.fillRect(58, 420, 54, 780);

    return canvas;
  });
