// The 3D half of the video: a toy football pitch, four characters and a ball, all positioned from the current time.
import { useThree } from "@react-three/fiber";
import { useMemo } from "react";
import * as THREE from "three";
import { CUES, ease, lerp, lerp3, prog } from "../time";
import { Toy, type ToyLook } from "./Toy";

type V3 = [number, number, number];

const SKIN = "#F5C9A0";
export const LOOKS: Record<"pip" | "momo" | "biscuit" | "boulder", ToyLook> = {
  pip: { jersey: "#B04A2C", jerseyWall: "#8C3920", shorts: "#FBF4E2", skin: SKIN, hair: "#6B4226", topper: "sprout" },
  momo: { jersey: "#B04A2C", jerseyWall: "#8C3920", shorts: "#FBF4E2", skin: SKIN, hair: "#3B2618", topper: "ears" },
  biscuit: { jersey: "#5D7486", jerseyWall: "#43586A", shorts: "#E9C77E", skin: "#E8B98C", hair: "#8A5A35", topper: "beanie" },
  boulder: { jersey: "#4F7330", jerseyWall: "#3A5623", shorts: "#3B2618", skin: "#D9A27A", hair: "#2B1A10", topper: "cap", gloves: "#E9C77E", scale: 1.35 },
};

const GOAL_X = 9;
const facingTo = (from: V3, to: V3) => Math.atan2(to[0] - from[0], to[2] - from[2]);

/* ---------- choreography ---------- */

const PIP_SPOT: V3 = [-4, 0, 1];
const MOMO_RECEIVE: V3 = [0, 0, -1.5];
const MOMO_SPIN: V3 = [2.4, 0, -0.9];
const MOMO_SHOOT: V3 = [5.4, 0, 0];

function momoAt(t: number): V3 {
  if (t < CUES.kick1) return [0.9, 0, -2.6];
  if (t < CUES.receive) return lerp3([0.9, 0, -2.6], MOMO_RECEIVE, prog(t, CUES.kick1, CUES.receive, ease.inOut));
  if (t < 4.1) return lerp3(MOMO_RECEIVE, MOMO_SPIN, prog(t, CUES.receive, 4.1, ease.inOut));
  if (t < 4.8) return lerp3(MOMO_SPIN, [3.6, 0, -0.4], prog(t, 4.1, 4.8));
  if (t < 6) return lerp3([3.6, 0, -0.4], MOMO_SHOOT, prog(t, 4.8, 6, ease.out));
  if (t < CUES.goal) return MOMO_SHOOT;
  return lerp3(MOMO_SHOOT, [6.3, 0, 1.2], prog(t, CUES.goal, 9.2, ease.out));
}

function ballAt(t: number): V3 {
  const foot = (p: V3, ahead = 0.45): V3 => [p[0] + ahead, 0.18, p[2]];
  if (t < CUES.kick1) return foot(PIP_SPOT);
  if (t < CUES.receive) {
    // A lofted pass with a little spin on it.
    const u = prog(t, CUES.kick1, CUES.receive);
    const [x, , z] = lerp3(foot(PIP_SPOT), foot(MOMO_RECEIVE, 0.3), u);
    return [x, 0.18 + Math.sin(u * Math.PI) * 2.2, z];
  }
  if (t < 4.25) {
    const m = momoAt(t);
    return [m[0] + 0.45, 0.18 + Math.abs(Math.sin(t * 9)) * 0.08, m[2] + 0.1];
  }
  if (t < 4.9) {
    // Momo flicks it past the defender while spinning.
    const u = prog(t, 4.25, 4.9, ease.out);
    return [lerp(MOMO_SPIN[0] + 0.45, 4.3, u), 0.18 + Math.sin(u * Math.PI) * 0.7, lerp(-0.8, -0.2, u)];
  }
  if (t < CUES.shot) {
    const m = momoAt(t);
    return [m[0] + 0.45, 0.18, m[2] + 0.05];
  }
  if (t < CUES.net) {
    // The shot: low, fast, rising into the top corner.
    const u = prog(t, CUES.shot, CUES.net, (x) => 1 - Math.pow(1 - x, 1.6));
    const [x, , z] = lerp3(foot(MOMO_SHOOT), [GOAL_X + 0.6, 0, 1.1], u);
    return [x, 0.18 + u * 1.05 + Math.sin(u * Math.PI) * 0.35, z];
  }
  // In the net, then dropping.
  const u = prog(t, CUES.net, CUES.net + 0.6, ease.in);
  return [GOAL_X + 0.6 + Math.sin(prog(t, CUES.net, CUES.net + 0.2) * Math.PI) * 0.25, lerp(1.23, 0.18, u), 1.1];
}

function biscuitAt(t: number): { pos: V3; tilt: number; run: number } {
  const start: V3 = [5.2, 0, 0.6];
  const tackle: V3 = [3.3, 0, 0.45];
  if (t < 3.2) return { pos: start, tilt: 0, run: 0 };
  if (t < 4.35) return { pos: lerp3(start, tackle, prog(t, 3.2, 4.35, ease.inOut)), tilt: 0, run: 1 };
  // Wrong-footed by the spin: wobble, then a soft sit-down.
  const fall = prog(t, 4.4, 5.0, ease.back);
  return { pos: lerp3(tackle, [3.0, 0, 0.9], prog(t, 4.35, 5.0, ease.out)), tilt: fall * 1.15, run: 0 };
}

/* ---------- camera ---------- */

type Shot = { at: number; pos: V3; look: V3; fov: number };
// Times are seconds; the camera eases between neighbouring keys.
const SHOTS: Shot[] = [
  { at: 0, pos: [-9, 7.5, 12], look: [0, 0, 0], fov: 38 },
  { at: 1.5, pos: [-7, 4.5, 8], look: [-2, 0.6, 0], fov: 40 },
  { at: 2.4, pos: [-3.5, 4.2, 7.5], look: [-1.2, 1.2, -0.6], fov: 40 },
  { at: 3.3, pos: [-1, 3.4, 6.5], look: [1.2, 0.6, -0.8], fov: 40 },
  { at: 4.1, pos: [1.0, 2.6, 6.4], look: [2.9, 0.8, -0.7], fov: 42 },
  { at: 4.9, pos: [1.8, 2.8, 6.6], look: [3.4, 0.8, -0.6], fov: 42 },
  { at: 6.0, pos: [3.2, 2.4, 4.5], look: [5.4, 1.0, 0], fov: 42 },
  { at: 7.45, pos: [2.4, 2.0, -2.6], look: [7.5, 1.0, 0.4], fov: 46 },
  { at: 7.55, pos: [2.6, 1.9, -2.5], look: [8, 1.0, 0.5], fov: 50 },
  { at: 8.25, pos: [6.2, 1.6, -2.4], look: [9, 1.0, 0.6], fov: 44 },
  { at: 8.6, pos: [9.5, 3.2, 6.2], look: [6.4, 1.2, 0.8], fov: 40 },
  { at: 10, pos: [4.0, 3.0, 7.2], look: [6.3, 1.2, 1.0], fov: 38 },
];

function cameraAt(t: number): Shot {
  let i = 0;
  while (i < SHOTS.length - 2 && t >= SHOTS[i + 1].at) i++;
  const a = SHOTS[i];
  const b = SHOTS[i + 1];
  const u = prog(t, a.at, b.at, ease.inOut);
  return { at: t, pos: lerp3(a.pos, b.pos, u), look: lerp3(a.look, b.look, u), fov: lerp(a.fov, b.fov, u) };
}

function CameraRig({ t, tall }: { t: number; tall: boolean }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const shot = cameraAt(t);
  // A portrait frame sees less width: pull back along the view line and widen.
  const back = tall ? 1.55 : 1;
  const dir = new THREE.Vector3(...shot.pos).sub(new THREE.Vector3(...shot.look));
  const pos = new THREE.Vector3(...shot.look).add(dir.multiplyScalar(back));
  // A small shake on the shot and the net hit.
  const shake = Math.max(0, 1 - Math.abs(t - CUES.shot) / 0.18) * 0.08 + Math.max(0, 1 - Math.abs(t - CUES.net) / 0.25) * 0.12;
  pos.x += Math.sin(t * 91) * shake;
  pos.y += Math.cos(t * 77) * shake;
  camera.position.copy(pos);
  camera.fov = shot.fov + (tall ? 14 : 0);
  camera.updateProjectionMatrix();
  camera.lookAt(...shot.look);
  return null;
}

/* ---------- set ---------- */

function Pitch() {
  const stripes = useMemo(() => Array.from({ length: 12 }, (_, i) => i), []);
  const line = "#FFF8E7";
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <planeGeometry args={[120, 120]} />
        <meshStandardMaterial color="#7FA845" roughness={1} />
      </mesh>
      {stripes.map((i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[-11 + i * 2 + 1, 0, 0]}>
          <planeGeometry args={[2, 14]} />
          <meshStandardMaterial color={i % 2 ? "#8DB84A" : "#9CC45A"} roughness={1} />
        </mesh>
      ))}
      {/* touchlines, halfway line, centre circle, box */}
      {[
        { p: [0, 0.01, 7] as V3, s: [24, 0.12] },
        { p: [0, 0.01, -7] as V3, s: [24, 0.12] },
        { p: [0, 0.01, 0] as V3, s: [0.12, 14] },
        { p: [6.6, 0.01, 0] as V3, s: [0.12, 7] },
        { p: [7.8, 0.01, 3.5] as V3, s: [2.4, 0.12] },
        { p: [7.8, 0.01, -3.5] as V3, s: [2.4, 0.12] },
      ].map((l, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={l.p}>
          <planeGeometry args={l.s as [number, number]} />
          <meshBasicMaterial color={line} />
        </mesh>
      ))}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
        <ringGeometry args={[2.2, 2.32, 64]} />
        <meshBasicMaterial color={line} />
      </mesh>
    </group>
  );
}

function Goal({ t }: { t: number }) {
  const posts = "#FFF8E7";
  // The back of the net bulges where the ball hits, then settles.
  const hit = t < CUES.net ? 0 : Math.exp(-(t - CUES.net) * 3.2) * Math.cos((t - CUES.net) * 14);
  const net = useMemo(() => new THREE.PlaneGeometry(4, 1.8, 16, 8), []);
  const base = useMemo(() => Float32Array.from(net.attributes.position.array as Float32Array), [net]);
  const pos = net.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = base[i * 3];
    const y = base[i * 3 + 1];
    // Plane x maps to world z; hit point is at z = 1.1, y = 1.23 (plane y + 0.9).
    const d2 = (x - 1.1) ** 2 + (y + 0.9 - 1.23) ** 2;
    pos.setZ(i, hit * 0.9 * Math.exp(-d2 / 0.5));
  }
  pos.needsUpdate = true;
  return (
    <group position={[GOAL_X, 0, 0]}>
      {[-2, 2].map((z) => (
        <mesh key={z} position={[0, 0.9, z]}>
          <cylinderGeometry args={[0.08, 0.08, 1.8, 12]} />
          <meshStandardMaterial color={posts} roughness={0.4} />
        </mesh>
      ))}
      <mesh position={[0, 1.8, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 4.16, 12]} />
        <meshStandardMaterial color={posts} roughness={0.4} />
      </mesh>
      <mesh geometry={net} position={[1.1, 0.9, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <meshBasicMaterial color="#FFFFFF" wireframe transparent opacity={0.7} />
      </mesh>
      {[-2, 2].map((z) => (
        <mesh key={z} position={[0.55, 0.9, z]} rotation={[0, 0, 0]}>
          <planeGeometry args={[1.1, 1.8, 6, 8]} />
          <meshBasicMaterial color="#FFFFFF" wireframe transparent opacity={0.45} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  );
}

function Tree({ p, s = 1, tone = 0 }: { p: V3; s?: number; tone?: number }) {
  const leaf = ["#6E9A3A", "#7FA845", "#5E8A35"][tone % 3];
  return (
    <group position={p} scale={s}>
      <mesh position={[0, 0.7, 0]}>
        <cylinderGeometry args={[0.16, 0.22, 1.4, 10]} />
        <meshStandardMaterial color="#8A5A35" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.9, 0]}>
        <sphereGeometry args={[1, 20, 16]} />
        <meshStandardMaterial color={leaf} roughness={0.9} />
      </mesh>
      <mesh position={[0.55, 1.6, 0.3]}>
        <sphereGeometry args={[0.65, 16, 12]} />
        <meshStandardMaterial color={leaf} roughness={0.9} />
      </mesh>
    </group>
  );
}

function Scenery() {
  const trees: { p: V3; s: number }[] = [];
  for (let i = 0; i < 14; i++) trees.push({ p: [-14 + i * 2.2, 0, -10 - (i % 3) * 0.9], s: 1 + ((i * 37) % 5) * 0.12 });
  for (let i = 0; i < 6; i++) trees.push({ p: [13 + (i % 2) * 1.5, 0, -8 + i * 3.2], s: 1.1 + (i % 3) * 0.15 });
  return (
    <group>
      {trees.map((tr, i) => (
        <Tree key={i} p={tr.p} s={tr.s} tone={i} />
      ))}
      {/* rolling hills */}
      {[
        [-18, -4, -30, 16],
        [2, -6, -34, 20],
        [24, -5, -26, 15],
      ].map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]}>
          <sphereGeometry args={[r, 32, 16]} />
          <meshStandardMaterial color={i % 2 ? "#A9C96B" : "#93B85A"} roughness={1} />
        </mesh>
      ))}
      {/* a little bunting along the far touchline */}
      {Array.from({ length: 18 }, (_, i) => (
        <mesh key={i} position={[-11 + i * 1.3, 2.2 - Math.sin((i % 6) / 5 * Math.PI) * 0.25, -8]} rotation={[0, 0, Math.PI]}>
          <coneGeometry args={[0.22, 0.42, 3]} />
          <meshStandardMaterial color={["#B04A2C", "#E2A93A", "#BFE3EE", "#8DB84A"][i % 4]} roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
}

function Ball({ t }: { t: number }) {
  const p = ballAt(t);
  const spin = t * 14;
  const shooting = t >= CUES.shot && t < CUES.net + 0.1;
  const trail = useMemo(() => Array.from({ length: 14 }, (_, i) => i + 1), []);
  return (
    <group>
      <group position={p} rotation={[spin, spin * 0.6, 0]}>
        <mesh>
          <sphereGeometry args={[0.18, 24, 18]} />
          <meshStandardMaterial color="#FFFDF5" roughness={0.45} />
        </mesh>
        <mesh>
          <torusGeometry args={[0.181, 0.03, 8, 32]} />
          <meshStandardMaterial color="#B04A2C" roughness={0.5} />
        </mesh>
        <mesh rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.181, 0.03, 8, 32]} />
          <meshStandardMaterial color="#E2A93A" roughness={0.5} />
        </mesh>
      </group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[p[0], 0.012, p[2]]} scale={Math.max(0.3, 1 - p[1] * 0.3)}>
        <circleGeometry args={[0.2, 16]} />
        <meshBasicMaterial color="#3B2618" transparent opacity={0.25} depthWrite={false} />
      </mesh>
      {shooting &&
        trail.map((k) => {
          const q = ballAt(Math.max(CUES.shot, t - k * 0.016));
          const fade = 1 - k / (trail.length + 1);
          return (
            <mesh key={k} position={q} scale={0.18 * (0.5 + fade * 0.9)}>
              <sphereGeometry args={[1, 12, 10]} />
              <meshBasicMaterial color={k < 5 ? "#FFE7A8" : "#E2A93A"} transparent opacity={0.55 * fade} depthWrite={false} />
            </mesh>
          );
        })}
    </group>
  );
}

/* ---------- the scene ---------- */

export function Scene({ t, tall }: { t: number; tall: boolean }) {
  // Pip: waits, kicks at kick1, then jogs up and joins the celebration.
  const pipKick = prog(t, CUES.kick1 - 0.15, CUES.kick1 + 0.2);
  const pipPos: V3 = t < CUES.goal ? lerp3(PIP_SPOT, [-1, 0, 1.6], prog(t, 2.6, 6, ease.inOut)) : lerp3([-1, 0, 1.6], [5.4, 0, 2.2], prog(t, CUES.goal, 10, ease.out));
  const pipRunning = (t > 2.6 && t < 6) || t > CUES.goal;
  const pipCheer = t > CUES.goal ? prog(t, CUES.goal, CUES.goal + 0.3) : 0;

  // Momo: runs, spins, winds up, shoots, celebrates.
  const momoPos = momoAt(t);
  const momoNext = momoAt(t + 0.05);
  const moving = Math.hypot(momoNext[0] - momoPos[0], momoNext[2] - momoPos[2]) > 0.003;
  const spinU = prog(t, CUES.spin, CUES.spin + 0.5, ease.inOut);
  let momoFacing = moving ? facingTo(momoPos, momoNext) : Math.PI / 2;
  if (t < CUES.kick1) momoFacing = facingTo(momoPos, PIP_SPOT);
  if (t >= CUES.spin && t < CUES.spin + 0.5) momoFacing = Math.PI / 2 + spinU * Math.PI * 2;
  if (t >= CUES.goal) momoFacing = facingTo(momoPos, [2, 0, 8]);
  const momoHop = (t >= CUES.spin && t < CUES.spin + 0.5 ? Math.sin(spinU * Math.PI) * 0.45 : 0) + (t > CUES.goal + 0.1 ? Math.abs(Math.sin((t - CUES.goal) * 6)) * 0.55 : 0);
  const momoKick = t < 5 ? 0 : prog(t, CUES.shot - 0.2, CUES.shot + 0.2);
  const windUp = t > 6 && t < CUES.shot ? prog(t, 6.6, CUES.shot) : 0;

  const bis = biscuitAt(t);
  const bisFacing = facingTo(bis.pos, momoPos);

  // Boulder dives the wrong way.
  const dive = prog(t, 7.75, 8.2, ease.out);
  const boulderPos: V3 = [GOAL_X - 0.5, dive * 0.25 * Math.sin(dive * Math.PI), lerp(0, -1.5, dive)];

  return (
    <>
      <CameraRig t={t} tall={tall} />
      <hemisphereLight args={["#DFF2F7", "#8DB84A", 1.35]} />
      <directionalLight position={[-6, 10, 8]} intensity={1.7} color="#FFE6C2" />
      <directionalLight position={[8, 4, -6]} intensity={0.45} color="#BFE3EE" />
      <ambientLight intensity={0.25} />

      <Pitch />
      <Goal t={t} />
      <Scenery />

      <Toy
        look={LOOKS.pip}
        position={pipPos}
        facing={t < CUES.kick1 + 0.3 ? facingTo(PIP_SPOT, MOMO_RECEIVE) : t > CUES.goal ? facingTo(pipPos, [8, 0, 4]) : Math.PI / 2}
        pose={{ run: t * 2.6, stride: pipRunning ? 1 : 0, kick: pipKick, cheer: pipCheer, hop: pipCheer ? Math.abs(Math.sin(t * 7)) * 0.35 : 0, eyes: t > CUES.goal ? "happy" : "open" }}
      />
      <Toy
        look={LOOKS.momo}
        position={momoPos}
        facing={momoFacing}
        pose={{
          run: t * 2.8,
          stride: moving && t < CUES.goal ? 1 : 0,
          hop: momoHop,
          kick: momoKick,
          lean: windUp * -0.25 + (momoKick > 0 && momoKick < 1 ? 0.25 : 0),
          cheer: t > CUES.goal ? prog(t, CUES.goal, CUES.goal + 0.25) : 0,
          eyes: t > CUES.goal ? "happy" : t > 5.5 ? "focus" : "open",
          squash: t > CUES.goal + 0.1 ? Math.max(0, -Math.cos((t - CUES.goal) * 12)) * 0.5 : 0,
        }}
      />
      <Toy
        look={LOOKS.biscuit}
        position={bis.pos}
        facing={bisFacing + (t > 4.4 ? Math.sin(t * 10) * 0.3 * (1 - prog(t, 4.4, 5.4)) : 0)}
        pose={{ run: t * 2.6, stride: bis.run, tilt: bis.tilt, eyes: t > 4.4 ? "happy" : "focus" }}
      />
      <Toy
        look={LOOKS.boulder}
        position={boulderPos}
        facing={-Math.PI / 2}
        pose={{ tilt: dive * 1.2, cheer: t < 7.75 ? 0.25 : 0, stride: 0, eyes: t > CUES.net ? "happy" : "focus", hop: t < 7.7 ? Math.abs(Math.sin(t * 5)) * 0.06 : 0 }}
      />
      <Ball t={t} />
    </>
  );
}
