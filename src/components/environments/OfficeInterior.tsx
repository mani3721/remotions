import React, { useMemo } from "react";
import { interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { PaperDisc, PaperRect } from "../../PaperCutoutMesh";
import {
  createBookSpineTexture,
  createGaugeTexture,
  createScreenChartTexture,
  createWhiteboardTexture,
} from "../../SignTexture";
import { PALETTE, usePaperGrain, useSteppedFrame } from "../PaperSceneBase";

/**
 * Scene Archetype B — Office / Macro Economics Room.
 *
 * A layered paper interior: panelled back wall, a whiteboard with hand-drawn
 * blue/red trend lines, a tall wall-mounted RATES gauge, a window looking out
 * on palm trees and a skyline, and a desk dressed with a laptop showing a red
 * chart, a coffee cup and a stack of labelled books.
 */

/* ------------------------------------------------------------ the wall */
const PanelWall: React.FC<{ readonly color: string }> = ({ color }) => {
  const grain = usePaperGrain(color, `office-wall-${color}`, 0.13);

  return (
    <group position={[0, 0.6, -3.0]}>
      <mesh receiveShadow>
        <planeGeometry args={[26, 14]} />
        <meshStandardMaterial map={grain} color={color} roughness={0.98} />
      </mesh>

      {/* wainscot panels */}
      {Array.from({ length: 9 }).map((_, i) => (
        <group key={i} position={[-8 + i * 2, -3.6, 0.05]}>
          <PaperRect
            width={1.7}
            height={1.5}
            color="#e7dfcd"
            seed={`panel-${i}`}
            thickness={0.05}
            border={0.03}
          />
        </group>
      ))}

      {/* dado rail + skirting */}
      <group position={[0, -2.76, 0.08]}>
        <PaperRect width={24} height={0.16} color="#d8cfb9" seed="dado" thickness={0.1} border={0} />
      </group>
      <group position={[0, -4.42, 0.08]}>
        <PaperRect width={24} height={0.26} color="#d8cfb9" seed="skirt" thickness={0.12} border={0} />
      </group>
    </group>
  );
};

/* ------------------------------------------------------- the whiteboard */
const Whiteboard: React.FC<{
  readonly position: [number, number, number];
  readonly from: number;
}> = ({ position, from }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const texture = useMemo(() => createWhiteboardTexture("office"), []);

  // The marker lines wipe on left-to-right behind a cream mask.
  const draw = spring({
    frame: frame - from,
    fps,
    config: { damping: 24, stiffness: 120, mass: 1 },
    durationInFrames: 50,
  });

  const w = 4.6;
  const h = 3.0;
  const maskW = Math.max(0.001, w * (1 - draw));

  return (
    <group position={position}>
      <PaperRect
        width={w}
        height={h}
        color="#f8f7f2"
        seed="whiteboard-frame"
        thickness={0.16}
        border={0.07}
      />
      <mesh position={[0, 0, 0.1]}>
        <planeGeometry args={[w - 0.22, h - 0.22]} />
        <meshStandardMaterial map={texture} roughness={0.9} />
      </mesh>
      {/* wipe mask */}
      {maskW > 0.01 ? (
        <mesh position={[w / 2 - maskW / 2 - 0.11, 0, 0.12]}>
          <planeGeometry args={[maskW, h - 0.22]} />
          <meshBasicMaterial color="#f8f7f2" toneMapped={false} />
        </mesh>
      ) : null}
      {/* marker tray */}
      <group position={[0, -h / 2 - 0.1, 0.14]}>
        <PaperRect width={w * 0.8} height={0.12} color="#c9c2b2" seed="tray" thickness={0.1} border={0.03} />
        {["#2f6fb5", "#c2412f"].map((c, i) => (
          <mesh key={c} position={[-0.6 + i * 0.4, 0.06, 0.08]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.035, 0.035, 0.26, 10]} />
            <meshStandardMaterial color={c} roughness={0.7} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

/* ------------------------------------------------------- the rate gauge */
const RatesGauge: React.FC<{
  readonly position: [number, number, number];
  readonly from?: number;
}> = ({ position, from = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const texture = useMemo(() => createGaugeTexture("RATES"), []);

  const rise = spring({
    frame: frame - from,
    fps,
    config: { damping: 24, stiffness: 120, mass: 1 },
    durationInFrames: 60,
  });

  const needleY = interpolate(rise, [0, 1], [-1.3, 0.9]);

  return (
    <group position={position}>
      <PaperRect width={0.8} height={3.2} color="#f3eee1" seed="gauge-body" thickness={0.14} border={0.06} />
      <mesh position={[0, 0, 0.09]}>
        <planeGeometry args={[0.7, 3.05]} />
        <meshStandardMaterial map={texture} roughness={0.92} />
      </mesh>
      {/* the needle climbing the scale */}
      <group position={[0.06, needleY, 0.12]}>
        <PaperRect width={0.84} height={0.09} color={PALETTE.red} seed="gauge-needle" thickness={0.06} border={0.025} />
      </group>
      <group position={[0, -1.78, 0.06]}>
        <PaperDisc radius={0.3} color="#c2412f" seed="gauge-bulb" thickness={0.1} border={0.05} />
      </group>
    </group>
  );
};

/* ------------------------------------------------------------ a window */
const OfficeWindow: React.FC<{ readonly position: [number, number, number] }> = ({
  position,
}) => {
  const stepped = useSteppedFrame();

  return (
    <group position={position}>
      <PaperRect width={4.2} height={3.0} color="#e9e1cf" seed="win-frame" thickness={0.18} border={0.07} />
      {/* sky */}
      <mesh position={[0, 0, 0.1]}>
        <planeGeometry args={[3.9, 2.7]} />
        <meshBasicMaterial color="#bcd8e8" toneMapped={false} />
      </mesh>
      {/* distant skyline through the glass */}
      {Array.from({ length: 7 }).map((_, i) => {
        const h = 0.7 + random(`owin-h-${i}`) * 1.2;
        return (
          <mesh key={i} position={[-1.6 + i * 0.55, -1.05 + h / 2, 0.11]}>
            <planeGeometry args={[0.42, h]} />
            <meshBasicMaterial color={i % 2 ? "#8fa3b4" : "#9fb2c2"} toneMapped={false} />
          </mesh>
        );
      })}
      {/* palm trees */}
      {[-1.25, 1.3].map((x, t) => {
        const sway = Math.sin(stepped * 0.035 + t) * 0.045;
        return (
          <group key={x} position={[x, -0.95, 0.13]} rotation={[0, 0, sway]}>
            <mesh position={[0, 0.5, 0]}>
              <planeGeometry args={[0.1, 1.0]} />
              <meshBasicMaterial color="#8a6a46" toneMapped={false} />
            </mesh>
            {Array.from({ length: 5 }).map((_, i) => (
              <mesh
                key={i}
                position={[0, 1.0, 0.01]}
                rotation={[0, 0, -0.9 + i * 0.45]}
              >
                <planeGeometry args={[0.72, 0.16]} />
                <meshBasicMaterial color="#4e7a4a" toneMapped={false} />
              </mesh>
            ))}
          </group>
        );
      })}
      {/* mullions */}
      <mesh position={[0, 0, 0.14]}>
        <planeGeometry args={[0.07, 2.7]} />
        <meshBasicMaterial color="#e9e1cf" toneMapped={false} />
      </mesh>
      <mesh position={[0, 0, 0.14]}>
        <planeGeometry args={[3.9, 0.07]} />
        <meshBasicMaterial color="#e9e1cf" toneMapped={false} />
      </mesh>
      {/* sill */}
      <group position={[0, -1.6, 0.2]}>
        <PaperRect width={4.5} height={0.16} color="#d8cfb9" seed="sill" thickness={0.14} border={0.04} />
      </group>
    </group>
  );
};

/* --------------------------------------------------------- desk dressing */
const DeskLaptop: React.FC<{ readonly position: [number, number, number] }> = ({
  position,
}) => {
  const texture = useMemo(() => createScreenChartTexture("office-down", true), []);

  return (
    <group position={position}>
      <group rotation={[-0.42, 0, 0]}>
        <PaperRect width={1.1} height={0.68} color="#c3c8d0" seed="lap-base" thickness={0.06} border={0.035} radius={0.05} />
        {/* keys */}
        {Array.from({ length: 4 }).map((_, r) => (
          <mesh key={r} position={[0, 0.16 - r * 0.1, 0.05]}>
            <planeGeometry args={[0.84, 0.05]} />
            <meshBasicMaterial color="#9aa1ad" toneMapped={false} />
          </mesh>
        ))}
      </group>
      <group position={[0, 0.44, -0.2]} rotation={[0.2, 0, 0]}>
        <PaperRect width={1.12} height={0.76} color="#8d949f" seed="lap-lid" thickness={0.06} border={0.035} radius={0.05} />
        <mesh position={[0, 0, 0.065]}>
          <planeGeometry args={[0.96, 0.6]} />
          <meshStandardMaterial map={texture} roughness={0.5} emissiveIntensity={0} />
        </mesh>
      </group>
    </group>
  );
};

const CoffeeCup: React.FC<{ readonly position: [number, number, number] }> = ({
  position,
}) => (
  <group position={position}>
    <mesh castShadow receiveShadow>
      <cylinderGeometry args={[0.13, 0.1, 0.26, 18]} />
      <meshStandardMaterial color="#f3ece0" roughness={0.9} />
    </mesh>
    <mesh position={[0, 0.13, 0]}>
      <cylinderGeometry args={[0.125, 0.125, 0.02, 18]} />
      <meshStandardMaterial color="#6b4a33" roughness={0.6} />
    </mesh>
    <mesh position={[0.15, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
      <torusGeometry args={[0.06, 0.018, 8, 18]} />
      <meshStandardMaterial color="#f3ece0" roughness={0.9} />
    </mesh>
  </group>
);

const BookStack: React.FC<{
  readonly position: [number, number, number];
  readonly titles?: readonly string[];
}> = ({
  position,
  titles = ["30-YEAR TREASURIES", "YIELD CURVE", "CPI 1998"],
}) => {
  const colors = ["#2f3a52", "#8c4a52", "#4e7a4a"];

  return (
    <group position={position}>
      {titles.map((title, i) => {
        const texture = createBookSpineTexture(title, colors[i % colors.length], "#f4efe2");
        const tilt = (random(`book-${i}`) - 0.5) * 0.08;
        return (
          <group key={title} position={[0, i * 0.17, 0]} rotation={[0, 0, tilt]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[1.3, 0.16, 0.8]} />
              <meshStandardMaterial color={colors[i % colors.length]} roughness={0.92} />
            </mesh>
            <mesh position={[0, 0, 0.405]}>
              <planeGeometry args={[1.28, 0.15]} />
              <meshStandardMaterial map={texture} roughness={0.95} side={THREE.FrontSide} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

const WallClock: React.FC<{ readonly position: [number, number, number] }> = ({
  position,
}) => {
  const stepped = useSteppedFrame();
  // One stepped tick per second — calm, never strobing.
  const tick = Math.floor(stepped / 30) * ((Math.PI * 2) / 12);

  return (
    <group position={position}>
      <PaperDisc radius={0.42} color="#f4efe2" seed="clock" thickness={0.12} border={0.05} />
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return (
          <mesh
            key={i}
            position={[Math.cos(a) * 0.32, Math.sin(a) * 0.32, 0.07]}
            rotation={[0, 0, a]}
          >
            <planeGeometry args={[0.07, 0.02]} />
            <meshBasicMaterial color="#5a616e" toneMapped={false} />
          </mesh>
        );
      })}
      <mesh position={[0, 0, 0.08]} rotation={[0, 0, -tick]}>
        <planeGeometry args={[0.03, 0.46]} />
        <meshBasicMaterial color="#23262e" toneMapped={false} />
      </mesh>
      <mesh position={[0, 0, 0.085]} rotation={[0, 0, 0.9]}>
        <planeGeometry args={[0.03, 0.3]} />
        <meshBasicMaterial color="#23262e" toneMapped={false} />
      </mesh>
    </group>
  );
};

/* -------------------------------------------------------------- export */
export const OfficeInterior: React.FC<{
  readonly wallColor?: string;
  readonly deskY?: number;
  readonly from?: number;
  readonly children?: React.ReactNode;
}> = ({ wallColor = "#dfd6c2", deskY = -1.5, from = 0, children }) => {
  const deskGrain = usePaperGrain("#9c7b55", "office-desk", 0.16);

  return (
    <group>
      <PanelWall color={wallColor} />

      <Whiteboard position={[-3.3, 0.95, -2.5]} from={from + 10} />
      <RatesGauge position={[2.2, 0.9, -2.5]} from={from + 16} />
      <OfficeWindow position={[5.6, 0.9, -2.5]} />
      <WallClock position={[-6.6, 1.7, -2.5]} />

      {/* desk */}
      <group position={[1.2, deskY, 0.3]}>
        <PaperRect
          width={5.0}
          height={0.26}
          color="#9c7b55"
          texture={deskGrain}
          seed="office-desktop"
          thickness={0.5}
          border={0.05}
        />
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 2.2, -0.62, -0.05]}>
            <PaperRect width={0.22} height={1.0} color="#7d6044" seed={`office-leg-${s}`} thickness={0.2} border={0.04} />
          </group>
        ))}

        <DeskLaptop position={[-0.9, 0.5, 0.3]} />
        <CoffeeCup position={[0.5, 0.27, 0.35]} />
        <BookStack position={[1.7, 0.22, 0.2]} />
      </group>

      {children}
    </group>
  );
};
