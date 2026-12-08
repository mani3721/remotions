import React from "react";
import { useCurrentFrame } from "remotion";

/**
 * "Lumi" — a small hooded wanderer carrying a lantern.
 * Silhouette: tall rounded hood + flared coat (readable as a shape against the glow).
 * Palette: deep indigo coat, warm orange scarf + lantern, cyan visor eyes.
 * Built from primitives, ~1.2 units tall; faces -Z by default (toward the beacon).
 */
export const LumiCharacter: React.FC<{
  position?: [number, number, number];
  scale?: number;
}> = ({ position = [0, 0, 0], scale = 1 }) => {
  const frame = useCurrentFrame();
  const breathe = Math.sin(frame * 0.09) * 0.015;
  const scarfWave = Math.sin(frame * 0.2);
  const lanternSwing = Math.sin(frame * 0.12) * 0.08;

  return (
    <group position={position} scale={scale}>
      {/* coat: flared cone */}
      <mesh position={[0, 0.42, 0]} scale={[1, 1 + breathe, 1]}>
        <coneGeometry args={[0.36, 0.84, 24]} />
        <meshStandardMaterial color="#1a2150" roughness={0.7} />
      </mesh>
      {/* hem trim */}
      <mesh position={[0, 0.03, 0]}>
        <torusGeometry args={[0.355, 0.02, 8, 32]} rotation-x={Math.PI / 2} />
        <meshStandardMaterial color="#ff9b54" emissive="#ff7a3c" emissiveIntensity={0.6} />
      </mesh>
      {/* head / hood */}
      <mesh position={[0, 1.02 + breathe, 0]}>
        <sphereGeometry args={[0.27, 32, 32]} />
        <meshStandardMaterial color="#232b66" roughness={0.6} />
      </mesh>
      {/* hood peak */}
      <mesh position={[0, 1.27 + breathe, 0.02]} rotation={[0.25, 0, 0]}>
        <coneGeometry args={[0.15, 0.22, 16]} />
        <meshStandardMaterial color="#232b66" roughness={0.6} />
      </mesh>
      {/* face shadow + visor eyes (front = -Z) */}
      <mesh position={[0, 1.0 + breathe, -0.17]}>
        <sphereGeometry args={[0.2, 24, 24]} />
        <meshBasicMaterial color="#05060f" />
      </mesh>
      {[-0.07, 0.07].map((x) => (
        <mesh key={x} position={[x, 1.02 + breathe, -0.355]}>
          <sphereGeometry args={[0.032, 12, 12]} />
          <meshBasicMaterial color="#5ff2ff" fog={false} />
        </mesh>
      ))}
      {/* scarf ring + trailing tail */}
      <mesh position={[0, 0.78, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.2, 0.06, 12, 32]} />
        <meshStandardMaterial color="#ff7a3c" emissive="#ff5a1c" emissiveIntensity={0.4} />
      </mesh>
      <mesh position={[0.1, 0.62, 0.22]} rotation={[0.4 + scarfWave * 0.15, scarfWave * 0.2, 0.15]}>
        <boxGeometry args={[0.1, 0.4, 0.03]} />
        <meshStandardMaterial color="#ff7a3c" emissive="#ff5a1c" emissiveIntensity={0.4} />
      </mesh>
      {/* arm + lantern (right side, forward) */}
      <group position={[0.3, 0.62, -0.1]} rotation={[-0.5, 0, lanternSwing]}>
        <mesh position={[0, -0.12, 0]}>
          <capsuleGeometry args={[0.045, 0.25, 6, 12]} />
          <meshStandardMaterial color="#1a2150" />
        </mesh>
        <group position={[0, -0.34, 0]}>
          <mesh>
            <sphereGeometry args={[0.08, 16, 16]} />
            <meshBasicMaterial color="#ffd9a0" fog={false} />
          </mesh>
          <mesh scale={2.2}>
            <sphereGeometry args={[0.08, 16, 16]} />
            <meshBasicMaterial color="#ffa050" transparent opacity={0.25} fog={false} />
          </mesh>
          <pointLight color="#ffb060" intensity={6} distance={4} decay={2} />
        </group>
      </group>
      {/* other arm */}
      <mesh position={[-0.3, 0.55, 0]} rotation={[0, 0, 0.35]}>
        <capsuleGeometry args={[0.045, 0.28, 6, 12]} />
        <meshStandardMaterial color="#1a2150" />
      </mesh>
    </group>
  );
};
