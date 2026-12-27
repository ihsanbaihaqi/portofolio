import { profile, stations, type ProjectImage } from "@/data/portfolio";
import { type Blob, Clay, Contact } from "../shared/clay";
import { Island } from "../shared/Island";
import { C, type Kit, model } from "../shared/kit";
import { Laptop } from "../shared/Laptop";
import { tree } from "../shared/nature";
import { Pop } from "../shared/Pop";
import { SignFace } from "../shared/Sign";

/** Isi pulau sementara untuk stasiun 3 sampai 7. Diganti di tahap 3 dan 4. */

const LOOK: Record<number, { ground: string; rock: string; bg: string; fg: string }> = {
  2: { ground: C.sun, rock: C.cream, bg: C.cream, fg: C.maroon },
  3: { ground: C.leaf, rock: C.lilac, bg: C.lilac, fg: C.navy },
  4: { ground: C.leaf, rock: C.cream, bg: C.night, fg: C.sun },
  5: { ground: C.leaf, rock: C.maroon, bg: C.blue, fg: C.cream },
  6: { ground: C.leaf, rock: C.lilac, bg: C.sun, fg: C.navy },
};

const nameplate: ProjectImage = { name: profile.shortName, src: null, alt: "", device: "laptop", file: "" };

const post = model((k) => {
  for (const x of [-0.85, 0.85]) k.puck(0.07, 1.7, C.navy, [x, 0, 0], undefined, 12);
  k.box([2.4, 0.66, 0.18], 0.09, C.navy, [0, 1.65, 0]);
});
function trees(k: Kit) {
  for (const [x, z, s] of [[-4, -1.6, 1.25], [-3.1, -2.5, 0.95], [3.7, -1.9, 1.35], [2.8, -2.7, 1], [4.4, -0.7, 0.8]]) tree(k, x, z, s);
}
const GROUND: Blob[] = [
  [-0.7, -0.3, 4.7, 3.15, 0, 1], [-4, -1.6, 1, 1, "o"], [-3.1, -2.5, 0.8, 0.8, "o"], [3.7, -1.9, 1.1, 1.1, "o"], [2.8, -2.7, 0.8, 0.8, "o"], [4.4, -0.7, 0.7, 0.7, "o"],
  [3, 0.4, 2, 0.2, 0.1], [0, 2.6, 9.6, 1.24, 0, 0.6],
];

export function Sementara({ station }: { station: number }) {
  const look = LOOK[station];
  return (
    <group>
      <Island ground={look.ground} rock={look.rock} decor={trees} />
      <Contact blobs={GROUND} size={[11, 8]} position-y={0.012} />
      <Pop station={station} delay={0.1} position={[-0.7, 0, -0.3]}>
        <Laptop station={station} delay={0.3} image={stations[station].images.find((i) => i.device === "laptop") ?? nameplate} screenBg={look.bg} screenFg={look.fg} scale={1.4} />
      </Pop>
      <Pop station={station} delay={0.4} position={[3, 0, 0.4]} rotation-y={0.1}>
        <Clay geometry={post()} />
        <SignFace text={stations[station].nav} size={[2.2, 0.48]} position={[0, 1.65, 0.1]} />
      </Pop>
    </group>
  );
}
