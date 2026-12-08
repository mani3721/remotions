import React from "react";
import { TOON_OUTFIT, TOON_PALETTE, type Expression } from "./toon";

type Pal = { [K in keyof typeof TOON_PALETTE]: string };
export type ToonProp = "rocket" | "lander" | "scroll" | "none";
export type ToonPin = "star" | "crescent" | "dot" | "none";

type Props = {
  palette?: Partial<Pal>;
  glasses?: boolean;
  hair?: "tuft" | "swept" | "parted" | "short";
  holding?: ToonProp;
  pin?: ToonPin;
  suitOnly?: boolean; // no scarf

  x?: number;
  y?: number; // feet position
  scale?: number;
  facing?: 1 | -1;
  expression?: Expression;
  /** 0 = standing, 1 = mid stride */
  stride?: number;
  /** arm wave 0..1 (right arm raised) */
  wave?: number;
  /** wind flutter angle for the scarf tail, degrees */
  flutter?: number;
  hat?: boolean;
  lean?: number;
};

const BASE = TOON_PALETTE;
const SW = TOON_OUTFIT.strokeWidth;

const Face: React.FC<{ e: Expression; P: Pal; glasses: boolean }> = ({ e, P, glasses }) => {
  const eye = (cx: number, big: boolean) =>
    e === "laugh" ? (
      <path d={`M ${cx - 7} 2 L ${cx + 5} -2 M ${cx - 7} -8 L ${cx + 5} -4`} stroke={P.outline} strokeWidth={3.5} strokeLinecap="round" />
    ) : e === "grin" ? (
      <path d={`M ${cx - 8} 0 Q ${cx} -9 ${cx + 8} 0`} stroke={P.outline} strokeWidth={3.5} fill="none" strokeLinecap="round" />
    ) : (
      <g>
        <circle cx={cx} cy={-2} r={big ? 9 : 6} fill="#fff" />
        <circle cx={cx + (e === "smug" ? 2 : 0)} cy={e === "smug" ? 0 : -2} r={big ? 3.2 : 3} fill={P.outline} />
      </g>
    );
  const mouth = {
    neutral: <path d="M -9 24 Q 0 27 9 24" stroke={P.outline} strokeWidth={3.5} fill="none" strokeLinecap="round" />,
    smug: <path d="M -10 24 Q 2 32 12 20" stroke={P.outline} strokeWidth={3.5} fill="none" strokeLinecap="round" />,
    shock: <ellipse cx={0} cy={28} rx={7} ry={10} fill="#5a1d2b" stroke={P.outline} strokeWidth={3} />,
    grin: <path d="M -14 20 Q 0 40 14 20 Z" fill="#fff" stroke={P.outline} strokeWidth={3.5} strokeLinejoin="round" />,
    laugh: <path d="M -15 18 Q 0 44 15 18 Z" fill="#d9475f" stroke={P.outline} strokeWidth={3.5} strokeLinejoin="round" />,
  }[e];
  const big = e === "shock";
  return (
    <g>
      {glasses && (
        <g fill="none" stroke={P.glasses} strokeWidth={3}>
          <circle cx={-20} cy={-2} r={big ? 15 : 13} fill="#ffffff55" />
          <circle cx={20} cy={-2} r={big ? 15 : 13} fill="#ffffff55" />
          <path d="M -7 -2 L 7 -2" />
        </g>
      )}
      {eye(-20, big)}
      {eye(20, big)}
      <path d={e === "shock" ? "M -32 -24 Q -20 -32 -8 -24 M 8 -24 Q 20 -32 32 -24" : "M -30 -19 Q -20 -24 -9 -20 M 9 -20 Q 20 -24 30 -19"} stroke={P.outline} strokeWidth={3.5} fill="none" strokeLinecap="round" />
      <circle cx={-34} cy={16} r={6} fill={P.cheek} opacity={0.55} />
      <circle cx={34} cy={16} r={6} fill={P.cheek} opacity={0.55} />
      {mouth}
    </g>
  );
};

export const Toon: React.FC<Props> = ({
  x = 0,
  y = 0,
  scale = 1,
  facing = 1,
  expression = "neutral",
  stride = 0,
  wave = 0,
  flutter = 0,
  hat = TOON_OUTFIT.hat,
  lean = 0,
  palette,
  glasses = TOON_OUTFIT.glasses,
  hair = "tuft",
  holding = "none",
  pin = "none",
  suitOnly = false,
}) => {
  const P: Pal = { ...BASE, ...palette };
  const hip = -150; // hip y relative to feet
  const s = stride * 28;
  const armUp = wave * 150;
  const stroke = { stroke: P.outline, strokeWidth: SW, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <g transform={`translate(${x} ${y}) scale(${scale * facing} ${scale})`}>
      {/* legs */}
      <path d={`M -10 ${hip} L ${-10 - s} -12`} {...stroke} fill="none" strokeWidth={11} />
      <path d={`M 10 ${hip} L ${10 + s * 0.6} -12`} {...stroke} fill="none" strokeWidth={11} />
      <path d={`M -10 ${hip} L ${-10 - s} -12`} stroke={P.trousers} strokeWidth={5} strokeLinecap="round" />
      <path d={`M 10 ${hip} L ${10 + s * 0.6} -12`} stroke={P.trousers} strokeWidth={5} strokeLinecap="round" />
      <ellipse cx={-14 - s} cy={-6} rx={15} ry={7} fill={P.shoes} {...stroke} strokeWidth={4} />
      <ellipse cx={14 + s * 0.6} cy={-6} rx={15} ry={7} fill={P.shoes} {...stroke} strokeWidth={4} />

      <g transform={`rotate(${lean} 0 ${hip})`}>
        {/* arms */}
        <path d={`M -32 -250 Q -52 -205 -44 -165`} fill="none" {...stroke} strokeWidth={11} />
        <path d={`M -32 -250 Q -52 -205 -44 -165`} fill="none" stroke={P.jacket} strokeWidth={5} strokeLinecap="round" />
        <path d={`M 32 -250 Q ${52 + armUp * 0.1} ${-205 - armUp * 0.5} ${46 + armUp * 0.2} ${-165 - armUp}`} fill="none" {...stroke} strokeWidth={11} />
        <path d={`M 32 -250 Q ${52 + armUp * 0.1} ${-205 - armUp * 0.5} ${46 + armUp * 0.2} ${-165 - armUp}`} fill="none" stroke={P.jacket} strokeWidth={5} strokeLinecap="round" />
        {/* torso */}
        <path d={`M -38 -255 Q -52 -200 -36 ${hip + 5} L 36 ${hip + 5} Q 52 -200 38 -255 Z`} fill={P.jacket} {...stroke} />
        <path d={`M 0 -255 L 0 ${hip + 5}`} stroke={P.jacketShade} strokeWidth={3} />
        <path d="M -14 -255 L 0 -215 L 14 -255 Z" fill={P.shirt} stroke={P.outline} strokeWidth={3} strokeLinejoin="round" />
        <path d="M -4 -225 L 4 -225 L 6 -180 L 0 -170 L -6 -180 Z" fill={P.tie} stroke={P.outline} strokeWidth={2.5} strokeLinejoin="round" />
        <path d="M -30 -250 L -10 -215 L -26 -205 Z M 30 -250 L 10 -215 L 26 -205 Z" fill={P.lapel} stroke={P.outline} strokeWidth={3} strokeLinejoin="round" />
        {pin === "star" && <path d="M -20 -232 l 2 5 5 0 -4 3 2 5 -5 -3 -5 3 2 -5 -4 -3 5 0 z" fill={P.scarf} stroke={P.outline} strokeWidth={1.5} />}
        {pin === "crescent" && <path d="M -17 -233 a 6 6 0 1 0 0 11 a 4.5 4.5 0 1 1 0 -11 z" fill={P.scarf} stroke={P.outline} strokeWidth={1.5} />}
        {pin === "dot" && <circle cx={-20} cy={-228} r={5} fill="#fff" stroke={P.outline} strokeWidth={1.5} />}
        <rect x={14} y={-195} width={14} height={4} rx={2} fill={P.jacketShade} />
        <circle cx={0} cy={-190} r={0} />
        {holding !== "none" && (
          <g transform="translate(50 -170)">
            {holding === "rocket" && (
              <g stroke={P.outline} strokeWidth={3} strokeLinejoin="round">
                <path d="M 0 -62 Q 9 -42 9 -8 L -9 -8 Q -9 -42 0 -62 Z" fill="#c9cfd6" />
                <path d="M -9 -14 L -20 4 L -9 -3 Z M 9 -14 L 20 4 L 9 -3 Z" fill="#8a929c" />
                <circle cx={0} cy={-34} r={4} fill="#fff" />
              </g>
            )}
            {holding === "lander" && (
              <g stroke={P.outline} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round">
                <path d="M -16 -30 Q 0 -52 16 -30 L 12 -10 L -12 -10 Z" fill="#8ecff5" />
                <path d="M -12 -10 L -22 6 M 12 -10 L 22 6" fill="none" />
                <circle cx={0} cy={-28} r={4} fill="#fff" />
              </g>
            )}
            {holding === "scroll" && (
              <g stroke={P.outline} strokeWidth={3} strokeLinejoin="round">
                <rect x={-8} y={-34} width={16} height={36} rx={4} fill="#f4ead2" />
                <path d="M -4 -22 L 4 -22 M -4 -14 L 4 -14" strokeWidth={2} />
              </g>
            )}
          </g>
        )}
        {/* scarf */}
        {TOON_OUTFIT.scarf && !suitOnly && (
          <g>
            <path d="M -30 -270 Q 0 -250 30 -270 L 28 -252 Q 0 -236 -28 -252 Z" fill={P.scarf} {...stroke} strokeWidth={4} />
            <g transform={`rotate(${flutter} -20 -250)`}>
              <path d="M -26 -250 L -10 -250 L -6 -195 L -28 -190 Z" fill={P.scarf} {...stroke} strokeWidth={4} />
              <path d="M -27 -205 L -7 -208 M -27 -196 L -6 -199" stroke={P.scarfStripe} strokeWidth={4} strokeLinecap="round" />
            </g>
          </g>
        )}
        {/* head */}
        <g transform="translate(0 -318)">
          <circle r={50} fill={P.skin} {...stroke} />
          <Face e={expression} P={P} glasses={glasses} />
          {hat ? (
            <g>
              <path d="M -52 -12 Q -50 -62 0 -66 Q 50 -62 52 -12 Q 0 -30 -52 -12 Z" fill={P.cap} {...stroke} />
              <path d="M -50 -18 Q 0 -34 50 -18" fill="none" stroke={P.capBand} strokeWidth={4} strokeLinecap="round" />
              <path d="M 0 -66 L 0 -70" {...stroke} />
              <circle cx={0} cy={-68} r={4} fill={P.cap} {...stroke} strokeWidth={3} />
              <path d="M 20 -22 Q 55 -24 66 -8 Q 40 -12 20 -14 Z" fill={P.cap} {...stroke} strokeWidth={4} />
            </g>
          ) : (
            <g>
              {hair === "tuft" && (
                <>
                  <path d="M -46 -22 Q -40 -62 0 -60 Q 40 -62 46 -22 Q 0 -44 -46 -22 Z" fill={P.outline} />
                  <ellipse cx={0} cy={-72} rx={20} ry={16} fill={P.outline} />
                </>
              )}
              {hair === "swept" && (
                <path d="M -48 -14 Q -52 -64 0 -58 Q 52 -64 50 -14 Q 40 -40 10 -38 Q -20 -34 -48 -14 Z" fill={P.outline} />
              )}
              {hair === "parted" && (
                <>
                  <path d="M -48 -10 Q -52 -62 -8 -58 Q 50 -60 48 -10 Q 36 -38 -4 -40 Q -30 -38 -48 -10 Z" fill={P.outline} />
                  <path d="M -6 -58 Q -2 -46 -8 -40" stroke={P.skin} strokeWidth={2} fill="none" />
                </>
              )}
              {hair === "short" && (
                <path d="M -47 -18 Q -48 -58 0 -56 Q 48 -58 47 -18 Q 30 -36 0 -36 Q -30 -36 -47 -18 Z" fill={P.outline} />
              )}
            </g>
          )}
        </g>
      </g>
      {/* hip shadow overlap */}
    </g>
  );
};
