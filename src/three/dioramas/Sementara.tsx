import { type ProjectImage, stations } from "@/data/portfolio";
import { solid } from "../shared/kit";
import { Notebook } from "../shared/Notebook";
import { platform } from "../shared/platform";
import { Pop } from "../shared/Pop";
import { Solid } from "../shared/surface";

const stage = solid((k) => platform(k, 9.4, 4.6, 0.2, 0.1));

/** Laptop saja, dipakai stasiun yang objeknya dibangun di tahap B dan C. */
export function Sementara({ station }: { station: number }) {
  const { images, nav, tone } = stations[station];
  const image: ProjectImage = { alt: "", file: "", name: images[0]?.name ?? nav, src: images[0]?.src ?? null, device: "laptop" };
  return (
    <>
      <Pop station={station}><Solid geometry={stage()} castShadow={false} /></Pop>
      <Pop station={station} delay={0.1} position={[-1.35, 0, 0.2]} rotation-y={0.16}>
        <Notebook station={station} delay={0.3} image={image} tone={tone} scale={1.45} />
      </Pop>
    </>
  );
}
