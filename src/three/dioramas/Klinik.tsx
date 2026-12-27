import { stations } from "@/data/portfolio";
import { type Blob, Clay, Contact } from "../shared/clay";
import { Island } from "../shared/Island";
import { C, type Kit, model, plusShape, roundRect } from "../shared/kit";
import { Laptop } from "../shared/Laptop";
import { flower, stone, tree, tuft } from "../shared/nature";
import { Pop } from "../shared/Pop";
import { SignFace } from "../shared/Sign";

/*
 * Gedung klinik dengan dinding depan terbuka. Koordinat gedung: x -2.4 sampai 2.4,
 * lantai di y = 0.24, depan di z = 1.4. Kiri ruang tunggu, kanan ruang periksa.
 */
const W = 4.8;
const D = 2.8;
const FLOOR = 0.24;
const H = 2.45;
/** Atap hanya menutup bagian belakang, seperti rumah boneka, supaya isi ruangan terlihat. */
const ROOF_D = 1.25;
const ROOF_Z = -D / 2 + ROOF_D / 2;
const FLAT: [number, number, number] = [-Math.PI / 2, 0, 0];

function chair(k: Kit, x: number, z: number) {
  k.box([0.4, 0.09, 0.4], 0.04, C.blue, [x, 0.4, z]);
  k.box([0.4, 0.42, 0.08], 0.04, C.blue, [x, 0.66, z - 0.19], [-0.12, 0, 0]);
}

const building = model((k) => {
  // Pondasi, lantai dua warna, dinding tebal.
  k.extrude(roundRect(W + 0.34, D + 0.34, 0.2), FLOOR, 0.06, C.cream, { at: [0, FLOOR / 2, 0], rot: FLAT });
  k.box([2.2, 0.03, D - 0.2], 0.01, C.sun, [-1.22, FLOOR + 0.01, 0], undefined, 1);
  k.box([2.34, 0.03, D - 0.2], 0.01, C.lilac, [1.14, FLOOR + 0.01, 0], undefined, 1);
  k.group({ at: [0, FLOOR, 0] }, () => {
    // Dinding kiri lebih pendek dari yang kanan, karena kamera melihat dari kiri.
    k.box([0.16, H, 1.55], 0.06, C.cream, [-W / 2 + 0.08, H / 2, -D / 2 + 0.775], undefined, 3);
    k.box([0.16, H, D], 0.06, C.cream, [W / 2 - 0.08, H / 2, 0], undefined, 3);
    k.glow = 1.5;
    k.box([W - 0.1, H, 0.16], 0.06, C.cream, [0, H / 2, -D / 2 + 0.08], undefined, 3);
    k.box([0.12, H - 0.12, 1.2], 0.05, C.cream, [-0.08, H / 2 - 0.06, -D / 2 + 0.6], undefined, 3);
    k.glow = 1.35;
    // Pelapis dinding bawah hijau.
    k.box([W - 0.3, 0.62, 0.05], 0.02, C.leaf, [0, 0.33, -D / 2 + 0.17]);
    k.box([W - 0.3, 0.05, 0.08], 0.02, C.white, [0, 0.66, -D / 2 + 0.18], undefined, 1);

    // Ruang tunggu: deret kursi, poster, jam, tanaman, meja kecil berisi majalah.
    for (const x of [-1.72, -1.27, -0.82]) chair(k, x, -0.85);
    k.box([1.4, 0.05, 0.1], 0.02, C.navy, [-1.27, 0.32, -0.85], undefined, 1);
    for (const x of [-1.82, -0.72]) for (const z of [-1, -0.7]) k.puck(0.03, 0.34, C.navy, [x, 0.02, z], undefined, 8);
    k.box([0.62, 0.78, 0.04], 0.02, C.orange, [-0.62, 1.42, -D / 2 + 0.19]);
    k.ball([0.13, 0.13, 0.02], C.cream, [-0.62, 1.6, -D / 2 + 0.22]);
    k.ball([0.19, 0.2, 0.02], C.cream, [-0.62, 1.28, -D / 2 + 0.22]);
    k.ball([0.08, 0.08, 0.03], C.maroon, [-0.59, 1.26, -D / 2 + 0.23]);
    k.puck(0.24, 0.07, C.navy, [-1.38, 1.55, -D / 2 + 0.16], [Math.PI / 2, 0, 0], 24);
    k.puck(0.2, 0.03, C.white, [-1.38, 1.55, -D / 2 + 0.22], [Math.PI / 2, 0, 0], 24);
    k.box([0.025, 0.14, 0.02], 0.008, C.navy, [-1.38, 1.61, -D / 2 + 0.26], undefined, 1);
    k.box([0.1, 0.025, 0.02], 0.008, C.navy, [-1.34, 1.55, -D / 2 + 0.26], undefined, 1);
    k.puck(0.34, 0.06, C.cream, [-1.15, 0.34, 0.25], undefined, 20);
    k.lathe([[0, 0], [0.2, 0], [0.18, 0.04], [0.05, 0.08], [0.05, 0.35], [0, 0.35]], C.navy, [-1.15, 0.02, 0.25]);
    k.box([0.26, 0.03, 0.2], 0.012, C.lilac, [-1.2, 0.415, 0.25], [0, 0.4, 0], 1);
    k.box([0.24, 0.03, 0.18], 0.012, C.orange, [-1.1, 0.44, 0.27], [0, -0.3, 0], 1);

    // Ruang periksa: ranjang, bantal, selimut, pijakan.
    k.group({ at: [1, 0, -0.5] }, () => {
      for (const x of [-0.78, 0.78]) for (const z of [-0.26, 0.26]) k.puck(0.045, 0.5, C.navy, [x, 0.02, z], undefined, 8);
      k.box([1.8, 0.1, 0.72], 0.04, C.navy, [0, 0.5, 0]);
      k.box([1.76, 0.18, 0.7], 0.08, C.white, [0, 0.62, 0], undefined, 3);
      k.box([0.44, 0.14, 0.52], 0.07, C.lilac, [-0.6, 0.76, 0], [0, 0, 0.18], 3);
      k.box([0.86, 0.06, 0.76], 0.03, C.leaf, [0.42, 0.72, 0], undefined, 2);
      k.box([0.16, 0.07, 0.78], 0.03, C.cream, [0.02, 0.725, 0], undefined, 2);
      k.box([0.5, 0.14, 0.3], 0.05, C.orange, [-0.1, 0.09, 0.62]);
    });
    // Rak: tiang, papan, botol, kotak, map.
    k.group({ at: [1.3, 1.05, -D / 2 + 0.34] }, () => {
      for (const y of [0, 0.42]) k.box([1.7, 0.06, 0.32], 0.025, C.maroon, [0, y, 0]);
      for (const x of [-0.8, 0.8]) k.box([0.06, 0.62, 0.3], 0.025, C.maroon, [x, 0.2, 0], undefined, 1);
      const bottle = (x: number, y: number, h: number, c: string) => {
        k.lathe([[0, 0], [0.075, 0], [0.085, 0.02], [0.085, h * 0.62], [0.04, h * 0.78], [0.04, h], [0, h]], c, [x, y, 0.02], undefined, 12);
        k.puck(0.05, 0.05, C.white, [x, y + h - 0.01, 0.02], undefined, 10);
      };
      bottle(-0.62, 0.03, 0.27, C.orange); bottle(-0.42, 0.03, 0.22, C.blue); bottle(-0.24, 0.03, 0.27, C.leaf);
      k.box([0.36, 0.22, 0.22], 0.03, C.white, [0.12, 0.14, 0.02]);
      k.extrude(plusShape(0.15, 0.05), 0.02, 0.005, C.leaf, { at: [0.12, 0.14, 0.135] });
      [C.sun, C.lilac, C.orange, C.blue].forEach((c, i) => k.box([0.07, 0.28, 0.2], 0.015, c, [0.42 + i * 0.085, 0.17, 0], [0, 0, i === 3 ? -0.12 : 0], 1));
      k.box([0.34, 0.16, 0.22], 0.03, C.lilac, [-0.5, 0.53, 0]);
      k.box([0.28, 0.12, 0.2], 0.03, C.sun, [-0.48, 0.67, 0], [0, 0.2, 0]);
      bottle(0.05, 0.45, 0.24, C.lilac); bottle(0.25, 0.45, 0.28, C.sun);
      k.lathe([[0, 0], [0.09, 0], [0.12, 0.13], [0, 0.13]], C.orange, [0.62, 0.45, 0], undefined, 12);
      k.ball([0.15, 0.13, 0.13], C.leaf, [0.62, 0.66, 0]);
    });
    // Timbangan dengan tiang.
    k.group({ at: [2.02, 0.02, 0.55], rot: [0, -0.3, 0] }, () => {
      k.box([0.42, 0.09, 0.46], 0.035, C.navy, [0, 0.05, 0]);
      k.box([0.34, 0.02, 0.28], 0.008, C.lilac, [0, 0.1, 0.05], undefined, 1);
      k.box([0.07, 1.05, 0.07], 0.025, C.navy, [0, 0.55, -0.18], undefined, 1);
      k.puck(0.17, 0.08, C.sun, [0, 1.12, -0.2], [Math.PI / 2, 0, 0], 18);
      k.puck(0.13, 0.02, C.white, [0, 1.12, -0.125], [Math.PI / 2, 0, 0], 18);
      k.box([0.02, 0.1, 0.012], 0.004, C.maroon, [0.02, 1.15, -0.1], [0, 0, -0.5], 0);
    });
    // Lampu gantung.
    for (const x of [-1.3, 1.1]) {
      k.puck(0.015, 0.3, C.navy, [x, H - 0.3, -0.3], undefined, 6);
      k.lathe([[0.03, 0.16], [0.07, 0.15], [0.24, 0], [0.22, -0.01], [0, 0.08]], C.sun, [x, H - 0.46, -0.3]);
      k.ball(0.07, C.white, [x, H - 0.42, -0.3]);
    }

    k.glow = 1;
    // Atap: pelat, bibir hijau, dan kanopi bergaris.
    k.extrude(roundRect(W + 0.5, ROOF_D + 0.4, 0.24), 0.2, 0.08, C.leaf, { at: [0, H + 0.09, ROOF_Z], rot: FLAT });
    k.extrude(roundRect(W + 0.1, ROOF_D, 0.18), 0.12, 0.05, C.cream, { at: [0, H + 0.23, ROOF_Z], rot: FLAT });
    for (let i = 0; i < 10; i++) {
      k.group({ at: [-W / 2 + 0.24 + i * 0.48, H + 0.03, ROOF_Z + ROOF_D / 2 + 0.3], rot: [0.6, 0, 0], s: [1, 1, 0.62] }, () => {
        k.box([0.48, 0.07, 0.56], 0.03, i % 2 ? C.white : C.leaf, [0, 0, 0]);
        k.puck(0.24, 0.07, i % 2 ? C.white : C.leaf, [0, -0.035, 0.27], undefined, 16);
      });
    }
    // Unit AC, pipa, dan antena di atap.
    k.box([0.8, 0.4, 0.5], 0.08, C.lilac, [1.75, H + 0.48, -1]);
    k.puck(0.15, 0.04, C.navy, [1.65, H + 0.48, -0.75], [Math.PI / 2, 0, 0], 18);
    for (const a of [0, 1.05, 2.1]) k.box([0.26, 0.03, 0.02], 0.008, C.lilac, [1.65, H + 0.48, -0.7], [0, 0, a], 1);
    k.tube([[2.15, H + 0.4, -1], [2.3, H + 0.4, -1.02], [2.3, H + 0.28, -1.1]], 0.04, C.navy, {}, 8);
  });
});

/** Papan nama di atap dengan tanda tambah putih di atas hijau. */
const roofSign = model((k) => {
  for (const x of [-1, 1]) k.puck(0.05, 0.4, C.navy, [x, 0, 0], undefined, 10);
  k.box([2.7, 0.62, 0.16], 0.08, C.leaf, [0.3, 0.55, 0]);
  k.extrude(roundRect(1.02, 1.02, 0.28), 0.24, 0.08, C.leaf, { at: [-1.35, 0.62, 0.02] });
  k.extrude(roundRect(0.86, 0.86, 0.2), 0.03, 0.01, C.green, { at: [-1.35, 0.62, 0.145] });
  k.extrude(plusShape(0.6, 0.21), 0.14, 0.04, C.white, { at: [-1.35, 0.62, 0.19] });
});

/** Benda di depan laptop: stetoskop, rak tabung, dan buku KIA. */
const tools = model((k) => {
  k.group({ at: [0.1, 0, 1.68], rot: [0, 0.25, 0] }, () => {
    k.tube([[-0.5, 0.05, -0.16], [-0.32, 0.05, 0.12], [0.02, 0.05, 0.2], [0.3, 0.05, 0.02], [0.52, 0.05, 0.12], [0.66, 0.05, -0.06]], 0.045, C.navy, {}, 40);
    for (const s of [-1, 1]) k.tube([[-0.5, 0.05, -0.16], [-0.72, 0.09, -0.2 + s * 0.14], [-0.98, 0.07, -0.18 + s * 0.12]], 0.03, C.lilac, {}, 14);
    for (const s of [-1, 1]) k.ball(0.055, C.navy, [-0.99, 0.07, -0.18 + s * 0.12]);
    k.puck(0.17, 0.09, C.sun, [0.7, 0, -0.18], undefined, 22);
    k.puck(0.12, 0.03, C.cream, [0.7, 0.08, -0.18], undefined, 22);
  });
  k.group({ at: [-4.25, 0, 1.72], rot: [0, 0.35, 0] }, () => {
    k.box([0.78, 0.07, 0.34], 0.03, C.cream, [0, 0.05, 0]);
    k.box([0.78, 0.06, 0.3], 0.025, C.cream, [0, 0.36, 0]);
    for (const x of [-0.36, 0.36]) k.box([0.06, 0.36, 0.28], 0.025, C.cream, [x, 0.2, 0], undefined, 1);
    [[-0.2, C.maroon], [0, C.orange], [0.2, C.maroon]].forEach(([x, c]) => {
      k.puck(0.065, 0.5, c as string, [x as number, 0.08, 0], undefined, 12);
      k.puck(0.075, 0.09, C.blue, [x as number, 0.55, 0], undefined, 12);
    });
  });
});

const book = model((k) => {
  k.box([0.92, 0.05, 1.2], 0.022, C.orange, [0, 0.03, 0]);
  k.box([0.86, 0.1, 1.12], 0.02, C.white, [0.01, 0.09, 0], undefined, 1);
  k.box([0.92, 0.05, 1.2], 0.022, C.orange, [0, 0.155, 0]);
  k.box([0.07, 0.17, 1.2], 0.03, C.maroon, [-0.45, 0.09, 0]);
  // Ibu dan anak di sampul.
  k.ball([0.12, 0.02, 0.12], C.cream, [-0.04, 0.185, 0.05]);
  k.ball([0.19, 0.02, 0.2], C.cream, [-0.04, 0.185, 0.34]);
  k.ball([0.075, 0.025, 0.075], C.maroon, [0.03, 0.195, 0.3]);
});

function yard(k: Kit) {
  tree(k, -4.35, -2.3, 1.2);
  tree(k, 4.75, -0.6, 0.85);
  for (const [x, z] of [[-4.9, -0.3], [-1.7, -2.6], [4.85, 0.6], [-2.4, 3.6]]) tuft(k, x, z, C.leaf);
  for (const [x, z, s] of [[-4.95, 0.35, 0.9], [-4.8, 0.6, 0.55], [4.9, 0.25, 0.7], [-3.7, 3.35, 0.8], [3.4, 3.45, 0.7]]) stone(k, x, z, s);
  // Jalan setapak dari rel ke pintu klinik.
  for (const [x, z, r] of [[1.35, 1.72, 0.2], [1.62, 1.28, -0.3], [1.42, 0.82, 0.4]]) k.extrude(roundRect(0.62, 0.4, 0.16), 0.08, 0.03, C.cream, { at: [x, 0.02, z], rot: [-Math.PI / 2, 0, r] });
  // Kotak bunga di kanan gedung.
  k.box([1.3, 0.3, 0.42], 0.09, C.maroon, [3.45, 0.15, 0.48]);
  k.box([1.16, 0.06, 0.3], 0.02, C.navy, [3.45, 0.29, 0.48], undefined, 1);
  k.group({ at: [0, 0.28, 0] }, () => [3, 3.25, 3.5, 3.75, 3.95].forEach((x, i) => flower(k, x, 0.45 + (i % 2) * 0.08, [C.orange, C.cream, C.sun][i % 3])));
}

const GROUND: Blob[] = [
  [1.98, -1.55, 5.1, 3.1, 0, 1.15], [-2.62, 0.1, 3.95, 2.65, -0.06, 1], [-4.35, -2.3, 1, 1, "o"], [4.75, -0.6, 0.7, 0.7, "o"],
  [3.45, 0.48, 1.3, 0.42], [-4.25, 1.72, 0.8, 0.36, 0.35], [0.1, 1.68, 1.5, 0.35, 0.25, 0.7], [0.22, 0.78, 0.92, 1.15, -0.35, 0.8], [0, 2.6, 9.6, 1.24, 0, 0.6],
  [-4.95, 0.35, 0.44, 0.34, "o"], [-3.7, 3.35, 0.4, 0.3, "o"], [3.4, 3.45, 0.34, 0.26, "o"], [4.9, 0.25, 0.34, 0.26, "o"],
];

export function Klinik({ station }: { station: number }) {
  return (
    <group>
      <Island ground={C.lilac} rock={C.cream} decor={yard} />
      <Contact blobs={GROUND} size={[11, 8]} position-y={0.012} />
      <Pop station={station} delay={0.05} position={[1.98, 0, -1.55]}>
        <Clay geometry={building()} />
        <group position={[-0.1, FLOOR + H + 0.27, -0.42]}>
          <Clay geometry={roofSign()} />
          <SignFace text="Klinik Mediva" size={[1.95, 0.44]} position={[0.52, 0.55, 0.085]} bg={C.leaf} fg={C.white} />
        </group>
      </Pop>
      <Pop station={station} delay={0.25} position={[-2.62, 0, 0.1]} rotation-y={-0.06}>
        <Laptop station={station} delay={0.45} image={stations[station].images[0]} screenBg={C.cream} screenFg={C.green} color={C.cream} keys={C.lilac} scale={1.17} />
      </Pop>
      <Pop station={station} delay={0.5}><Clay geometry={tools()} /></Pop>
      <Pop station={station} delay={0.6} position={[0.22, 0, 0.78]} rotation-y={-0.35}><Clay geometry={book()} /></Pop>
    </group>
  );
}
