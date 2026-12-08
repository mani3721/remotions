import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import React, { useMemo } from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  random,
  useCurrentFrame,
} from "remotion";
import * as THREE from "three";
import { LumiCharacter } from "./LumiCharacter";

/**
 * "NIGHT CITY" — 10 s vertical short (9:16, 30 fps = 300 frames)
 * Planned with the shot-director skill, built with the threejs / R3F skills.
 *
 * | # | Frames   | Beat                | Size/angle      | Move (one main move)              | Holds                         |
 * | 1 | 0–90     | Establish the city  | Wide, low angle | Pedestal/crane UP between towers  | Towers stay vertical, beacon centred |
 * | 2 | 90–180   | Scale + geography   | Medium-wide     | Truck RIGHT (screen dir: L→R)     | Beacon stays the far anchor   |
 * | 3 | 180–255  | Reveal the subject  | Medium → close  | Dolly IN toward beacon            | Lens fixed, no zoom           |
 * | 4 | 255–300  | Held moment + title | Static          | Locked-off hold, title fades in   | Beacon centred above title    |
 */
export const NIGHT_CITY_FRAMES = 300;

const BG = "#04060f";
const BEACON = new THREE.Vector3(0, 9, -40);

const ease = Easing.inOut(Easing.cubic);
const range = (f: number, a: number, b: number, from: number[], to: number[]) =>
  from.map((_, i) => interpolate(f, [a, b], [from[i], to[i]], {
    easing: ease,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  }));

const CameraRig: React.FC = () => {
  const frame = useCurrentFrame();
  const camera = useThree((s) => s.camera);

  let pos: number[];
  let look: number[];
  if (frame < 90) {
    pos = range(frame, 0, 90, [0, 0.8, 14], [0, 11, 12]);
    look = range(frame, 0, 90, [0, 6, -40], [0, 9, -40]);
  } else if (frame < 180) {
    pos = range(frame, 90, 180, [-9, 8, 6], [9, 8, 6]);
    look = [0, 9, -40];
  } else if (frame < 255) {
    pos = range(frame, 180, 255, [0, 9, 0], [0, 9, -24]);
    look = [0, 9, -40];
  } else {
    pos = [0, 9, -24];
    look = [0, 9, -40];
  }
  // Tiny handheld-free drift keeps frames alive without a second move.
  camera.position.set(pos[0], pos[1], pos[2]);
  camera.lookAt(look[0], look[1], look[2]);
  camera.updateProjectionMatrix();
  return null;
};

const City: React.FC = () => {
  const frame = useCurrentFrame();
  const towers = useMemo(() => {
    const list: { x: number; z: number; w: number; h: number; hue: number }[] = [];
    for (let i = 0; i < 90; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const lane = 4 + random(`x${i}`) * 14;
      if (Math.abs(side * lane) < 5 && 10 - random(`z${i}`) * 60 < -22) continue;
      list.push({
        x: side * lane,
        z: 10 - random(`z${i}`) * 60,
        w: 1.4 + random(`w${i}`) * 2.2,
        h: 4 + random(`h${i}`) * 18,
        hue: random(`c${i}`),
      });
    }
    return list;
  }, []);

  const pulse = 1 + Math.sin(frame * 0.18) * 0.12;

  return (
    <>
      <color attach="background" args={[BG]} />
      <fog attach="fog" args={[BG, 18, 70]} />
      <ambientLight intensity={0.35} color="#4a5a9a" />
      <pointLight position={BEACON.toArray()} intensity={900 * pulse} color="#ff7a3c" distance={80} decay={2} />
      <pointLight position={[0, 20, 20]} intensity={250} color="#3aa0ff" distance={80} decay={2} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -20]}>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#070a18" roughness={0.35} metalness={0.7} />
      </mesh>

      {towers.map((t, i) => (
        <mesh key={i} position={[t.x, t.h / 2, t.z]}>
          <boxGeometry args={[t.w, t.h, t.w]} />
          <meshStandardMaterial
            color="#0d1226"
            roughness={0.6}
            metalness={0.4}
            emissive={t.hue > 0.5 ? "#1b6fff" : "#ff4fa0"}
            emissiveIntensity={0.12 + t.hue * 0.18}
          />
        </mesh>
      ))}

      {/* rooftop for Lumi */}
      <mesh position={[0, 3, -31]}>
        <boxGeometry args={[3.2, 6, 3.2]} />
        <meshStandardMaterial color="#0d1226" roughness={0.6} metalness={0.4} emissive="#1b6fff" emissiveIntensity={0.2} />
      </mesh>
      <LumiCharacter position={[0, 6, -31]} scale={1.8} />

      <mesh position={BEACON.toArray()} scale={pulse}>
        <sphereGeometry args={[1.6, 48, 48]} />
        <meshBasicMaterial color="#ffb070" fog={false} />
      </mesh>
      {[1.6, 2.4, 3.6].map((k, i) => (
        <mesh key={i} position={BEACON.toArray()} scale={pulse * k}>
          <sphereGeometry args={[1.6, 32, 32]} />
          <meshBasicMaterial
            color="#ff7a3c"
            transparent
            opacity={0.1 / (i + 1)}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            fog={false}
          />
        </mesh>
      ))}
    </>
  );
};

export const NightCity10s: React.FC = () => {
  const frame = useCurrentFrame();
  const titleIn = interpolate(frame, [262, 285], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // Frame 0 is the poster: open on a composed frame, never black.
  const fadeOut = interpolate(frame, [292, 300], [1, 0.0], {
    extrapolateLeft: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      <ThreeCanvas
        width={1080}
        height={1920}
        camera={{ fov: 55, near: 0.1, far: 200, position: [0, 0.8, 14] }}
      >
        <CameraRig />
        <City />
      </ThreeCanvas>
      <AbsoluteFill
        style={{
          justifyContent: "flex-end",
          alignItems: "center",
          paddingBottom: 380,
          opacity: titleIn,
          transform: `translateY(${(1 - titleIn) * 24}px)`,
        }}
      >
        <div
          style={{
            fontFamily: "Helvetica Neue, Arial, sans-serif",
            fontWeight: 800,
            fontSize: 120,
            letterSpacing: 24,
            color: "#ffe2c8",
            textShadow: "0 0 40px #ff7a3c",
          }}
        >
          NIGHT CITY
        </div>
        <div
          style={{
            marginTop: 24,
            fontFamily: "Helvetica Neue, Arial, sans-serif",
            fontSize: 38,
            letterSpacing: 14,
            color: "#9ab6ff",
          }}
        >
          FOLLOW THE LIGHT
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: 1 - fadeOut }} />
    </AbsoluteFill>
  );
};
