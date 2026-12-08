import React, { useMemo } from "react";
import { interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { PaperDisc, PaperRect } from "../../PaperCutoutMesh";
import { PALETTE, usePaperGrain, useSteppedFrame } from "../PaperSceneBase";
import { createSignTexture } from "../../SignTexture";

/**
 * Scene Archetype A — Street / Exterior.
 *
 * A multi-layered paper diorama: a far plaster skyline, a row of multi-storey
 * brick storefronts with lit shop windows, hanging bunting, awnings, and a
 * foreground band of streetlights, planters and bins. Every layer sits on its
 * own Z plane so the warm key light drops real cast shadows between them.
 *
 * All motion is frame-driven; bunting and foliage sway on the stepped
 * stop-motion cadence only, never on a timer.
 */

type Shop = {
  readonly x: number;
  readonly w: number;
  readonly h: number;
  readonly wall: string;
  readonly trim: string;
  readonly awning: string;
  readonly sign: string;
  readonly floors: number;
  readonly brick: boolean;
};

const SHOPS: readonly Shop[] = [
  {
    x: -7.2,
    w: 3.5,
    h: 5.4,
    wall: "#b8705a",
    trim: "#f1e7d6",
    awning: "#3f6f68",
    sign: "BARBER",
    floors: 2,
    brick: true,
  },
  {
    x: -3.5,
    w: 3.2,
    h: 4.6,
    wall: "#e5d8bd",
    trim: "#c2a375",
    awning: "#c2412f",
    sign: "BAKERY",
    floors: 2,
    brick: false,
  },
  {
    x: 0.1,
    w: 3.6,
    h: 6.0,
    wall: "#9fae9a",
    trim: "#f1e7d6",
    awning: "#2f3a52",
    sign: "GROCER",
    floors: 3,
    brick: false,
  },
  {
    x: 3.9,
    w: 3.2,
    h: 4.9,
    wall: "#c9a07a",
    trim: "#efe6d4",
    awning: "#e3b74e",
    sign: "BOOKS",
    floors: 2,
    brick: true,
  },
  {
    x: 7.4,
    w: 3.4,
    h: 5.6,
    wall: "#a4714f",
    trim: "#f2e9d9",
    awning: "#4f7fb5",
    sign: "CAFE",
    floors: 2,
    brick: true,
  },
];

/* ----------------------------------------------------------- one shop */
const Storefront: React.FC<{ readonly shop: Shop; readonly baseY: number }> = ({
  shop,
  baseY,
}) => {
  const stepped = useSteppedFrame();
  const wall = usePaperGrain(shop.wall, `wall-${shop.sign}`, 0.16);
  const signTexture = useMemo(
    () => createSignTexture(shop.sign, shop.trim, "#23262e"),
    [shop.sign, shop.trim],
  );

  const windowY = baseY + 1.05;

  return (
    <group position={[shop.x, baseY + shop.h / 2, -2.2]}>
      {/* facade */}
      <PaperRect
        width={shop.w}
        height={shop.h}
        color={shop.wall}
        texture={wall}
        seed={`facade-${shop.sign}`}
        thickness={0.22}
        border={0.06}
        radius={0.04}
      />

      {/* brick courses, painted as thin paper strips */}
      {shop.brick
        ? Array.from({ length: Math.floor(shop.h / 0.3) }).map((_, i) => (
            <mesh
              key={i}
              position={[0, shop.h / 2 - 0.22 - i * 0.3, 0.125]}
            >
              <planeGeometry args={[shop.w * 0.96, 0.02]} />
              <meshBasicMaterial
                color="rgb(120,80,66)"
                toneMapped={false}
                transparent
                opacity={0.35}
              />
            </mesh>
          ))
        : null}

      {/* cornice */}
      <group position={[0, shop.h / 2 + 0.1, 0.12]}>
        <PaperRect
          width={shop.w + 0.26}
          height={0.26}
          color={shop.trim}
          seed={`cornice-${shop.sign}`}
          thickness={0.14}
          border={0.04}
        />
      </group>

      {/* upper-floor windows */}
      {Array.from({ length: shop.floors }).map((_, f) =>
        [-1, 1].map((s) => {
          const wy = shop.h / 2 - 0.9 - f * 1.15;
          const lit =
            random(`${shop.sign}-lit-${f}-${s}`) >
            0.45 + Math.sin(stepped * 0.02 + f) * 0.05;
          return (
            <group key={`${f}-${s}`} position={[s * shop.w * 0.24, wy, 0.13]}>
              <PaperRect
                width={shop.w * 0.3}
                height={0.72}
                color={shop.trim}
                seed={`win-${shop.sign}-${f}-${s}`}
                thickness={0.06}
                border={0.03}
              />
              <mesh position={[0, 0, 0.055]}>
                <planeGeometry args={[shop.w * 0.22, 0.56]} />
                <meshBasicMaterial
                  color={lit ? "#f6dca6" : "#4b5768"}
                  toneMapped={false}
                />
              </mesh>
              {/* sash bars */}
              <mesh position={[0, 0, 0.06]}>
                <planeGeometry args={[shop.w * 0.22, 0.025]} />
                <meshBasicMaterial color={shop.trim} toneMapped={false} />
              </mesh>
              <mesh position={[0, 0, 0.06]}>
                <planeGeometry args={[0.025, 0.56]} />
                <meshBasicMaterial color={shop.trim} toneMapped={false} />
              </mesh>
            </group>
          );
        }),
      )}

      {/* shop sign board */}
      <group position={[0, baseY + 2.25 - (baseY + shop.h / 2) + shop.h / 2, 0.2]}>
        <group position={[0, -shop.h / 2 + 2.5, 0]}>
          <PaperRect
            width={shop.w * 0.82}
            height={0.52}
            color={shop.trim}
            texture={signTexture}
            seed={`sign-${shop.sign}`}
            thickness={0.1}
            border={0.04}
          />
        </group>
      </group>

      {/* striped awning, tilted forward */}
      <group
        position={[0, -shop.h / 2 + 2.0, 0.34]}
        rotation={[-0.42, 0, 0]}
      >
        <PaperRect
          width={shop.w * 0.9}
          height={0.6}
          color={shop.awning}
          seed={`awn-${shop.sign}`}
          thickness={0.08}
          border={0.04}
        />
        {Array.from({ length: 6 }).map((_, i) => (
          <mesh
            key={i}
            position={[-shop.w * 0.36 + i * shop.w * 0.145, 0, 0.05]}
          >
            <planeGeometry args={[shop.w * 0.07, 0.58]} />
            <meshBasicMaterial color="#f5efe2" toneMapped={false} />
          </mesh>
        ))}
      </group>

      {/* ground-floor display window with colourful goods */}
      <group position={[0, windowY - (baseY + shop.h / 2) + 0.2, 0.16]}>
        <PaperRect
          width={shop.w * 0.72}
          height={1.5}
          color={shop.trim}
          seed={`disp-${shop.sign}`}
          thickness={0.07}
          border={0.035}
        />
        <mesh position={[0, 0, 0.06]}>
          <planeGeometry args={[shop.w * 0.62, 1.32]} />
          <meshBasicMaterial color="#d8e2e8" toneMapped={false} />
        </mesh>
        {/* stacked goods boxes */}
        {Array.from({ length: 5 }).map((_, i) => {
          const bw = 0.2 + random(`${shop.sign}-bw-${i}`) * 0.18;
          const bh = 0.18 + random(`${shop.sign}-bh-${i}`) * 0.26;
          const colors = ["#c2412f", "#e3b74e", "#4f7fb5", "#6b9c6b", "#b86fa0"];
          return (
            <group
              key={i}
              position={[
                -shop.w * 0.26 + i * shop.w * 0.13,
                -0.52 + bh / 2,
                0.08,
              ]}
            >
              <PaperRect
                width={bw}
                height={bh}
                color={colors[i % colors.length]}
                seed={`good-${shop.sign}-${i}`}
                thickness={0.05}
                border={0.022}
              />
            </group>
          );
        })}
        {/* glass highlight */}
        <mesh position={[-shop.w * 0.12, 0.2, 0.09]} rotation={[0, 0, 0.5]}>
          <planeGeometry args={[0.12, 1.1]} />
          <meshBasicMaterial
            color="#ffffff"
            toneMapped={false}
            transparent
            opacity={0.3}
          />
        </mesh>
      </group>

      {/* door */}
      <group position={[shop.w * 0.3, -shop.h / 2 + 0.78, 0.16]}>
        <PaperRect
          width={0.58}
          height={1.5}
          color={shop.awning}
          seed={`door-${shop.sign}`}
          thickness={0.08}
          border={0.035}
        />
        <mesh position={[0.18, 0, 0.06]}>
          <circleGeometry args={[0.045, 14]} />
          <meshBasicMaterial color={PALETTE.gold} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
};

/* ------------------------------------------------------------ bunting */
const Bunting: React.FC<{
  readonly y: number;
  readonly z: number;
  readonly from: number;
  readonly to: number;
  readonly seed: string;
}> = ({ y, z, from, to, seed }) => {
  const stepped = useSteppedFrame();
  const count = 22;
  const colors = ["#c2412f", "#e3b74e", "#4f7fb5", "#6b9c6b", "#f1e7d6"];

  return (
    <group position={[0, 0, z]}>
      {/* string */}
      <mesh position={[(from + to) / 2, y + 0.1, 0]}>
        <planeGeometry args={[to - from, 0.02]} />
        <meshBasicMaterial color="#8a7f6a" toneMapped={false} />
      </mesh>
      {Array.from({ length: count }).map((_, i) => {
        const t = i / (count - 1);
        const x = interpolate(t, [0, 1], [from, to]);
        // Gentle catenary droop plus a very slow sway.
        const droop = Math.sin(t * Math.PI) * 0.34;
        const sway = Math.sin(stepped * 0.03 + i * 0.5) * 0.035;

        return (
          <group
            key={i}
            position={[x, y - droop, 0]}
            rotation={[0, 0, sway]}
          >
            <mesh castShadow receiveShadow position={[0, -0.14, 0]}>
              <coneGeometry args={[0.1, 0.28, 3]} />
              <meshStandardMaterial
                color={colors[i % colors.length]}
                roughness={0.9}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

/* ----------------------------------------------------- street dressing */
const PottedPlant: React.FC<{
  readonly position: [number, number, number];
  readonly seed: string;
}> = ({ position, seed }) => {
  const stepped = useSteppedFrame();
  const sway = Math.sin(stepped * 0.04 + random(`${seed}-p`) * 6) * 0.025;

  return (
    <group position={position}>
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[0.22, 0.17, 0.34, 16]} />
        <meshStandardMaterial color="#b4714f" roughness={0.9} />
      </mesh>
      <group position={[0, 0.2, 0]} rotation={[0, 0, sway]}>
        {Array.from({ length: 6 }).map((_, i) => {
          const a = -0.9 + i * 0.36;
          return (
            <group key={i} rotation={[0, 0, a]}>
              <mesh castShadow position={[0, 0.3, i * 0.012]}>
                <capsuleGeometry args={[0.07, 0.34, 3, 8]} />
                <meshStandardMaterial
                  color={i % 2 === 0 ? "#4e7a4a" : "#6b9c6b"}
                  roughness={0.95}
                />
              </mesh>
            </group>
          );
        })}
      </group>
    </group>
  );
};

const StreetLamp: React.FC<{ readonly position: [number, number, number] }> = ({
  position,
}) => (
  <group position={position}>
    <mesh castShadow receiveShadow position={[0, 1.5, 0]}>
      <cylinderGeometry args={[0.06, 0.09, 3.0, 12]} />
      <meshStandardMaterial color="#39404c" roughness={0.75} />
    </mesh>
    <group position={[0, 3.1, 0]}>
      <mesh castShadow receiveShadow>
        <coneGeometry args={[0.26, 0.4, 4]} />
        <meshStandardMaterial color="#2f3540" roughness={0.7} />
      </mesh>
      <mesh position={[0, -0.18, 0]}>
        <sphereGeometry args={[0.16, 14, 12]} />
        <meshBasicMaterial color="#ffe6a8" toneMapped={false} />
      </mesh>
    </group>
  </group>
);

const TrashBin: React.FC<{ readonly position: [number, number, number] }> = ({
  position,
}) => (
  <group position={position}>
    <mesh castShadow receiveShadow>
      <cylinderGeometry args={[0.26, 0.22, 0.72, 14]} />
      <meshStandardMaterial color="#59616e" roughness={0.9} />
    </mesh>
    <mesh castShadow position={[0, 0.4, 0]}>
      <cylinderGeometry args={[0.29, 0.29, 0.08, 14]} />
      <meshStandardMaterial color="#444c58" roughness={0.85} />
    </mesh>
  </group>
);

/* ------------------------------------------------------------- export */
export const StreetBackdrop: React.FC<{
  /** Vertical position of the pavement. */
  readonly baseY?: number;
  /** Frame the facades settle in. */
  readonly from?: number;
  readonly children?: React.ReactNode;
}> = ({ baseY = -2.4, from = 0, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const road = usePaperGrain("#cfc7b6", "street-road", 0.14);

  // Everything settles in with one high-damping spring — no bounce.
  const settle = spring({
    frame: frame - from,
    fps,
    config: { damping: 24, stiffness: 120, mass: 1 },
    durationInFrames: 36,
  });

  const y = interpolate(settle, [0, 1], [-0.45, 0]);

  return (
    <group position={[0, y, 0]}>
      {/* distant plaster skyline */}
      <group position={[0, baseY + 2.6, -5.4]} scale={0.9}>
        {Array.from({ length: 12 }).map((_, i) => {
          const h = 2.2 + random(`sky-h-${i}`) * 3.4;
          return (
            <group key={i} position={[-9 + i * 1.65, h / 2, 0]}>
              <PaperRect
                width={1.2 + random(`sky-w-${i}`) * 0.5}
                height={h}
                color={i % 2 === 0 ? "#b9c2cc" : "#a7b2bf"}
                seed={`skyb-${i}`}
                thickness={0.08}
                border={0.04}
              />
            </group>
          );
        })}
      </group>

      {/* storefront row */}
      {SHOPS.map((shop) => (
        <Storefront key={shop.sign} shop={shop} baseY={baseY} />
      ))}

      {/* bunting strung across the street */}
      <Bunting y={baseY + 4.0} z={-1.1} from={-8.6} to={-0.4} seed="bunt-a" />
      <Bunting y={baseY + 4.2} z={-1.1} from={0.2} to={8.8} seed="bunt-b" />

      {/* pavement + kerb */}
      <mesh
        position={[0, baseY - 0.02, -0.4]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[36, 10]} />
        <meshStandardMaterial map={road} color="#cfc7b6" roughness={0.98} />
      </mesh>
      <group position={[0, baseY + 0.08, 1.4]}>
        <PaperRect
          width={34}
          height={0.16}
          color="#b7ae9c"
          seed="kerb"
          thickness={0.14}
          border={0}
        />
      </group>

      {/* foreground dressing */}
      <StreetLamp position={[-5.4, baseY, -0.6]} />
      <StreetLamp position={[4.6, baseY, -0.6]} />
      <PottedPlant position={[-2.0, baseY + 0.17, 0.2]} seed="plant-a" />
      <PottedPlant position={[2.4, baseY + 0.17, 0.2]} seed="plant-b" />
      <PottedPlant position={[6.6, baseY + 0.17, 0.1]} seed="plant-c" />
      <TrashBin position={[-6.6, baseY + 0.36, 0.1]} />
      <TrashBin position={[1.1, baseY + 0.36, -0.3]} />

      {/* manhole + paving detail */}
      <group position={[-0.8, baseY + 0.02, 0.9]} rotation={[-Math.PI / 2, 0, 0]}>
        <PaperDisc radius={0.32} color="#8a8273" seed="manhole" thickness={0.03} border={0} />
      </group>

      {children}
    </group>
  );
};
