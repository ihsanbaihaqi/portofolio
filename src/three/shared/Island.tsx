import { useMemo } from "react";
import { BufferGeometry, Float32BufferAttribute } from "three";
import { Clay } from "./clay";
import { Kit, LOW } from "./kit";

const SEG = LOW ? 40 : 64;

/**
 * Denah dan profil pulau. Rel lewat di z = 2.6 dari x -4.7 sampai 4.7, jadi tiap bentuk
 * harus tetap menopang garis itu.
 */
export type IslandShape = {
  a: number;
  b: number;
  /** 2 = elips, makin besar makin persegi. */
  power: number;
  /** Lekuk tepi: [besar, jumlah lekuk, geser]. */
  lobes: [number, number, number];
  waves: number;
  /** Cincin dari atas ke bawah: [skala, tinggi, besar gelombang]. */
  top: [number, number, number][];
  base: [number, number, number][];
};

export const PLAIN: IslandShape = {
  a: 5.4,
  b: 4,
  power: 2.7,
  lobes: [0, 0, 0],
  waves: 9,
  top: [[0.001, 0, 0], [0.5, 0, 0], [0.93, 0, 0], [0.965, -0.02, 0], [0.99, -0.08, 0], [1.005, -0.18, 0], [1.005, -0.34, 0.12], [0.985, -0.48, 0.34], [0.95, -0.54, 0.36], [0.9, -0.5, 0.3]],
  base: [[0.95, -0.3, 0], [0.955, -0.7, 0.1], [0.9, -1.05, 0.25], [0.78, -1.35, 0.35], [0.62, -1.75, 0.5], [0.42, -2.15, 0.5], [0.2, -2.45, 0.3], [0.001, -2.55, 0]],
};

/** Titik tepi pulau pada sudut tertentu. */
export function outline({ a, b, power, lobes }: IslandShape, angle: number): [number, number] {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const e = 2 / power;
  const k = 1 + lobes[0] * Math.sin(angle * lobes[1] + lobes[2]);
  return [a * k * Math.sign(c) * Math.abs(c) ** e, b * k * Math.sign(s) * Math.abs(s) ** e];
}

function loft(shape: IslandShape, rings: [number, number, number][], waves: number) {
  const pos: number[] = [];
  const idx: number[] = [];
  rings.forEach(([scale, y, wave]) => {
    for (let i = 0; i < SEG; i++) {
      const a = (i / SEG) * Math.PI * 2;
      const [x, z] = outline(shape, a);
      const w = wave * (Math.sin(a * waves) + 0.5 * Math.sin(a * (waves * 2 - 3) + 1.3));
      pos.push(x * scale * (1 + w * 0.06), y + w * 0.5, z * scale * (1 + w * 0.06));
    }
  });
  for (let r = 0; r < rings.length - 1; r++) {
    for (let i = 0; i < SEG; i++) {
      const p = r * SEG + i;
      const q = r * SEG + ((i + 1) % SEG);
      idx.push(p, q, p + SEG, q, q + SEG, p + SEG);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

type Props = { ground: string; rock: string; shape?: IslandShape; decor?: (k: Kit) => void };

/** Pulau beserta hiasan tanahnya, digabung menjadi satu mesh. */
export function Island({ ground, rock, shape = PLAIN, decor }: Props) {
  const geometry = useMemo(() => {
    const k = new Kit();
    k.add(loft(shape, shape.top, shape.waves), ground).add(loft(shape, shape.base, 5), rock);
    decor?.(k);
    return k.build();
  }, [ground, rock, shape, decor]);
  return <Clay geometry={geometry} castShadow={false} />;
}
