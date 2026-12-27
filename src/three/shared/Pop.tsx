import { useFrame, type ThreeElements } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";
import { travel } from "@/lib/travel";

const DURATION = 0.7;

/** Pantulan kecil: melewati ukuran akhir sedikit, lalu kembali. */
const backOut = (t: number) => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2;

type Props = ThreeElements["group"] & { station: number; delay?: number };

/** Memunculkan isinya sekali saja, saat stasiunnya pertama kali aktif. */
export function Pop({ station, delay = 0, children, ...props }: Props) {
  const ref = useRef<Group>(null);
  const time = useRef(-delay);
  useFrame((_, dt) => {
    const g = ref.current;
    if (!g || time.current >= DURATION) return;
    if (time.current === -delay && Math.abs(travel.current - station) > 0.35) return;
    time.current = travel.reduced ? DURATION : time.current + Math.min(dt, 0.05);
    const t = Math.min(Math.max(time.current / DURATION, 0), 1);
    g.visible = t > 0;
    g.scale.setScalar(Math.max(backOut(t), 0.001));
  });
  return (
    <group {...props}>
      <group ref={ref} visible={false}>{children}</group>
    </group>
  );
}
