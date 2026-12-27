import { useLayoutEffect, useMemo } from "react";
import { CanvasTexture, SRGBColorSpace } from "three";
import { stations, type ProjectImage } from "@/data/portfolio";
import { Box, C } from "../shared/clay";
import { Island } from "../shared/Island";
import { Laptop } from "../shared/Laptop";
import { Pop } from "../shared/Pop";
import { Trees, type TreeItem } from "../shared/Trees";

/** Isi pulau sementara untuk tahap 1. Diganti satu per satu mulai tahap 2. */

const LOOK: { ground: string; rock: string; bg: string; fg: string }[] = [
  { ground: C.leaf, rock: C.cream, bg: C.sun, fg: C.navy },
  { ground: C.lilac, rock: C.cream, bg: C.cream, fg: C.green },
  { ground: C.sun, rock: C.cream, bg: C.cream, fg: C.maroon },
  { ground: C.leaf, rock: C.lilac, bg: C.lilac, fg: C.navy },
  { ground: C.leaf, rock: C.cream, bg: C.night, fg: C.sun },
  { ground: C.leaf, rock: C.maroon, bg: C.blue, fg: C.cream },
  { ground: C.leaf, rock: C.lilac, bg: C.sun, fg: C.navy },
];

const TREES: TreeItem[] = [[-4, -1.6, 1.25], [-3.1, -2.5, 0.95], [3.7, -1.9, 1.35], [2.8, -2.7, 1], [4.3, -0.7, 0.8]];

const nameplate: ProjectImage = { name: "Ihsan Baihaqi", src: null, alt: "", device: "laptop", file: "sementara" };

function Sign({ text }: { text: string }) {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 112;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      const family = getComputedStyle(document.documentElement).getPropertyValue("--font-archivo");
      ctx.fillStyle = C.cream;
      ctx.fillRect(0, 0, 512, 112);
      ctx.fillStyle = C.navy;
      ctx.font = `800 64px ${family}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, 256, 60, 470);
    }
    const t = new CanvasTexture(canvas);
    t.colorSpace = SRGBColorSpace;
    return t;
  }, [text]);
  useLayoutEffect(() => () => texture.dispose(), [texture]);
  return (
    <group>
      {[-0.85, 0.85].map((x) => <Box key={x} size={[0.14, 1.7, 0.14]} r={0.06} color={C.navy} position={[x, 0.85, 0]} />)}
      <Box size={[2.4, 0.66, 0.18]} r={0.09} color={C.navy} position={[0, 1.65, 0]} />
      <mesh position={[0, 1.65, 0.1]}>
        <planeGeometry args={[2.2, 0.48]} />
        <meshStandardMaterial map={texture} roughness={0.8} />
      </mesh>
    </group>
  );
}

export function Sementara({ station }: { station: number }) {
  const look = LOOK[station];
  return (
    <group>
      <Island ground={look.ground} rock={look.rock} />
      <Pop station={station} delay={0.3}><Trees items={TREES} /></Pop>
      <Pop station={station} delay={0.15} position={[-0.7, 0, -0.3]} rotation={[0, 0.12, 0]}>
        <Laptop image={stations[station].images.find((i) => i.device !== "phone") ?? nameplate} screenBg={look.bg} screenFg={look.fg} scale={1.45} />
      </Pop>
      <Pop station={station} delay={0.45} position={[3.05, 0, 0.7]} rotation={[0, -0.15, 0]}>
        <Sign text={stations[station].nav} />
      </Pop>
    </group>
  );
}
