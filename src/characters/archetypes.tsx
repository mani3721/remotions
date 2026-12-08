import React from "react";
import { CharacterBase, CharacterPlacement, CharacterState, Gesture, GestureArm, Head, INK, Limb, PAPER } from "./CharacterBase";

export type ArchetypeProps = CharacterPlacement & {
  accentColor?: string;
  glasses?: boolean; // suited_exec only
  gesture?: Gesture;
  seed?: number;
};

const Legs: React.FC<{ state: CharacterState; color?: string }> = ({ state, color }) => (
  <g>
    <Limb x1={-12} y1={-112 + state.breathe} x2={-14} y2={-8} w={color ? 12 : 7} />
    <Limb x1={12} y1={-112 + state.breathe} x2={14} y2={-8} w={color ? 12 : 7} />
    {color ? (
      <>
        <line x1={-12} y1={-112} x2={-14} y2={-10} stroke={color} strokeWidth={7} strokeLinecap="round" />
        <line x1={12} y1={-112} x2={14} y2={-10} stroke={color} strokeWidth={7} strokeLinecap="round" />
      </>
    ) : null}
    <ellipse cx={-17} cy={-2} rx={16} ry={8} fill={INK} />
    <ellipse cx={17} cy={-2} rx={16} ry={8} fill={INK} />
  </g>
);

/** Tailored suit, customizable tie + lapel pin colour, optional thick glasses. */
export const SuitedExec: React.FC<ArchetypeProps> = ({ accentColor = "#2a5fc4", glasses = false, gesture = "idle", seed = 0, ...place }) => (
  <CharacterBase {...place} gesture={gesture} seed={seed}>
    {(s) => (
      <g>
        <Legs state={s} color="#3b414d" />
        <Limb x1={-24} y1={-196 + s.breathe} x2={-38} y2={-122} />
        <circle cx={-38} cy={-118} r={8} fill={INK} />
        <path d={`M-28 ${-206 + s.breathe} L28 ${-206 + s.breathe} L34 -108 L-34 -108 Z`} fill="#4a5160" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d={`M-9 ${-206 + s.breathe} L0 -176 L9 ${-206 + s.breathe}`} fill={PAPER} stroke={INK} strokeWidth={3} />
        <path d={`M-4 ${-200 + s.breathe} L4 ${-200 + s.breathe} L6 -140 L0 -130 L-6 -140 Z`} fill={accentColor} stroke={INK} strokeWidth={2.5} />
        <circle cx={-17} cy={-186 + s.breathe} r={4.5} fill={accentColor} stroke={INK} strokeWidth={2} />
        <GestureArm state={s} shoulderY={-196} mode={gesture} sleeve="#4a5160" />
        <Head state={s}>
          <path d="M-36 -6 A36 36 0 0 1 36 -6 L36 -16 A36 36 0 0 0 -36 -16 Z" fill="#3a2a1d" stroke={INK} strokeWidth={3} />
          {glasses ? (
            <g fill="none" stroke={INK} strokeWidth={3.4}>
              <rect x={-26} y={-7} width={21} height={16} rx={4} />
              <rect x={5} y={-7} width={21} height={16} rx={4} />
              <line x1={-5} y1={1} x2={5} y2={1} />
            </g>
          ) : null}
        </Head>
      </g>
    )}
  </CharacterBase>
);

/** Sweater/hoodie in the accent colour. */
export const CasualCreator: React.FC<ArchetypeProps> = ({ accentColor = "#e8792b", gesture = "idle", seed = 0, ...place }) => (
  <CharacterBase {...place} gesture={gesture} seed={seed}>
    {(s) => (
      <g>
        <Legs state={s} color="#5b6475" />
        <Limb x1={-24} y1={-196 + s.breathe} x2={-40} y2={-120} w={11} />
        <line x1={-24} y1={-196 + s.breathe} x2={-33} y2={-160} stroke={accentColor} strokeWidth={7} strokeLinecap="round" />
        <circle cx={-40} cy={-116} r={8} fill={INK} />
        <path d={`M-30 ${-204 + s.breathe} Q0 ${-216 + s.breathe} 30 ${-204 + s.breathe} L36 -104 L-36 -104 Z`} fill={accentColor} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M-22 -140 H22 L18 -118 H-18 Z" fill="none" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        <path d={`M-18 ${-206 + s.breathe} Q0 ${-186 + s.breathe} 18 ${-206 + s.breathe}`} fill="none" stroke={INK} strokeWidth={3.5} />
        <GestureArm state={s} shoulderY={-196} mode={gesture} sleeve={accentColor} />
        <Head state={s}>
          <path d="M-36 -2 Q-34 -34 0 -36 Q34 -34 36 -2 Q22 -22 0 -20 Q-22 -22 -36 -2 Z" fill="#6a4630" stroke={INK} strokeWidth={3} />
        </Head>
      </g>
    )}
  </CharacterBase>
);

/** Cap + apron in the accent colour. */
export const WorkerCap: React.FC<ArchetypeProps> = ({ accentColor = "#2f9e4f", gesture = "idle", seed = 0, ...place }) => (
  <CharacterBase {...place} gesture={gesture} seed={seed}>
    {(s) => (
      <g>
        <Legs state={s} color="#6a5a46" />
        <Limb x1={-24} y1={-196 + s.breathe} x2={-38} y2={-120} />
        <circle cx={-38} cy={-116} r={8} fill={INK} />
        <path d={`M-28 ${-206 + s.breathe} L28 ${-206 + s.breathe} L34 -108 L-34 -108 Z`} fill={PAPER} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d={`M-20 ${-200 + s.breathe} L20 ${-200 + s.breathe} L28 -108 L-28 -108 Z`} fill={accentColor} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        <rect x={-12} y={-150} width={24} height={20} rx={3} fill="none" stroke={INK} strokeWidth={3} />
        <GestureArm state={s} shoulderY={-196} mode={gesture} />
        <Head state={s}>
          <path d="M-38 -12 A38 34 0 0 1 38 -12 Z" fill={accentColor} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <path d="M8 -14 Q36 -12 48 -4 L46 2 Q30 -4 8 -6 Z" fill={accentColor} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
        </Head>
      </g>
    )}
  </CharacterBase>
);
