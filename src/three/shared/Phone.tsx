import type { ThreeElements } from "@react-three/fiber";
import { useMemo } from "react";
import type { ProjectImage } from "@/data/portfolio";
import { Clay } from "./clay";
import { C, frameShape, Kit, roundRect } from "./kit";
import { useScreenTexture } from "./screen";

/** Kemiringan HP di dudukannya. */
const LEAN = -0.16;
const W = 1.86;
const H = 3.72;
const LIFT = 0.52;

function build(color: string, stand: string) {
  const k = new Kit();
  // Dudukan dengan bibir depan dan penyangga belakang.
  k.extrude(roundRect(1.7, 1.25, 0.24), 0.4, 0.08, stand, { at: [0, 0.2, -0.15], rot: [-Math.PI / 2, 0, 0] });
  k.box([1.3, 0.2, 0.16], 0.07, stand, [0, 0.49, 0.26]);
  k.box([0.6, 1.7, 0.16], 0.07, stand, [0, 1.1, -0.5], [-0.3, 0, 0]);
  k.group({ at: [0, LIFT, 0], rot: [LEAN, 0, 0] }, () => {
    k.extrude(roundRect(W, H, 0.3), 0.22, 0.07, color, { at: [0, H / 2, 0] }, 6);
    k.extrude(frameShape(W - 0.06, H - 0.06, 0.27, 0.1), 0.05, 0.015, C.navy, { at: [0, H / 2, 0.11] }, 6);
    k.box([0.42, 0.1, 0.03], 0.045, C.navy, [0, H - 0.23, 0.125]);
    k.ball(0.022, C.lilac, [0.13, H - 0.23, 0.142]);
    // Tombol samping dan kamera belakang.
    for (const [y, h] of [[2.75, 0.42], [2.25, 0.3]]) k.box([0.06, h, 0.1], 0.025, C.navy, [W / 2 + 0.01, y, 0], undefined, 1);
    k.extrude(roundRect(0.62, 0.62, 0.16), 0.1, 0.03, stand, { at: [-0.45, H - 0.55, -0.13] });
  });
  return k.build();
}

type Props = ThreeElements["group"] & { image: ProjectImage; screenBg: string; screenFg: string; color?: string; stand?: string };

/** HP dengan layar 9:19.5 di atas dudukan. Lebar badan 1.86 satuan. */
export function Phone({ image, screenBg, screenFg, color = C.cream, stand = C.maroon, ...props }: Props) {
  const texture = useScreenTexture(image, screenBg, screenFg);
  const geometry = useMemo(() => build(color, stand), [color, stand]);
  return (
    <group {...props}>
      <Clay geometry={geometry} />
      <group position-y={LIFT} rotation-x={LEAN}>
        <mesh position={[0, H / 2, 0.118]}>
          <planeGeometry args={[1.63, 3.53]} />
          <meshBasicMaterial map={texture} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}
