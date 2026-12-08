import React, { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";

/**
 * Extruded cardstock cutouts with a crisp white die-cut border.
 *
 * Each cutout is two extruded shapes: a slightly larger white "backing" card
 * sitting a hair behind the coloured face, which reads as the white paper
 * edge you get when you die-cut layered stock. Both layers cast and receive
 * shadows so the diorama self-shadows between Z-layers.
 */

export type PaperEdge = "clean" | "torn";

type BaseProps = {
  readonly color: string;
  readonly texture?: THREE.Texture | null;
  readonly thickness?: number;
  readonly border?: number;
  readonly borderColor?: string;
  readonly edge?: PaperEdge;
  readonly seed?: string;
  readonly roughness?: number;
};

const EXTRUDE_SETTINGS = (depth: number): THREE.ExtrudeGeometryOptions => ({
  depth,
  bevelEnabled: true,
  bevelThickness: 0.004,
  bevelSize: 0.004,
  bevelSegments: 1,
  curveSegments: 12,
});

/**
 * Walks a rectangle's perimeter, optionally jittering each step so the edge
 * looks hand-torn. Jitter is seeded, so it is stable across renders.
 */
const rectShape = (
  width: number,
  height: number,
  edge: PaperEdge,
  seed: string,
  radius: number,
): THREE.Shape => {
  const shape = new THREE.Shape();
  const hw = width / 2;
  const hh = height / 2;

  if (edge === "clean") {
    const r = Math.min(radius, hw, hh);
    shape.moveTo(-hw + r, -hh);
    shape.lineTo(hw - r, -hh);
    shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
    shape.lineTo(hw, hh - r);
    shape.quadraticCurveTo(hw, hh, hw - r, hh);
    shape.lineTo(-hw + r, hh);
    shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
    shape.lineTo(-hw, -hh + r);
    shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
    return shape;
  }

  // Torn edge: subdivide each side and nudge the points off the straight line.
  const amp = Math.min(width, height) * 0.035;
  const pts: THREE.Vector2[] = [];
  const corners: [number, number][] = [
    [-hw, -hh],
    [hw, -hh],
    [hw, hh],
    [-hw, hh],
  ];

  for (let c = 0; c < 4; c++) {
    const [x0, y0] = corners[c];
    const [x1, y1] = corners[(c + 1) % 4];
    const steps = 9;
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      const jx = (random(`${seed}-tx-${c}-${s}`) - 0.5) * amp;
      const jy = (random(`${seed}-ty-${c}-${s}`) - 0.5) * amp;
      pts.push(
        new THREE.Vector2(x0 + (x1 - x0) * t + jx, y0 + (y1 - y0) * t + jy),
      );
    }
  }

  shape.setFromPoints(pts);
  shape.closePath();
  return shape;
};

export type PaperRectProps = BaseProps & {
  readonly width: number;
  readonly height: number;
  readonly radius?: number;
};

export const PaperRect: React.FC<PaperRectProps> = ({
  width,
  height,
  color,
  texture = null,
  thickness = 0.06,
  border = 0.045,
  borderColor = "#ffffff",
  edge = "clean",
  seed = "paper",
  radius = 0.02,
  roughness = 0.92,
}) => {
  const faceGeo = useMemo(() => {
    const geo = new THREE.ExtrudeGeometry(
      rectShape(width, height, edge, seed, radius),
      EXTRUDE_SETTINGS(thickness),
    );
    geo.computeVertexNormals();
    return geo;
  }, [width, height, edge, seed, radius, thickness]);

  const borderGeo = useMemo(() => {
    if (border <= 0) {
      return null;
    }

    const geo = new THREE.ExtrudeGeometry(
      rectShape(
        width + border * 2,
        height + border * 2,
        edge,
        `${seed}-border`,
        radius,
      ),
      EXTRUDE_SETTINGS(thickness * 0.75),
    );
    geo.computeVertexNormals();
    return geo;
  }, [width, height, edge, seed, radius, thickness, border]);

  return (
    <group>
      {borderGeo ? (
        <mesh geometry={borderGeo} position={[0, 0, -thickness * 0.5]} castShadow receiveShadow>
          <meshStandardMaterial
            color={borderColor}
            roughness={0.95}
            metalness={0}
          />
        </mesh>
      ) : null}
      <mesh geometry={faceGeo} castShadow receiveShadow>
        <meshStandardMaterial
          color={color}
          map={texture ?? undefined}
          roughness={roughness}
          metalness={0}
        />
      </mesh>
    </group>
  );
};

export type PaperDiscProps = BaseProps & {
  readonly radius: number;
};

export const PaperDisc: React.FC<PaperDiscProps> = ({
  radius,
  color,
  texture = null,
  thickness = 0.05,
  border = 0.04,
  borderColor = "#ffffff",
  roughness = 0.75,
}) => {
  return (
    <group>
      {border > 0 ? (
        <mesh
          position={[0, 0, -thickness * 0.5]}
          rotation={[Math.PI / 2, 0, 0]}
          castShadow
          receiveShadow
        >
          <cylinderGeometry
            args={[radius + border, radius + border, thickness * 0.75, 40]}
          />
          <meshStandardMaterial color={borderColor} roughness={0.95} />
        </mesh>
      ) : null}
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius, thickness, 40]} />
        <meshStandardMaterial
          color={color}
          map={texture ?? undefined}
          roughness={roughness}
          metalness={0.08}
        />
      </mesh>
    </group>
  );
};

/**
 * A jagged paper arrow pointing up-and-right, used for the growth arrow.
 * Built from an explicit point list so the silhouette stays crisp.
 */
export const PaperArrow: React.FC<
  BaseProps & { readonly length: number; readonly width: number }
> = ({
  length,
  width,
  color,
  texture = null,
  thickness = 0.07,
  border = 0.04,
  borderColor = "#ffffff",
  seed = "arrow",
  roughness = 0.9,
}) => {
  const build = useMemo(() => {
    const make = (grow: number) => {
      const w = width / 2 + grow;
      const headLen = length * 0.3 + grow;
      const headW = width * 1.5 + grow;
      const tail = -grow;
      const tip = length + grow;

      const pts: [number, number][] = [
        [tail, -w],
        [tip - headLen, -w],
        [tip - headLen, -headW],
        [tip, 0],
        [tip - headLen, headW],
        [tip - headLen, w],
        [tail, w],
      ];

      const shape = new THREE.Shape();
      pts.forEach(([x, y], i) => {
        // Small seeded jitter keeps the die-cut looking hand-made.
        const jx = (random(`${seed}-ax-${i}`) - 0.5) * 0.03;
        const jy = (random(`${seed}-ay-${i}`) - 0.5) * 0.03;
        if (i === 0) {
          shape.moveTo(x + jx, y + jy);
        } else {
          shape.lineTo(x + jx, y + jy);
        }
      });
      shape.closePath();

      const geo = new THREE.ExtrudeGeometry(
        shape,
        EXTRUDE_SETTINGS(grow > 0 ? thickness * 0.75 : thickness),
      );
      geo.computeVertexNormals();
      return geo;
    };

    return { face: make(0), border: border > 0 ? make(border) : null };
  }, [length, width, thickness, border, seed]);

  return (
    <group>
      {build.border ? (
        <mesh
          geometry={build.border}
          position={[0, 0, -thickness * 0.5]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color={borderColor} roughness={0.95} />
        </mesh>
      ) : null}
      <mesh geometry={build.face} castShadow receiveShadow>
        <meshStandardMaterial
          color={color}
          map={texture ?? undefined}
          roughness={roughness}
          metalness={0}
        />
      </mesh>
    </group>
  );
};
