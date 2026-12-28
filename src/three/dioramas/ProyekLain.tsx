import { stations } from "@/data/portfolio";
import { Float } from "../shared/Float";
import { solid, type V3 } from "../shared/kit";
import { Notebook } from "../shared/Notebook";
import { Phone } from "../shared/Phone";
import { Pop } from "../shared/Pop";
import { Solid } from "../shared/surface";

const FLAT: V3 = [Math.PI / 2, 0, 0];

/** Lintasan cahaya di lantai, sebagai ganti panggung. Tiap perangkat melayang di atas satu titiknya. */
const floor = solid((k) => {
  k.ring(3.62, 0.022, "ledOrange", { rot: FLAT });
  k.ring(4.7, 0.012, "ledIce", { rot: FLAT });
  k.ring(1.5, 0.014, "ledIce", { rot: FLAT });
  for (const [x, z] of [[-3.55, 0.7], [3.55, 0.7], [0, 3.62]]) {
    k.puck(0.2, 0.06, "shell", [x, -0.03, z], undefined, 24);
    k.puck(0.11, 0.03, "ledOrange", [x, 0.025, z], undefined, 20);
  }
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    k.box([i % 4 ? 0.1 : 0.24, 0.015, 0.025], 0.004, "shell3", [Math.cos(a) * 4.3, 0, Math.sin(a) * 4.3], [0, -a, 0], 0);
  }
});

/** Dua HP dan satu laptop melayang di sekitar robot. Hanya mengayun, jadi layarnya tidak pernah saling menutupi. */
export function ProyekLain({ station }: { station: number }) {
  const { images, tone } = stations[station];
  return (
    <group>
      <Pop station={station} position-y={0.03}><Solid geometry={floor()} castShadow={false} /></Pop>
      <Pop station={station} delay={0.12}>
        <Float station={station} position={[-3.55, 3.3, 0.6]} rotation={[-0.04, 0.32, 0.05]}><Phone image={images[0]} tone={tone} /></Float>
      </Pop>
      <Pop station={station} delay={0.2}>
        <Float station={station} phase={2.1} position={[3.55, 3.3, 0.6]} rotation={[-0.04, -0.32, -0.05]}><Phone image={images[1]} tone={tone} /></Float>
      </Pop>
      <Pop station={station} delay={0.3}>
        <Float station={station} phase={4.2} position={[0, 0.65, 1.5]} rotation={[0.06, 0, 0]}><Notebook station={station} delay={0.5} image={images[2]} tone={tone} scale={1.05} /></Float>
      </Pop>
    </group>
  );
}
