import { type ProjectImage, stations } from "@/data/portfolio";
import { type Kit, roundness, solid } from "../shared/kit";
import { Notebook } from "../shared/Notebook";
import { Pop } from "../shared/Pop";
import { Solid } from "../shared/surface";

const screen: ProjectImage = { name: "Terima kasih", src: null, alt: "", device: "laptop", file: "" };

/** Cakram tipis dengan garis cahaya. Permukaan atasnya di y = 0. */
function disc(k: Kit, r: number, x: number, z: number) {
  const n = roundness(r);
  k.lathe([[0, -0.2], [r - 0.08, -0.2], [r, -0.14], [r, -0.05], [r - 0.06, 0], [0, 0]], "stage", [x, 0, z], undefined, n);
  k.lathe([[r - 0.16, -0.25], [r - 0.06, -0.25], [r - 0.06, -0.19], [r - 0.16, -0.19]], "ledOrange", [x, 0, z], undefined, n);
  k.lathe([[0, -0.36], [r - 0.4, -0.36], [r - 0.3, -0.24], [0, -0.24]], "shell2", [x, 0, z], undefined, n);
}

const base = solid((k) => disc(k, 2.35, -2.65, 0.55));

/** Stasiun terakhir, paling lapang: laptop di satu cakram dan robot yang melambai di sampingnya. */
export function Kontak({ station }: { station: number }) {
  return (
    <group>
      <Pop station={station}><Solid geometry={base()} castShadow={false} /></Pop>
      <Pop station={station} delay={0.12} position={[-2.65, 0, 0.5]} rotation-y={0.3}>
        <Notebook station={station} delay={0.35} image={screen} tone={stations[station].tone} scale={1.02} />
      </Pop>
    </group>
  );
}
