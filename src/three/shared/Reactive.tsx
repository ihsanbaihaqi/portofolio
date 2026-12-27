import { useFrame, type ThreeElements } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";
import { travel } from "@/lib/travel";
import type { V3 } from "./kit";

type Props = ThreeElements["group"] & { hit: V3; hitAt?: V3; lift?: number };

/**
 * Benda yang bereaksi halus pada kursor atau sentuhan: terangkat sedikit lalu bergoyang.
 * Yang diuji hanya kotak tak terlihat, jadi ringan dan tidak menambah draw call.
 */
export function Reactive({ hit, hitAt = [0, hit[1] / 2, 0], lift = 0.14, children, ...props }: Props) {
  const ref = useRef<Group>(null);
  const spring = useRef({ on: false, y: 0, v: 0, time: 0 });
  useFrame((_, dt) => {
    const s = spring.current;
    const g = ref.current;
    if (!g || travel.reduced) return;
    const goal = s.on ? 1 : 0;
    if (!s.on && Math.abs(s.y) < 0.001 && Math.abs(s.v) < 0.001) return;
    const step = Math.min(dt, 0.033);
    s.time += step;
    s.v += ((goal - s.y) * 160 - s.v * 13) * step;
    s.y += s.v * step;
    g.position.y = s.y * lift;
    g.rotation.z = s.y * Math.sin(s.time * 3.2) * 0.035;
    g.rotation.y = s.y * Math.sin(s.time * 2.1) * 0.06;
  });
  return (
    <group {...props}>
      <mesh
        visible={false}
        position={hitAt}
        onPointerOver={(e) => {
          e.stopPropagation();
          spring.current.on = true;
        }}
        onPointerOut={() => {
          spring.current.on = false;
        }}
      >
        <boxGeometry args={hit} />
      </mesh>
      <group ref={ref}>{children}</group>
    </group>
  );
}
