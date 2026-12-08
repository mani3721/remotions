import React, { useId } from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/PatrickHand";

/**
 * "Paper Billion" explainer character: wide oval head, pill-shaped torso, thin stick legs,
 * one curved line arm holding a handwritten-label prop.
 *
 * Local origin (0,0) = ground between the feet. Head centre sits at y ≈ -356, torso pill spans y -300 … -110.
 * Render inside an <svg>; position with x / y (feet) / scale. Animation is 15fps stop-motion (breathing, blinks).
 */
const { fontFamily: HAND } = loadFont();
export const PB_HAND_FONT = HAND;

export const PB = {
  ink: "#1c1714",
  skinHi: "#fde6cc",
  skinLo: "#e3b589",
  hairBrown: "#6b4423",
  hairCharcoal: "#26211d",
  teal: "#169c9c",
  purple: "#6b3fa0",
  coke: "#d32f2f",
  pepsi: "#2563eb",
} as const;

/** Where the shoulders sit in local units (x is mirrored by `dir`). Useful for attaching extra arms. */
export const PB_SHOULDER = { x: 70, y: -262 } as const;
export const PB_HEAD_CENTER_Y = -356;

export type PBOutfit = "hoodie" | "suit" | "cardigan" | "zip" | "turtleneck" | "robe" | "vest" | "sweater";
export type PBHairStyle = "cap" | "sideswept" | "curly" | "parted" | "messy" | "sweptback" | "none";
export type PBSide = "coke" | "pepsi" | "neutral";
export type PBPropKind = "folder" | "box" | "ledger";

export type PaperBillionCharProps = {
  x?: number;
  y?: number;
  scale?: number;
  /** 1 = faces/holds toward the right, -1 = mirrored placement (text is never mirrored). */
  dir?: 1 | -1;
  outfit?: PBOutfit;
  /** Colours the tie + lapel pin: red for Coke, blue for Pepsi. */
  side?: PBSide;
  hair?: "brown" | "charcoal";
  mustache?: boolean;
  glasses?: boolean;
  /** Handwritten marker label on the held prop, e.g. "5 YEARS", "1923", "$93.9B", "NEW COKE". */
  propLabel?: string;
  propKind?: PBPropKind;
  propColor?: string;
  /** Optional overrides (all backwards compatible). */
  hairColor?: string;
  hairStyle?: PBHairStyle;
  /** Main garment colour (jacket / cardigan / robe...). */
  topColor?: string;
  tieColor?: string;
  /** Small circular lapel pin colour. Suit always shows one; other outfits only when set. */
  pinColor?: string;
  /** Solid hard hat colour (hides hair). */
  hardHat?: string;
  /** Draw the line arms. Turn off when the scene animates its own arms. */
  arms?: boolean;
  /** Walk cycle: swinging legs, lifted feet, body bob (15fps stepped). */
  walk?: boolean;
  /** Speaking: stepped open/close mouth and small head nod. */
  talking?: boolean;
  shadow?: boolean;
  seed?: number;
  /** Frame at which the character springs in (damping 26, stiffness 120). Omit for always present. */
  enterDelay?: number;
};

const TORSO =
  "M-78,-236 Q-78,-300 -16,-300 H16 Q78,-300 78,-236 V-138 Q78,-110 50,-110 Q0,-102 -50,-110 Q-78,-110 -78,-138 Z";

const Prop: React.FC<{ kind: PBPropKind; color: string; label: string }> = ({ kind, color, label }) => {
  const fs = Math.min(38, 216 / Math.max(1, label.length));
  const ink = PB.ink;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {kind === "folder" && (
        <>
          <path d="M-62,-48 V-56 Q-62,-62 -56,-62 H-22 L-12,-48 Z" fill={color} stroke={ink} strokeWidth={4.5} />
          <rect x={-62} y={-48} width={124} height={96} rx={8} fill={color} stroke={ink} strokeWidth={4.5} />
          <rect x={-58} y={-44} width={116} height={14} rx={5} fill="rgba(255,255,255,0.2)" />
          <path d="M-58,30 H58 V42 Q58,44 54,44 H-54 Q-58,44 -58,40 Z" fill="rgba(0,0,0,0.14)" />
        </>
      )}
      {kind === "ledger" && (
        <>
          <rect x={-62} y={-48} width={124} height={96} rx={6} fill={color} stroke={ink} strokeWidth={4.5} />
          <rect x={-62} y={-48} width={16} height={96} rx={4} fill="rgba(0,0,0,0.28)" stroke={ink} strokeWidth={4} />
          <path d="M-62,-48 h30 v14 h-30 M-62,34 h30 v14 h-30" fill="none" stroke={ink} strokeWidth={3} opacity={0.5} />
          <rect x={-56} y={46} width={112} height={4} fill="#f4ecd0" stroke={ink} strokeWidth={2.5} />
        </>
      )}
      {kind === "box" && (
        <>
          <rect x={-60} y={-36} width={120} height={84} rx={5} fill={color} stroke={ink} strokeWidth={4.5} />
          <rect x={-66} y={-52} width={132} height={22} rx={5} fill={color} stroke={ink} strokeWidth={4.5} />
          <rect x={-66} y={-52} width={132} height={8} rx={4} fill="rgba(255,255,255,0.22)" />
          <rect x={-60} y={30} width={120} height={18} rx={5} fill="rgba(0,0,0,0.14)" />
          <rect x={-10} y={-52} width={20} height={100} fill="rgba(255,240,200,0.55)" stroke={ink} strokeWidth={2.5} />
        </>
      )}
      <text
        x={kind === "box" ? 0 : 6}
        y={kind === "box" ? 20 : 14}
        textAnchor="middle"
        fontFamily={HAND}
        fontSize={fs}
        fill="#ffffff"
        stroke={ink}
        strokeWidth={5}
        strokeLinejoin="round"
        paintOrder="stroke"
        transform="rotate(-3)"
      >
        {label}
      </text>
    </g>
  );
};

export const PaperBillionChar: React.FC<PaperBillionCharProps> = ({
  x = 960,
  y = 1000,
  scale = 1,
  dir = 1,
  outfit = "suit",
  side = "neutral",
  hair = "brown",
  mustache = false,
  glasses = false,
  propLabel,
  propKind = "folder",
  propColor,
  hairColor: hairColorProp,
  hairStyle = "cap",
  topColor,
  tieColor,
  pinColor,
  hardHat,
  arms = true,
  walk = false,
  talking = false,
  shadow = true,
  seed = 0,
  enterDelay,
}) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sf = Math.floor(f / 2) * 2; // 15fps stop-motion
  const breathe = Math.sin((sf + seed * 9) / 18) * 2.2;
  const blink = (sf / 2 + seed * 17) % 42 < 2; // eyes shut for one 15fps frame pair
  const X = (v: number) => v * dir;

  const enter = enterDelay === undefined ? 1 : spring({ frame: f - enterDelay, fps, config: { damping: 26, stiffness: 120 } });

  const hairColor = hairColorProp ?? (hair === "brown" ? PB.hairBrown : PB.hairCharcoal);
  const tie = tieColor ?? (side === "coke" ? PB.coke : side === "pepsi" ? PB.pepsi : "#8a7a5a");
  const jacket = topColor ?? (side === "coke" ? "#3b3f46" : side === "pepsi" ? "#27385f" : "#4a4f57");
  const pin = pinColor ?? tie;
  const showPin = outfit === "suit" || pinColor !== undefined;
  const lapel = side === "coke" ? "#2d3138" : side === "pepsi" ? "#1c2a4a" : "#3a3e45";
  const pc = propColor ?? (side === "coke" ? "#c8283a" : side === "pepsi" ? "#2457c5" : outfit === "hoodie" ? PB.teal : "#3a4a5c");
  const look = dir * 5; // face turns slightly toward the held prop
  const ink = PB.ink;

  // walk cycle (15fps stepped): legs swing, feet lift, body bobs
  const wp = (sf / 2) * 0.9;
  const legL = walk ? Math.round(Math.sin(wp) * 30) : 0;
  const legR = walk ? Math.round(-Math.sin(wp) * 30) : 0;
  const liftL = walk ? Math.max(0, Math.cos(wp)) * 10 : 0;
  const liftR = walk ? Math.max(0, -Math.cos(wp)) * 10 : 0;
  const bob = walk ? -Math.abs(Math.sin(wp)) * 6 : 0;
  // talking: mouth opens in stepped 15fps cycle, small head nod
  const mouthOpen = talking ? [0.2, 1, 0.5, 0.9, 0.1, 0.7][Math.floor(sf / 2 + seed * 3) % 6] : 0;
  const nod = talking ? Math.sin(sf / 3) * 1.5 : 0;

  const handY = -176 + breathe * 0.4;
  const propY = -196 + breathe * 0.4;

  return (
    <g transform={`translate(${x} ${y + (1 - enter) * 50}) scale(${scale})`} opacity={Math.min(1, enter * 2)} strokeLinejoin="round" strokeLinecap="round">
      <defs>
        <radialGradient id={`${uid}skin`} cx="0.38" cy="0.28" r="0.85">
          <stop offset="0" stopColor={PB.skinHi} />
          <stop offset="0.55" stopColor="#f0c9a0" />
          <stop offset="1" stopColor={PB.skinLo} />
        </radialGradient>
        <clipPath id={`${uid}torso`}>
          <path d={TORSO} />
        </clipPath>
      </defs>

      {shadow && <ellipse cx={0} cy={2} rx={96} ry={14} fill="rgba(35,27,21,0.2)" />}

      {/* thin stick legs + flat shoes */}
      <g stroke={ink} strokeWidth={4} fill="none">
        <path d={`M-34,-108 L${-34 + legL},${-8 - liftL}`} />
        <path d={`M34,-108 L${34 + legR},${-8 - liftR}`} />
      </g>
      <ellipse cx={-34 + legL + dir * 9} cy={-4 - liftL} rx={17} ry={6.5} fill={ink} />
      <ellipse cx={34 + legR + dir * 9} cy={-4 - liftR} rx={17} ry={6.5} fill={ink} />

      <g transform={`translate(0 ${breathe * 0.6 + bob})`}>
        {/* far arm (hangs behind the prop) */}
        {arms && (
          <g>
            <path d={`M${X(70)},-262 Q${X(98)},-212 ${X(88)},-150`} fill="none" stroke={ink} strokeWidth={5} />
            <circle cx={X(88)} cy={-146} r={8.5} fill={PB.skinLo} stroke={ink} strokeWidth={4} />
          </g>
        )}

        {/* hood collar sits behind the head */}
        {outfit === "hoodie" && <ellipse cx={0} cy={-296} rx={76} ry={24} fill="#0f7a7a" stroke={ink} strokeWidth={4.5} />}

        {/* pill torso */}
        <path d={TORSO} fill={outfit === "hoodie" ? PB.teal : jacket} />
        <g clipPath={`url(#${uid}torso)`}>
          {outfit === "hoodie" ? (
            <>
              <path d="M-80,-170 Q0,-156 80,-170 V-100 H-80 Z" fill={PB.purple} stroke={ink} strokeWidth={4} />
              {/* kangaroo pocket */}
              <path d="M-58,-160 Q0,-150 58,-160 L68,-116 Q0,-108 -68,-116 Z" fill="rgba(0,0,0,0.2)" stroke={ink} strokeWidth={3.5} />
              <path d="M-58,-160 L-70,-136 M58,-160 L70,-136" stroke={ink} strokeWidth={3} />
            </>
          ) : outfit !== "suit" ? (
            <>
              {(outfit === "cardigan" || outfit === "vest" || outfit === "robe") && (
                <path d="M-36,-302 L0,-206 L36,-302 Z" fill="#fffaf0" stroke={ink} strokeWidth={4} />
              )}
              {outfit === "robe" && (
                <path d="M-40,-302 L-6,-210 L-26,-200 L-62,-290 Z M40,-302 L6,-210 L26,-200 L62,-290 Z" fill="#fffaf0" stroke={ink} strokeWidth={4} />
              )}
              {outfit === "turtleneck" && <rect x={-40} y={-304} width={80} height={34} rx={14} fill={jacket} stroke={ink} strokeWidth={4} />}
              {outfit === "zip" && (
                <>
                  <path d="M0,-300 V-104" stroke={ink} strokeWidth={4} strokeDasharray="6 4" />
                  <rect x={-36} y={-304} width={72} height={20} rx={8} fill="rgba(0,0,0,0.18)" stroke={ink} strokeWidth={3.5} />
                </>
              )}
              {outfit === "sweater" && (
                <>
                  <path d="M-78,-124 H78 M-78,-114 H78" stroke="rgba(0,0,0,0.25)" strokeWidth={3} />
                  <ellipse cx={0} cy={-298} rx={38} ry={12} fill="rgba(0,0,0,0.12)" stroke={ink} strokeWidth={3.5} />
                </>
              )}
              {(outfit === "cardigan" || outfit === "vest") && (
                <>
                  <path d="M0,-206 V-102" stroke={ink} strokeWidth={3.5} />
                  <circle cx={6} cy={-180} r={3.5} fill={ink} />
                  <circle cx={6} cy={-150} r={3.5} fill={ink} />
                </>
              )}
            </>
          ) : (
            <>
              {/* white shirt V, lapels, tie */}
              <path d="M-34,-302 L0,-222 L34,-302 Z" fill="#fffaf0" stroke={ink} strokeWidth={4} />
              <path d={`M-34,-302 L-64,-232 L-8,-212 L0,-222 Z M34,-302 L64,-232 L8,-212 L0,-222 Z`} fill={lapel} stroke={ink} strokeWidth={4} />
              <path d="M0,-222 V-100" stroke={ink} strokeWidth={3.5} />
              <path d="M-9,-278 H9 L6,-262 H-6 Z" fill={tie} stroke={ink} strokeWidth={3.5} />
              <path d="M-6,-262 H6 L13,-196 L0,-182 L-13,-196 Z" fill={tie} stroke={ink} strokeWidth={3.5} />
              <circle cx={-34} cy={-170} r={3.5} fill={ink} />
            </>
          )}
          {/* left-edge inner shading */}
          <path d="M-80,-300 H-52 Q-66,-200 -56,-100 H-80 Z" fill="rgba(0,0,0,0.12)" />
          {/* chin shadow dropping onto the shoulders */}
          <ellipse cx={0} cy={-292} rx={66} ry={26} fill="rgba(60,30,10,0.2)" />
        </g>
        <path d={TORSO} fill="none" stroke={ink} strokeWidth={4.5} />
        {showPin && <circle cx={X(-46)} cy={-238} r={7} fill={pin} stroke={ink} strokeWidth={3} />}
        {outfit === "hoodie" && (
          <g stroke={ink} strokeWidth={3.5} fill="none">
            <path d="M-16,-286 V-236" />
            <path d="M16,-286 V-236" />
            <circle cx={-16} cy={-232} r={3.5} fill="#f4ecd0" />
            <circle cx={16} cy={-232} r={3.5} fill="#f4ecd0" />
          </g>
        )}

        {/* near arm: curves across the body to the prop */}
        {arms && <path d={`M${X(-70)},-262 C${X(-108)},-232 ${X(-76)},-158 ${X(2)},${handY}`} fill="none" stroke={ink} strokeWidth={5} />}

        {/* handwritten labeled prop */}
        {propLabel && (
          <g transform={`translate(${X(62)} ${propY}) rotate(${dir * 4})`}>
            <Prop kind={propKind} color={pc} label={propLabel} />
          </g>
        )}
        {arms && propLabel && <circle cx={X(4)} cy={handY} r={9.5} fill={PB.skinLo} stroke={ink} strokeWidth={4} />}
        {arms && !propLabel && <circle cx={X(2)} cy={handY} r={9.5} fill={PB.skinLo} stroke={ink} strokeWidth={4} />}

        {/* head */}
        <g transform={`translate(0 ${PB_HEAD_CENTER_Y + breathe}) rotate(${nod})`}>
          <ellipse cx={-80} cy={8} rx={11} ry={16} fill={PB.skinLo} stroke={ink} strokeWidth={4} />
          <ellipse cx={80} cy={8} rx={11} ry={16} fill={PB.skinLo} stroke={ink} strokeWidth={4} />
          <ellipse cx={0} cy={0} rx={82} ry={76} fill={`url(#${uid}skin)`} stroke={ink} strokeWidth={4.5} />
          {/* soft cheeks */}
          <circle cx={-48 + look} cy={30} r={13} fill="rgba(226,120,100,0.22)" />
          <circle cx={48 + look} cy={30} r={13} fill="rgba(226,120,100,0.22)" />

          {/* eyebrows */}
          <path d={`M${-46 + look},-22 Q${-30 + look},-34 ${-14 + look},-24`} fill="none" stroke={ink} strokeWidth={3.5} />
          <path d={`M${14 + look},-24 Q${30 + look},-34 ${46 + look},-22`} fill="none" stroke={ink} strokeWidth={3.5} />
          {/* vertical oval eyes with catchlights */}
          {[-30, 30].map((ex) => (
            <g key={ex}>
              <ellipse cx={ex + look} cy={4} rx={7.5} ry={blink ? 1.4 : 12.5} fill={ink} />
              {!blink && <circle cx={ex + look + 2.6} cy={-1.5} r={2.8} fill="#ffffff" />}
            </g>
          ))}
          {glasses && (
            <g fill="none" stroke={ink} strokeWidth={4}>
              <circle cx={-30 + look} cy={4} r={24} />
              <circle cx={30 + look} cy={4} r={24} />
              <path d={`M${-6 + look},0 Q${look},-6 ${6 + look},0`} />
              <path d={`M${-54 + look},-2 L-80,-6 M${54 + look},-2 L80,-6`} />
            </g>
          )}
          {/* nose + mouth */}
          <path d={`M${3 + look},14 Q${13 + look},26 ${2 + look},30`} fill="none" stroke={ink} strokeWidth={3.2} />
          {talking && mouthOpen > 0.3 ? (
            <path
              d={`M${-17 + look},49 Q${look},${50 + 16 * mouthOpen} ${19 + look},48 Q${look},${46} ${-17 + look},49 Z`}
              fill="#6b1f1f"
              stroke={ink}
              strokeWidth={3.5}
            />
          ) : (
            <path d={`M${-17 + look},50 Q${look},62 ${19 + look},49`} fill="none" stroke={ink} strokeWidth={3.5} />
          )}
          {mustache && (
            <path
              d={`M${-30 + look},40 Q${-15 + look},28 ${look},37 Q${15 + look},28 ${30 + look},40 Q${14 + look},50 ${look},41 Q${-14 + look},50 ${-30 + look},40 Z`}
              fill={hairColor}
              stroke={ink}
              strokeWidth={3}
            />
          )}
          {/* solid hair cap + style extras */}
          {!hardHat && hairStyle !== "none" && (
            <>
              {hairStyle === "curly" &&
                [-62, -36, -10, 16, 42, 66].map((cx, i) => (
                  <circle key={cx} cx={cx} cy={-82 + (i % 2) * 6} r={20} fill={hairColor} stroke={ink} strokeWidth={4} />
                ))}
              {hairStyle === "messy" && (
                <path d="M-70,-70 L-60,-108 L-40,-84 L-24,-116 L-6,-88 L14,-118 L30,-88 L52,-112 L58,-76 L76,-90 L72,-60 Z" fill={hairColor} stroke={ink} strokeWidth={4} />
              )}
              {hairStyle === "sweptback" && (
                <path d="M-80,-40 C-90,-100 40,-120 92,-50 C70,-84 0,-96 -60,-70 Z" fill={hairColor} stroke={ink} strokeWidth={4} />
              )}
              <path
                d="M-86,-4 C-98,-66 -54,-94 0,-94 C54,-94 98,-66 86,-4 C78,-30 62,-50 34,-58 C14,-42 -24,-42 -50,-54 C-68,-46 -78,-28 -86,-4 Z"
                fill={hairColor}
                stroke={ink}
                strokeWidth={4.5}
              />
              {hairStyle === "sideswept" && (
                <path d="M-84,-20 C-60,-80 30,-96 90,-40 C60,-52 20,-52 -10,-64 C-40,-52 -66,-40 -84,-20 Z" fill={hairColor} stroke={ink} strokeWidth={4} />
              )}
              {hairStyle === "parted" && <path d="M-22,-92 Q-14,-72 -26,-52" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth={4} />}
              <path d="M-54,-76 Q-16,-88 24,-82" fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth={4} />
            </>
          )}
          {hardHat && (
            <g stroke={ink} strokeWidth={4.5}>
              <path d="M-90,-30 C-92,-110 92,-110 90,-30 Z" fill={hardHat} />
              <rect x={-104} y={-34} width={208} height={16} rx={8} fill={hardHat} />
              <rect x={-12} y={-100} width={24} height={64} fill="rgba(255,255,255,0.28)" />
            </g>
          )}
        </g>
      </g>
    </g>
  );
};
