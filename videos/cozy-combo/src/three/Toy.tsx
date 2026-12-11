// A chunky, toy-like footballer built from spheres and capsules, coloured from the Cozy UI palette tokens.
import { useMemo } from "react";
import * as THREE from "three";

export type ToyLook = {
  jersey: string;
  jerseyWall: string;
  shorts: string;
  skin: string;
  hair: string;
  /** What makes each character recognisable at a glance. */
  topper: "sprout" | "ears" | "beanie" | "cap";
  /** A goalkeeper gets big gloves. */
  gloves?: string;
  scale?: number;
};

export type ToyPose = {
  /** Running phase in cycles; 0 when standing. */
  run?: number;
  /** How much of the run cycle shows (0 standing, 1 full stride). */
  stride?: number;
  /** Extra hop height. */
  hop?: number;
  /** Kicking leg swing, 0..1. */
  kick?: number;
  /** Lean forward (radians). */
  lean?: number;
  /** Side tilt (radians), e.g. a stumble or a dive. */
  tilt?: number;
  /** Arms up for a cheer, 0..1. */
  cheer?: number;
  /** Squash on landing, 0..1. */
  squash?: number;
  /** Eyes: "open", "focus" (determined) or "happy" (closed arcs). */
  eyes?: "open" | "focus" | "happy";
};

function useMat(color: string, rough = 0.55) {
  return useMemo(() => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0 }), [color, rough]);
}

export function Toy({ look, pose = {}, position = [0, 0, 0], facing = 0 }: { look: ToyLook; pose?: ToyPose; position?: [number, number, number]; facing?: number }) {
  const { run = 0, stride = 0, hop = 0, kick = 0, lean = 0, tilt = 0, cheer = 0, squash = 0, eyes = "open" } = pose;
  const s = look.scale ?? 1;
  const jersey = useMat(look.jersey);
  const shorts = useMat(look.shorts);
  const skin = useMat(look.skin, 0.7);
  const hair = useMat(look.hair, 0.8);
  const dark = useMat("#2B1A10", 0.4);
  const white = useMat("#FFFFFF", 0.3);
  const cheek = useMat("#F2A08C", 0.8);
  const shoe = useMat(look.jerseyWall, 0.5);
  const glove = useMat(look.gloves ?? look.skin, 0.6);

  const phase = run * Math.PI * 2;
  const legSwing = Math.sin(phase) * 0.7 * stride;
  const bob = Math.abs(Math.sin(phase)) * 0.12 * stride + hop;
  const kickSwing = -Math.sin(kick * Math.PI) * 1.4;
  const armL = cheer > 0 ? -2.6 * cheer : -legSwing * 0.8;
  const armR = cheer > 0 ? 2.6 * cheer : legSwing * 0.8;
  const sq = 1 - squash * 0.18;

  return (
    <group position={position} rotation={[0, facing, 0]} scale={s}>
      <group position={[0, bob, 0]} rotation={[lean, 0, tilt]} scale={[1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq)]}>
        {/* legs: pivot at the hip */}
        <group position={[0.18, 0.62, 0]} rotation={[legSwing, 0, 0]}>
          <mesh material={skin} position={[0, -0.25, 0]} castShadow><capsuleGeometry args={[0.11, 0.25, 6, 12]} /></mesh>
          <mesh material={shoe} position={[0, -0.5, 0.07]} scale={[1, 0.7, 1.35]} castShadow><sphereGeometry args={[0.15, 16, 12]} /></mesh>
        </group>
        <group position={[-0.18, 0.62, 0]} rotation={[-legSwing + kickSwing, 0, 0]}>
          <mesh material={skin} position={[0, -0.25, 0]} castShadow><capsuleGeometry args={[0.11, 0.25, 6, 12]} /></mesh>
          <mesh material={shoe} position={[0, -0.5, 0.07]} scale={[1, 0.7, 1.35]} castShadow><sphereGeometry args={[0.15, 16, 12]} /></mesh>
        </group>
        {/* shorts + jersey: a chunky bean */}
        <mesh material={shorts} position={[0, 0.66, 0]} scale={[1, 0.55, 0.85]} castShadow><sphereGeometry args={[0.36, 20, 16]} /></mesh>
        <mesh material={jersey} position={[0, 0.98, 0]} scale={[1, 1.05, 0.85]} castShadow><capsuleGeometry args={[0.34, 0.22, 8, 20]} /></mesh>
        <mesh material={white} position={[0, 1.02, 0.29]} scale={[1, 1, 0.3]}><torusGeometry args={[0.12, 0.035, 8, 20]} /></mesh>
        {/* arms: pivot at the shoulder */}
        <group position={[0.38, 1.12, 0]} rotation={[armR * 0.3, 0, -0.35 - Math.max(0, cheer) * 1.1]}>
          <mesh material={jersey} position={[0, -0.18, 0]} castShadow><capsuleGeometry args={[0.1, 0.22, 6, 12]} /></mesh>
          <mesh material={glove} position={[0, -0.38, 0]} scale={look.gloves ? 1.6 : 1}><sphereGeometry args={[0.1, 12, 10]} /></mesh>
        </group>
        <group position={[-0.38, 1.12, 0]} rotation={[armL * 0.3, 0, 0.35 + Math.max(0, cheer) * 1.1]}>
          <mesh material={jersey} position={[0, -0.18, 0]} castShadow><capsuleGeometry args={[0.1, 0.22, 6, 12]} /></mesh>
          <mesh material={glove} position={[0, -0.38, 0]} scale={look.gloves ? 1.6 : 1}><sphereGeometry args={[0.1, 12, 10]} /></mesh>
        </group>
        {/* head: big and round */}
        <group position={[0, 1.72, 0]}>
          <mesh material={skin} castShadow><sphereGeometry args={[0.52, 32, 24]} /></mesh>
          {/* hair cap */}
          <mesh material={hair} position={[0, 0.12, -0.04]} scale={[1.04, 0.85, 1.04]}><sphereGeometry args={[0.52, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.48]} /></mesh>
          <Eyes kind={eyes} dark={dark} white={white} />
          <mesh material={cheek} position={[0.3, -0.12, 0.4]} scale={[1, 0.6, 0.4]}><sphereGeometry args={[0.07, 12, 10]} /></mesh>
          <mesh material={cheek} position={[-0.3, -0.12, 0.4]} scale={[1, 0.6, 0.4]}><sphereGeometry args={[0.07, 12, 10]} /></mesh>
          <Topper kind={look.topper} color={look.hair} accent={look.jersey} />
        </group>
      </group>
      {/* soft contact shadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.011, 0]} scale={1 - Math.min(0.5, bob * 0.8)}>
        <circleGeometry args={[0.5, 24]} />
        <meshBasicMaterial color="#3B2618" transparent opacity={0.22} depthWrite={false} />
      </mesh>
    </group>
  );
}

function Eyes({ kind, dark, white }: { kind: "open" | "focus" | "happy"; dark: THREE.Material; white: THREE.Material }) {
  if (kind === "happy") {
    return (
      <>
        {[0.17, -0.17].map((x) => (
          <mesh key={x} material={dark} position={[x, 0.02, 0.47]} rotation={[0, 0, Math.PI]}><torusGeometry args={[0.06, 0.018, 8, 16, Math.PI]} /></mesh>
        ))}
      </>
    );
  }
  const squint = kind === "focus" ? 0.6 : 1;
  return (
    <>
      {[0.17, -0.17].map((x) => (
        <group key={x} position={[x, 0.02, 0.45]}>
          <mesh material={dark} scale={[1, squint * 1.25, 0.6]}><sphereGeometry args={[0.075, 16, 12]} /></mesh>
          <mesh material={white} position={[0.025, 0.03 * squint, 0.04]}><sphereGeometry args={[0.022, 8, 8]} /></mesh>
          {kind === "focus" && (
            <mesh material={dark} position={[0, 0.12, 0.02]} rotation={[0, 0, x > 0 ? 0.35 : -0.35]}><boxGeometry args={[0.16, 0.035, 0.03]} /></mesh>
          )}
        </group>
      ))}
    </>
  );
}

function Topper({ kind, color, accent }: { kind: ToyLook["topper"]; color: string; accent: string }) {
  if (kind === "sprout") {
    return (
      <group position={[0, 0.52, 0]}>
        <mesh position={[0, 0.08, 0]}><cylinderGeometry args={[0.025, 0.03, 0.18, 8]} /><meshStandardMaterial color="#4F7330" /></mesh>
        <mesh position={[0.1, 0.18, 0]} rotation={[0, 0, -0.7]} scale={[1, 0.45, 0.6]}><sphereGeometry args={[0.12, 12, 10]} /><meshStandardMaterial color="#8DB84A" /></mesh>
        <mesh position={[-0.1, 0.16, 0]} rotation={[0, 0, 0.7]} scale={[1, 0.45, 0.6]}><sphereGeometry args={[0.1, 12, 10]} /><meshStandardMaterial color="#8DB84A" /></mesh>
      </group>
    );
  }
  if (kind === "ears") {
    return (
      <>
        {[0.3, -0.3].map((x) => (
          <mesh key={x} position={[x, 0.42, -0.02]} rotation={[0, 0, x > 0 ? -0.35 : 0.35]}><coneGeometry args={[0.14, 0.26, 4]} /><meshStandardMaterial color={color} roughness={0.8} /></mesh>
        ))}
      </>
    );
  }
  if (kind === "beanie") {
    return (
      <group position={[0, 0.3, 0]}>
        <mesh scale={[1.06, 0.7, 1.06]}><sphereGeometry args={[0.5, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color={accent} roughness={0.9} /></mesh>
        <mesh position={[0, 0.38, 0]}><sphereGeometry args={[0.1, 12, 10]} /><meshStandardMaterial color="#FFF8E7" roughness={1} /></mesh>
      </group>
    );
  }
  return (
    <group position={[0, 0.32, 0]}>
      <mesh scale={[1.05, 0.6, 1.05]}><sphereGeometry args={[0.5, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color={accent} roughness={0.7} /></mesh>
      <mesh position={[0, -0.02, 0.42]} rotation={[-0.2, 0, 0]} scale={[1, 0.15, 0.8]}><cylinderGeometry args={[0.3, 0.3, 0.1, 20, 1, false, -Math.PI / 2, Math.PI]} /><meshStandardMaterial color={accent} roughness={0.7} /></mesh>
    </group>
  );
}
