import { useFrame, type ThreeElements } from "@react-three/fiber";
import { type RefObject, useRef } from "react";
import type { Group } from "three";
import { clamp, travel } from "@/lib/travel";

/** Pantulan kecil: melewati ukuran akhir sedikit, lalu kembali. */
const backOut = (t: number) => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2;

/** Menjalankan animasi 0 sampai 1 sekali saja, saat stasiunnya pertama kali aktif. */
export function useArrival<T>(ref: RefObject<T | null>, station: number, delay: number, duration: number, apply: (target: T, t: number) => void) {
  const time = useRef<number | null>(null);
  useFrame((_, dt) => {
    if (!ref.current || (time.current !== null && time.current >= duration)) return;
    if (time.current === null) {
      if (Math.abs(travel.current - station) > 0.35) return;
      time.current = -delay;
    }
    time.current = travel.reduced ? duration : time.current + Math.min(dt, 0.05);
    apply(ref.current, clamp(time.current / duration, 0, 1));
  });
}

const grow = (g: Group, t: number) => {
  g.visible = t > 0;
  g.scale.setScalar(Math.max(backOut(t), 0.001));
};

type Props = ThreeElements["group"] & { station: number; delay?: number };

export function Pop({ station, delay = 0, children, ...props }: Props) {
  const ref = useRef<Group>(null);
  useArrival(ref, station, delay, 0.7, grow);
  return (
    <group {...props}>
      <group ref={ref} visible={false}>{children}</group>
    </group>
  );
}
