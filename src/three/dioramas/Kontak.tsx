import type { ProjectImage } from "@/data/portfolio";
import { Clay } from "../shared/clay";
import { Desk, deskYard } from "../shared/Desk";
import { Island } from "../shared/Island";
import { C, model } from "../shared/kit";
import { Pop } from "../shared/Pop";
import { SignFace } from "../shared/Sign";
import { stationPost } from "../shared/post";

const screen: ProjectImage = { name: "Terima kasih", src: null, alt: "", device: "laptop", file: "" };

/** Bulan purnama dan bintang, penanda malam. Lebih terang dari cahaya sekitar. */
const sky = model((k) => {
  k.glow = 3.4;
  k.ball([0.5, 0.5, 0.16], C.cream, [0, 0, 0]);
  k.glow = 2.2;
  for (const [x, y, r] of [[-0.16, 0.14, 0.1], [0.17, -0.06, 0.13], [-0.1, -0.22, 0.07]]) k.ball([r, r, 0.04], C.lilac, [x, y, 0.14]);
  k.glow = 3.4;
  for (const [x, y, s] of [[-1.05, 0.3, 0.08], [-2.75, 0.25, 0.06], [-7.7, 0.2, 0.08], [-8.4, -0.6, 0.06], [0.45, -0.95, 0.06], [-8.9, 0.1, 0.05]]) {
    k.box([s * 2.2, s * 0.6, s * 0.6], s * 0.25, C.sun, [x, y, 0], undefined, 1).box([s * 0.6, s * 2.2, s * 0.6], s * 0.25, C.sun, [x, y, 0], undefined, 1);
  }
});

/** Meja dan pulau yang sama dengan Pembuka, tetapi malam, supaya perjalanan terasa selesai. */
export function Kontak({ station }: { station: number }) {
  return (
    <group>
      <Island ground={C.leaf} rock={C.cream} decor={deskYard} />
      <Desk station={station} image={screen} night />
      <Pop station={station} delay={0.6} position={[-4.55, 0, 0.75]} rotation-y={-0.25}>
        <Clay geometry={stationPost()} />
        <SignFace text="Sampai" size={[1.1, 0.33]} position={[0, 0.82, 0.085]} />
      </Pop>
      <Pop station={station} delay={0.5} position={[5.05, 3.5, -2.6]} rotation-y={-0.28}>
        <Clay geometry={sky()} castShadow={false} />
      </Pop>
    </group>
  );
}
