import type { ThreeElements } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";
import type { ProjectImage, Tone } from "@/data/portfolio";
import { frameShape, LOW, roundRect, solid, type V3 } from "./kit";
import { useArrival } from "./Pop";
import { useScreenTexture } from "./screen";
import { Solid } from "./surface";

const OPEN = -0.24;
const CLOSED = Math.PI / 2 - 0.02;
/** Membuka dengan sedikit pantulan. */
const openLid = (g: Group, t: number) => {
  const e = 1 + 1.9 * (t - 1) ** 3 + 0.9 * (t - 1) ** 2;
  g.rotation.x = CLOSED + (OPEN - CLOSED) * e;
};
const FLAT: V3 = [-Math.PI / 2, 0, 0];

const base = solid((k) => {
  k.extrude(roundRect(3.3, 2.2, 0.2), 0.15, 0.05, "shell", { rot: FLAT, at: [0, 0.125, 0] }, 8);
  // Garis logam di keliling badan, dan cekungan papan ketik.
  k.extrude(roundRect(3.315, 2.215, 0.2), 0.022, 0.006, "copper", { rot: FLAT, at: [0, 0.105, 0] }, 8);
  k.extrude(roundRect(2.96, 1.14, 0.08), 0.016, 0.006, "dark", { rot: FLAT, at: [0, 0.199, -0.24] });
  const cols = LOW ? 11 : 14;
  const w = 2.84 / cols;
  const h = 0.25;
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < cols; c++) {
      const mat = r === 0 && c === 0 ? "orange" : "shell2";
      k.box([w - 0.035, 0.045, h - 0.04], 0.02, mat, [-1.42 + w * (c + 0.5), 0.222, -0.62 + r * h], undefined, 1);
    }
  }
  for (const [x, kw] of [[-1.26, 0.3], [-0.9, 0.34], [0, 1.36], [0.9, 0.34], [1.26, 0.3]]) {
    k.box([kw, 0.045, h - 0.04], 0.02, "shell2", [x, 0.222, 0.13], undefined, 1);
  }
  // Panel sentuh, takik depan, engsel, port, kaki.
  k.extrude(roundRect(1.16, 0.62, 0.08), 0.012, 0.005, "shell2", { rot: FLAT, at: [0, 0.201, 0.7] });
  k.box([0.5, 0.03, 0.03], 0.012, "dark", [0, 0.18, 1.095], undefined, 1);
  k.box([0.12, 0.018, 0.02], 0.006, "ledOrange", [1.3, 0.125, 1.1], undefined, 1);
  for (const x of [-1.05, 1.05]) k.puck(0.072, 0.62, "dark", [x - 0.31, 0.2, -1.03], [0, 0, -Math.PI / 2], 14);
  for (const x of [-1.38, 0.7]) k.puck(0.076, 0.03, "copper", [x, 0.2, -1.03], [0, 0, -Math.PI / 2], 14);
  for (const z of [-0.5, -0.25, 0]) k.box([0.03, 0.045, 0.14], 0.01, "dark", [-1.645, 0.13, z], undefined, 1);
  for (const x of [-1.35, 1.35]) for (const z of [-0.85, 0.85]) k.puck(0.1, 0.05, "rubber", [x, 0, z], undefined, 10);
});

const lid = solid((k) => {
  k.extrude(roundRect(3.3, 2.18, 0.18), 0.11, 0.045, "shell", { at: [0, 1.11, -0.02] }, 8);
  k.extrude(frameShape(3.2, 2.09, 0.13, 0.12), 0.045, 0.012, "glass", { at: [0, 1.11, 0.035] }, 8);
  k.ball(0.02, "ledIce", [0, 2.095, 0.058]);
  // Punggung: cakram logam, tanpa logo merek apa pun.
  k.puck(0.2, 0.02, "copper", [0, 1.15, -0.07], [-Math.PI / 2, 0, 0], 28);
  k.puck(0.13, 0.03, "glass", [0, 1.15, -0.07], [-Math.PI / 2, 0, 0], 24);
});

/** Layar terang di panel gelap, layar gelap di panel terang. */
const SCREEN: Record<Tone, [bg: string, fg: string]> = { light: ["#0B1020", "#F5F7FB"], dark: ["#F4F6FA", "#0B1020"] };

type Props = ThreeElements["group"] & { image: ProjectImage; tone: Tone; station: number; delay?: number };

/** Laptop dengan layar 16:10. Lebar badan 3.3 satuan. */
export function Notebook({ image, tone, station, delay = 0, ...props }: Props) {
  const texture = useScreenTexture(image, ...SCREEN[tone]);
  const hinge = useRef<Group>(null);
  useArrival(hinge, station, delay, 0.75, openLid);
  return (
    <group {...props}>
      <Solid geometry={base()} castShadow={false} />
      <group ref={hinge} position={[0, 0.2, -1.03]} rotation-x={CLOSED}>
        <Solid geometry={lid()} />
        <mesh position={[0, 1.11, 0.046]}>
          <planeGeometry args={[2.976, 1.86]} />
          <meshBasicMaterial map={texture} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}
