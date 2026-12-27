import type { ThreeElements } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import type { Group } from "three";
import type { ProjectImage } from "@/data/portfolio";
import { Clay } from "./clay";
import { C, frameShape, Kit, LOW, roundRect } from "./kit";
import { useArrival } from "./Pop";
import { useScreenTexture } from "./screen";

const OPEN = -0.24;
const CLOSED = Math.PI / 2 - 0.02;
/** Membuka dengan sedikit pantulan. */
const openLid = (g: Group, t: number) => {
  const e = 1 + 1.9 * (t - 1) ** 3 + 0.9 * (t - 1) ** 2;
  g.rotation.x = CLOSED + (OPEN - CLOSED) * e;
};

function base(color: string, keys: string) {
  const k = new Kit();
  const slab = { rot: [-Math.PI / 2, 0, 0] as [number, number, number] };
  k.extrude(roundRect(3.3, 2.2, 0.2), 0.17, 0.05, color, { ...slab, at: [0, 0.125, 0] });
  // Cekungan papan ketik.
  k.extrude(roundRect(2.92, 1.12, 0.08), 0.02, 0.008, C.navy, { ...slab, at: [0, 0.208, -0.24] });
  const cols = LOW ? 11 : 13;
  const rows = 4;
  const w = 2.8 / cols;
  const h = 0.25;
  for (let r = 0; r < rows; r++) {
    if (r === rows - 1) {
      // Baris bawah: spasi panjang di tengah.
      for (const [x, kw] of [[-1.24, 0.3], [-0.88, 0.3], [0, 1.3], [0.88, 0.3], [1.24, 0.3]]) {
        k.box([kw, 0.055, h - 0.05], 0.025, keys, [x, 0.235, -0.62 + r * h], undefined, 1);
      }
      continue;
    }
    for (let c = 0; c < cols; c++) {
      const accent = r === 0 && c === 0 ? C.orange : r === 1 && c === cols - 1 ? C.sun : keys;
      k.box([w - 0.045, 0.055, h - 0.05], 0.025, accent, [-1.4 + w * (c + 0.5), 0.235, -0.62 + r * h], undefined, 1);
    }
  }
  k.extrude(roundRect(1.1, 0.6, 0.08), 0.015, 0.006, keys, { ...slab, at: [0, 0.212, 0.7] });
  // Takik di tepi depan, engsel, port, dan kaki karet.
  k.box([0.5, 0.03, 0.03], 0.012, C.navy, [0, 0.19, 1.095], undefined, 1);
  for (const x of [-1.05, 1.05]) k.puck(0.075, 0.62, C.navy, [x - 0.31, 0.2, -1.03], [0, 0, -Math.PI / 2], 12);
  for (const z of [-0.5, -0.25, 0]) k.box([0.03, 0.05, 0.14], 0.01, C.navy, [-1.645, 0.12, z], undefined, 1);
  for (const x of [-1.35, 1.35]) for (const z of [-0.85, 0.85]) k.puck(0.1, 0.05, C.navy, [x, 0, z], undefined, 10);
  return k.build();
}

function lid(color: string) {
  const k = new Kit();
  k.extrude(roundRect(3.3, 2.18, 0.18), 0.13, 0.045, color, { at: [0, 1.11, -0.02] });
  k.extrude(frameShape(3.16, 2.05, 0.12, 0.1), 0.05, 0.014, C.navy, { at: [0, 1.11, 0.04] });
  k.ball(0.022, C.sun, [0, 2.085, 0.068]);
  return k.build();
}

type Props = ThreeElements["group"] & {
  image: ProjectImage;
  screenBg: string;
  screenFg: string;
  station: number;
  delay?: number;
  color?: string;
  keys?: string;
};

/** Laptop dengan layar 16:10. Lebar badan 3.3 satuan. */
export function Laptop({ image, screenBg, screenFg, station, delay = 0, color = C.cream, keys = C.lilac, ...props }: Props) {
  const texture = useScreenTexture(image, screenBg, screenFg);
  const geo = useMemo(() => ({ base: base(color, keys), lid: lid(color) }), [color, keys]);
  const hinge = useRef<Group>(null);
  useArrival(hinge, station, delay, 0.75, openLid);
  return (
    <group {...props}>
      <Clay geometry={geo.base} castShadow={false} />
      <group ref={hinge} position={[0, 0.2, -1.03]} rotation-x={CLOSED}>
        <Clay geometry={geo.lid} />
        <mesh position={[0, 1.11, 0.048]}>
          <planeGeometry args={[2.976, 1.86]} />
          <meshBasicMaterial map={texture} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}
