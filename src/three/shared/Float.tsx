import { type ThreeElements, useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";
import { travel } from "@/lib/travel";

type Props = ThreeElements["group"] & { station: number; /** Beda irama antar benda. */ phase?: number };

/** Benda melayang yang mengayun pelan di tempat. Diam kalau gerakan dikurangi. */
export function Float({ station, phase = 0, children, ...props }: Props) {
  const ref = useRef<Group>(null);
  const time = useRef(0);
  useFrame((_, dt) => {
    const g = ref.current;
    if (!g || travel.reduced || Math.abs(travel.current - station) >= 1) return;
    time.current += Math.min(dt, 0.05);
    const t = time.current * 0.9 + phase;
    g.position.y = Math.sin(t) * 0.09;
    g.rotation.set(Math.sin(t * 0.7) * 0.02, Math.sin(t * 0.6 + 1) * 0.05, Math.sin(t * 0.8) * 0.015);
  });
  return <group {...props}><group ref={ref}>{children}</group></group>;
}
