import React from "react";
import { Easing, interpolate } from "remotion";
import { CharacterBase, CharacterPlacement, CharacterState, Head, INK, PAPER } from "./CharacterBase";

/**
 * Era-accurate story presets in the signature hand-inked style: round paper head with a thin wobbly outline,
 * dot eyes + thin curved brows + small smile, single thin-line arms/legs with bent knees, black mitten hands,
 * small solid black shoes, flat coloured paper garments.
 */
export type PresetProps = CharacterPlacement & {
  accentColor?: string;
  glasses?: boolean;
  gesture?: "idle" | "point" | "wave";
  seed?: number;
  /** Narrative action: both hands lift an envelope and slowly tear the flap (local frames from the character's entrance). */
  action?: "idle" | "tear_envelope";
  /** Carried prop tucked under the arm. */
  carry?: "none" | "folder" | "newspaper";
  carryColor?: string;
};

const ease = Easing.inOut(Easing.cubic);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const Mitten: React.FC<{ x: number; y: number; flip?: boolean }> = ({ x, y, flip }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse rx={8.5} ry={7.5} fill={INK} />
    <ellipse cx={flip ? -6 : 6} cy={-5} rx={3.8} ry={3.2} fill={INK} />
  </g>
);

/** Single thin line limb with a slight bend. */
const Arm: React.FC<{ from: [number, number]; to: [number, number]; bend?: number; sleeve?: string }> = ({ from, to, bend = 8, sleeve }) => {
  const mx = (from[0] + to[0]) / 2 + bend;
  const my = (from[1] + to[1]) / 2 + 6;
  const d = `M${from[0]} ${from[1]} Q${mx} ${my} ${to[0]} ${to[1]}`;
  return (
    <g>
      {sleeve ? <path d={d} fill="none" stroke={sleeve} strokeWidth={9} strokeLinecap="round" /> : null}
      <path d={d} fill="none" stroke={INK} strokeWidth={3.5} strokeLinecap="round" />
    </g>
  );
};

const BentLegs: React.FC<{ s: CharacterState; trousers: string }> = ({ s, trousers }) => (
  <g>
    {[-1, 1].map((side) => {
      const d = `M${side * 10} ${-112 + s.breathe} L${side * 19} -62 L${side * 13} -10`;
      return (
        <g key={side}>
          <path d={d} fill="none" stroke={trousers} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
          <path d={d} fill="none" stroke={INK} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />
          <ellipse cx={side * 16} cy={-3} rx={12} ry={6.5} fill={INK} />
        </g>
      );
    })}
  </g>
);

const Envelope: React.FC<{ stripe: string; tear: number; f: number }> = ({ stripe, tear, f }) => {
  const lift = ease(interpolate(tear, [0.1, 1], [0, 1], clamp));
  const fall = interpolate(f, [96, 124], [0, 1], clamp); // torn strip slowly falls and fades
  return (
    <g>
      <rect x={-30} y={-20} width={60} height={40} rx={2} fill="#f6ecd6" stroke={INK} strokeWidth={3} />
      <rect x={-30} y={12} width={60} height={8} fill={stripe} opacity={0.95} />
      <path d="M-30 -20 L0 2 L30 -20" fill="none" stroke={INK} strokeWidth={2.4} />
      <circle cx={-14} cy={-4} r={5.5} fill="none" stroke={INK} strokeWidth={1.8} />
      <path d="M-20 -4 Q-17 -9 -14 -4 T-8 -4" fill="none" stroke={INK} strokeWidth={1.6} />
      {/* torn top strip travels with the right hand, then drifts down */}
      <g transform={`translate(${lift * 56} ${-22 - lift * 9 + fall * 90}) rotate(${-lift * 10 + fall * 24})`} opacity={1 - fall}>
        <rect x={-30} y={-2} width={60} height={5} fill="#f6ecd6" stroke={INK} strokeWidth={2} />
      </g>
    </g>
  );
};

/** Arm + hand targets for the envelope action. Both sleeves move slowly and identically. */
const useEnvelopePose = (f: number) => {
  const lift = ease(interpolate(f, [8, 42], [0, 1], clamp));
  const tear = ease(interpolate(f, [50, 98], [0, 1], clamp));
  const left: [number, number] = [lerp(-36, -18, lift), lerp(-118, -152, lift)];
  const right: [number, number] = [lerp(36, 16, lift) + tear * 32, lerp(-118, -152, lift) - tear * 6];
  return { lift, tear, left, right };
};

const Prop: React.FC<{ carry: PresetProps["carry"]; color: string; side: 1 | -1 }> = ({ carry, color, side }) => {
  if (carry === "folder")
    return (
      <g transform={`translate(${side * 30} -142) rotate(${side * 8})`}>
        <rect x={-15} y={-22} width={30} height={42} rx={3} fill={color} stroke={INK} strokeWidth={3} />
        <rect x={-10} y={-16} width={20} height={4} fill="#f6ecd6" opacity={0.9} />
      </g>
    );
  if (carry === "newspaper")
    return (
      <g transform={`translate(${side * 30} -136) rotate(${side * 58})`}>
        <rect x={-6} y={-30} width={12} height={60} rx={6} fill={color} stroke={INK} strokeWidth={3} />
        <line x1={-6} y1={-8} x2={6} y2={-8} stroke={INK} strokeWidth={1.8} />
        <line x1={-6} y1={10} x2={6} y2={10} stroke={INK} strokeWidth={1.8} />
      </g>
    );
  return null;
};

/** Bob hair, round thin glasses, cardigan over a cream blouse and charcoal trousers. */
export const BobGlasses: React.FC<PresetProps> = ({ accentColor = "#14707a", glasses = true, gesture = "idle", seed = 0, action = "idle", carry = "none", carryColor, ...place }) => (
  <CharacterBase {...place} gesture={gesture} seed={seed}>
    {(s) => {
      const pose = useEnvelopePose(s.frame);
      const doAction = action === "tear_envelope";
      return (
        <g>
          <BentLegs s={s} trousers="#3b3d42" />
          <Prop carry={carry} color={carryColor ?? accentColor} side={-1} />
          <path d={`M-22 ${-200 + s.breathe} L22 ${-200 + s.breathe} L26 -110 L-26 -110 Z`} fill={accentColor} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
          <path d={`M-9 ${-200 + s.breathe} L0 -170 L9 ${-200 + s.breathe} L5 -112 L-5 -112 Z`} fill="#f4ead3" stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
          {[-150, -132].map((y) => <circle key={y} cx={0} cy={y} r={2.2} fill={INK} />)}
          <Arm from={[-22, -192 + s.breathe]} to={doAction ? pose.left : [-36, -118]} bend={-8} sleeve={accentColor} />
          <Arm from={[22, -192 + s.breathe]} to={doAction ? pose.right : [36, -118]} bend={8} sleeve={accentColor} />
          {doAction ? <g transform="translate(0 -150)"><Envelope stripe="#d99a2b" tear={pose.tear} f={s.frame} /></g> : null}
          <Mitten x={(doAction ? pose.left : [-36, -118])[0]} y={(doAction ? pose.left : [-36, -118])[1]} flip />
          <Mitten x={(doAction ? pose.right : [36, -118])[0]} y={(doAction ? pose.right : [36, -118])[1]} />
          <Head state={s}>
            <path d="M-38 12 A38 38 0 0 1 38 12 L37 34 Q31 40 23 36 L24 -8 Q0 -22 -24 -8 L-23 36 Q-31 40 -37 34 Z" fill={INK} />
            {glasses ? (
              <g fill="none" stroke={INK} strokeWidth={2.4}>
                <circle cx={-13} cy={3} r={10} />
                <circle cx={13} cy={3} r={10} />
                <line x1={-3} y1={3} x2={3} y2={3} />
              </g>
            ) : null}
          </Head>
        </g>
      );
    }}
  </CharacterBase>
);

/** Flat cap, dark mustache, hooded sweatshirt over a white tee, blue-gray jeans. */
export const CapMustache: React.FC<PresetProps> = ({ accentColor = "#d99a2b", gesture = "idle", seed = 0, action = "idle", carry = "none", carryColor, ...place }) => (
  <CharacterBase {...place} gesture={gesture} seed={seed}>
    {(s) => {
      const pose = useEnvelopePose(s.frame);
      const doAction = action === "tear_envelope";
      return (
        <g>
          <BentLegs s={s} trousers="#5a6a80" />
          <Prop carry={carry} color={carryColor ?? accentColor} side={1} />
          <path d={`M-24 ${-200 + s.breathe} L24 ${-200 + s.breathe} L28 -108 L-28 -108 Z`} fill={accentColor} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
          <path d={`M-14 ${-200 + s.breathe} Q0 ${-176 + s.breathe} 14 ${-200 + s.breathe}`} fill="#fbf7ee" stroke={INK} strokeWidth={2.4} />
          <path d={`M-30 ${-198 + s.breathe} Q0 ${-226 + s.breathe} 30 ${-198 + s.breathe} Q0 ${-206 + s.breathe} -30 ${-198 + s.breathe} Z`} fill={accentColor} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <path d="M-18 -138 H18 L15 -120 H-15 Z" fill="none" stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
          <Arm from={[-24, -192 + s.breathe]} to={doAction ? pose.left : [-38, -118]} bend={-8} sleeve={accentColor} />
          <Arm from={[24, -192 + s.breathe]} to={doAction ? pose.right : [38, -118]} bend={8} sleeve={accentColor} />
          {doAction ? <g transform="translate(0 -150)"><Envelope stripe="#d99a2b" tear={pose.tear} f={s.frame} /></g> : null}
          <Mitten x={(doAction ? pose.left : [-38, -118])[0]} y={(doAction ? pose.left : [-38, -118])[1]} flip />
          <Mitten x={(doAction ? pose.right : [38, -118])[0]} y={(doAction ? pose.right : [38, -118])[1]} />
          <Head state={s}>
            <path d="M-38 -6 A38 36 0 0 1 38 -6 Z" fill="#8a4b2f" stroke={INK} strokeWidth={3.4} strokeLinejoin="round" />
            <path d="M6 -10 Q36 -8 50 0 L47 6 Q30 0 6 -2 Z" fill="#8a4b2f" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
            <path d="M-14 12 Q-7 6 0 10 Q7 6 14 12 Q7 16 0 13 Q-7 16 -14 12 Z" fill="#4a4a4a" />
          </Head>
        </g>
      );
    }}
  </CharacterBase>
);
