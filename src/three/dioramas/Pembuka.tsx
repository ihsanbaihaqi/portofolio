import { profile, type ProjectImage } from "@/data/portfolio";
import { Clay } from "../shared/clay";
import { Desk, deskYard } from "../shared/Desk";
import { Island } from "../shared/Island";
import { C, model } from "../shared/kit";
import { Pop } from "../shared/Pop";
import { SignFace } from "../shared/Sign";

const screen: ProjectImage = { name: profile.shortName, src: null, alt: "", device: "laptop", file: "" };

/** Papan nama stasiun awal. */
const post = model((k) => {
  for (const x of [-0.42, 0.42]) {
    k.puck(0.055, 1.05, C.navy, [x, 0, 0], undefined, 12);
    k.ball(0.08, C.sun, [x, 1.08, 0]);
  }
  k.box([1.24, 0.46, 0.12], 0.06, C.navy, [0, 0.82, 0.02]);
});

export function Pembuka({ station }: { station: number }) {
  return (
    <group>
      <Island ground={C.leaf} rock={C.cream} decor={deskYard} />
      <Desk station={station} image={screen} />
      <Pop station={station} delay={0.6} position={[-4.55, 0, 0.75]} rotation-y={-0.25}>
        <Clay geometry={post()} />
        <SignFace text="Solo" size={[1.1, 0.33]} position={[0, 0.82, 0.085]} />
      </Pop>
    </group>
  );
}
