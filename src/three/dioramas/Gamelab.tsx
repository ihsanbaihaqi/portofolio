import { stations } from "@/data/portfolio";
import { Batik, CLOTH } from "../shared/Batik";
import { solid } from "../shared/kit";
import { Notebook } from "../shared/Notebook";
import { platform } from "../shared/platform";
import { Pop } from "../shared/Pop";
import { Solid } from "../shared/surface";

/** Tepi atas kain, dan letak tengahnya. */
const TOP = 7;
const X = 1.25;
const Z = -1.35;

const stage = solid((k) => platform(k, 10.9, 4.9, 0.1, 0));

/** Penyangga kain: satu tiang di kanan dan batang panjang ke kiri, supaya sisi yang terurai tetap lepas. */
const rail = solid((k) => {
  const end = CLOTH.w / 2 + 0.28;
  const from = -CLOTH.w * 0.2;
  k.puck(0.46, 0.12, "shell", [end, 0, 0], undefined, 40);
  k.puck(0.34, 0.05, "copper", [end, 0.12, 0], undefined, 36);
  k.puck(0.085, TOP + 0.14, "shell", [end, 0.14, 0], undefined, 20);
  k.ball(0.15, "copper", [end, TOP + 0.28, 0]);
  k.puck(0.05, end - from, "shell", [end, TOP + 0.12, 0], [0, 0, Math.PI / 2], 16);
  k.puck(0.075, 0.16, "copper", [from + 0.04, TOP + 0.12, 0], [0, 0, Math.PI / 2], 16);
  k.ball(0.06, "ledOrange", [from - 0.14, TOP + 0.12, 0]);
  // Penjepit kain.
  for (let x = 0.1; x < CLOTH.w / 2; x += 0.78) {
    k.ring(0.085, 0.022, "copper", { at: [x, TOP + 0.1, 0], rot: [0, Math.PI / 2, 0] });
    k.box([0.13, 0.17, 0.1], 0.03, "dark", [x, TOP - 0.04, 0.02], undefined, 1);
  }
});

export function Gamelab({ station }: { station: number }) {
  const { images, tone } = stations[station];
  return (
    <group>
      <Pop station={station}><Solid geometry={stage()} castShadow={false} /></Pop>
      <Pop station={station} delay={0.08} position={[X, 0, Z]}>
        <Solid geometry={rail()} />
        <group position-y={TOP}><Batik station={station} /></group>
      </Pop>
      <Pop station={station} delay={0.22} position={[0.2, 0, 1.05]} rotation-y={0.08}>
        <Notebook station={station} delay={0.4} image={images[0]} tone={tone} scale={0.98} />
      </Pop>
      <Pop station={station} delay={0.3} position={[3.65, 0, 1.05]} rotation-y={-0.03}>
        <Notebook station={station} delay={0.5} image={images[1]} tone={tone} scale={0.98} />
      </Pop>
    </group>
  );
}
