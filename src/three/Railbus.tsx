import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { type Group, MathUtils, MeshStandardMaterial, Vector3 } from "three";
import { clamp, travel } from "@/lib/travel";
import { Box, boxGeometry, C, Lathe } from "./shared/clay";
import { busX, RAIL_TOP, SPACING, trackPoint } from "./railPath";

const AXLE = 0.78;
const WHEEL_R = 0.17;
const glass = new MeshStandardMaterial({ color: C.navy, roughness: 0.35, emissive: C.sun, emissiveIntensity: 0 });
const lamp = new MeshStandardMaterial({ color: C.cream, roughness: 0.4, emissive: C.sun, emissiveIntensity: 0 });

/** Seberapa gelap suasana di tiap stasiun, untuk menyalakan lampu. */
const DARKNESS = [0, 0, 0, 1, 0, 0, 1];
function darkness(p: number) {
  const i = Math.min(Math.floor(p), DARKNESS.length - 2);
  return MathUtils.lerp(DARKNESS[i], DARKNESS[i + 1], p - i);
}
function light(p: number) {
  const d = darkness(p);
  glass.emissiveIntensity = d * 0.9;
  lamp.emissiveIntensity = 0.2 + d * 2;
}

const back = new Vector3();
const front = new Vector3();

/** Versi sementara. Bentuk akhirnya digarap di tahap 2. */
export function Railbus() {
  const root = useRef<Group>(null);
  const body = useRef<Group>(null);
  const wheels = useRef<Group>(null);

  useFrame((_, dt) => {
    const g = root.current;
    const b = body.current;
    if (!g || !b || !wheels.current) return;
    const x = busX(travel.current);
    trackPoint(x - AXLE, back);
    trackPoint(x + AXLE, front);
    g.position.addVectors(back, front).multiplyScalar(0.5);
    g.position.y += RAIL_TOP;
    front.sub(back);
    g.rotation.set(0, Math.atan2(-front.z, front.x), Math.atan2(front.y, Math.hypot(front.x, front.z)), "YZX");

    const speed = travel.velocity * SPACING;
    const ease = 1 - Math.exp(-7 * dt);
    b.rotation.z += (clamp(speed * 0.004, -0.07, 0.07) - b.rotation.z) * ease;
    b.rotation.x += (clamp(speed * 0.003, -0.05, 0.05) - b.rotation.x) * ease;
    const spin = -(x / WHEEL_R) % (Math.PI * 2);
    for (const w of wheels.current.children) w.rotation.z = spin;
    light(travel.current);
  });

  return (
    <group ref={root}>
      <group ref={wheels}>
        {[-1, 1].flatMap((sx) =>
          [-1, 1].map((sz) => (
            <group key={`${sx}${sz}`} position={[sx * AXLE, WHEEL_R, sz * 0.32]}>
              <Lathe points={[[0, -0.05], [0.13, -0.05], [WHEEL_R, -0.03], [WHEEL_R, 0.03], [0.13, 0.05], [0.09, 0.02], [0, 0.02]]} color={C.navy} rotation={[sz * Math.PI / 2, 0, 0]} />
              <Box size={[0.24, 0.06, 0.03]} r={0.015} color={C.cream} position={[0, 0, sz * 0.045]} />
            </group>
          )),
        )}
      </group>
      <group ref={body} position={[0, 0.16, 0]}>
        <Box size={[2.6, 0.34, 0.9]} r={0.14} color={C.maroon} position={[0, 0.17, 0]} />
        <Box size={[2.66, 0.86, 0.96]} r={0.22} seg={4} color={C.sun} position={[0, 0.62, 0]} />
        <Box size={[2.3, 0.16, 0.74]} r={0.08} color={C.cream} position={[0, 1.08, 0]} />
        <Box size={[0.6, 0.14, 0.42]} r={0.06} color={C.lilac} position={[-0.4, 1.2, 0]} />
        {[-1, 1].map((s) => (
          <group key={s}>
            {[-0.86, -0.42, 0.42, 0.86].map((x) => (
              <mesh key={x} geometry={boxGeometry(0.34, 0.34, 0.04, 0.02)} material={glass} position={[x, 0.74, s * 0.475]} />
            ))}
            <Box size={[0.36, 0.66, 0.05]} r={0.025} color={C.cream} position={[0, 0.56, s * 0.475]} />
            <mesh geometry={boxGeometry(0.24, 0.3, 0.05, 0.02)} material={glass} position={[0, 0.7, s * 0.485]} />
            <mesh geometry={boxGeometry(0.04, 0.36, 0.7, 0.02)} material={glass} position={[s * 1.32, 0.74, 0]} />
            {[-0.27, 0.27].map((z) => (
              <mesh key={z} geometry={boxGeometry(0.06, 0.13, 0.13, 0.03)} material={lamp} position={[s * 1.33, 0.4, z]} />
            ))}
          </group>
        ))}
      </group>
    </group>
  );
}
