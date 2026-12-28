import type { ThreeElements } from "@react-three/fiber";
import type { ProjectImage, Tone } from "@/data/portfolio";
import { frameShape, roundRect, solid } from "./kit";
import { SCREEN, useScreenTexture } from "./screen";
import { Solid } from "./surface";

const W = 1.86;
const H = 3.86;

const body = solid((k) => {
  k.extrude(roundRect(W, H, 0.3), 0.2, 0.07, "shell", {}, 10);
  k.extrude(roundRect(W + 0.015, H + 0.015, 0.3), 0.035, 0.008, "copper", {}, 10);
  k.extrude(frameShape(W - 0.05, H - 0.05, 0.28, 0.09), 0.045, 0.012, "glass", { at: [0, 0, 0.1] }, 10);
  k.box([0.4, 0.1, 0.03], 0.045, "glass", [0, H / 2 - 0.25, 0.125]);
  k.ball(0.022, "ledIce", [0.12, H / 2 - 0.25, 0.142]);
  for (const [y, h] of [[0.85, 0.42], [0.36, 0.3]]) k.box([0.05, h, 0.09], 0.02, "copper", [W / 2 + 0.01, y, 0], undefined, 1);
  // Kamera belakang.
  k.extrude(roundRect(0.7, 0.7, 0.2), 0.08, 0.03, "shell2", { at: [-0.42, H / 2 - 0.55, -0.11] });
  for (const y of [-0.15, 0.15]) k.puck(0.12, 0.05, "glass", [-0.42, H / 2 - 0.55 + y, -0.14], [-Math.PI / 2, 0, 0], 20);
});

type Props = ThreeElements["group"] & { image: ProjectImage; tone: Tone };

/** HP dengan layar 9:19.5. Titik nol di tengah badannya. */
export function Phone({ image, tone, ...props }: Props) {
  const texture = useScreenTexture(image, ...SCREEN[tone]);
  return (
    <group {...props}>
      <Solid geometry={body()} />
      <mesh position={[0, 0, 0.112]}>
        <planeGeometry args={[1.69, 3.66]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
    </group>
  );
}
