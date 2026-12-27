import { stations } from "@/data/portfolio";
import { type Kit, LOW, plusShape, roundRect, solid, type V3 } from "../shared/kit";
import { Notebook } from "../shared/Notebook";
import { platform } from "../shared/platform";
import { Pop } from "../shared/Pop";
import { SignFace } from "../shared/Sign";
import { Solid } from "../shared/surface";

/*
 * Klinik keramik putih dengan dinding depan terbuka. Koordinat gedung: x -2.4 sampai 2.4,
 * lantai di y = 0.24, depan di z = 1.4. Kiri ruang tunggu, kanan ruang periksa.
 */
const W = 4.8;
const D = 2.8;
const FLOOR = 0.24;
const H = 2.35;
const ROOF_D = 1.5;
const ROOF_Z = -D / 2 + ROOF_D / 2;
const FLAT: V3 = [-Math.PI / 2, 0, 0];
const BACK: V3 = [Math.PI / 2, 0, 0];

function chair(k: Kit, x: number, z: number) {
  k.box([0.4, 0.09, 0.4], 0.04, "orange", [x, 0.4, z]);
  k.box([0.4, 0.42, 0.08], 0.04, "orange", [x, 0.66, z - 0.19], [-0.12, 0, 0]);
}

/** Simpul sensor: badan keramik, kaca hitam, dan cincin LED. */
function sensor(k: Kit, at: V3, s = 1, rot?: V3) {
  k.group({ at, rot, s }, () => {
    k.puck(0.2, 0.12, "shell", [0, 0, 0], undefined, 24);
    k.lathe([[0.145, 0.12], [0.165, 0.12], [0.165, 0.145], [0.145, 0.145]], "ledIce", undefined, undefined, 24);
    k.lathe([[0.14, 0.12], [0.13, 0.17], [0.09, 0.21], [0, 0.23]], "glass", undefined, undefined, 20);
  });
}

const building = solid((k) => {
  k.extrude(roundRect(W + 0.34, D + 0.34, 0.34), FLOOR, 0.06, "shell", { at: [0, FLOOR / 2, 0], rot: FLAT }, 8);
  k.extrude(roundRect(W + 0.37, D + 0.37, 0.34), 0.03, 0.006, "copper", { at: [0, 0.07, 0], rot: FLAT }, 8);
  k.box([2.2, 0.03, D - 0.2], 0.01, "ice", [-1.22, FLOOR + 0.01, 0], undefined, 1);
  k.box([2.34, 0.03, D - 0.2], 0.01, "matte", [1.14, FLOOR + 0.01, 0], undefined, 1);
  k.group({ at: [0, FLOOR, 0] }, () => {
    // Dinding keramik. Kiri lebih pendek karena kamera melihat dari kiri.
    k.box([0.18, H, 1.55], 0.08, "shell", [-W / 2 + 0.09, H / 2, -D / 2 + 0.775], undefined, 3);
    k.box([0.18, H, D], 0.08, "shell", [W / 2 - 0.09, H / 2, 0], undefined, 3);
    k.box([W - 0.1, H, 0.14], 0.06, "shell", [0, H / 2, -D / 2 + 0.07], undefined, 3);
    k.box([W - 0.36, H - 0.06, 0.05], 0.02, "room", [0, H / 2, -D / 2 + 0.155], undefined, 1);
    k.box([0.05, H - 0.1, D - 0.2], 0.02, "room", [W / 2 - 0.2, H / 2, 0], undefined, 1);
    k.box([0.12, H - 0.12, 1.2], 0.05, "room", [-0.08, H / 2 - 0.06, -D / 2 + 0.7], undefined, 3);
    k.box([W - 0.4, 0.05, 0.05], 0.015, "copper", [0, 0.68, -D / 2 + 0.19], undefined, 1);

    // Ruang tunggu: deret kursi, layar dinding, jam, meja kecil berisi buku.
    for (const x of [-1.72, -1.27, -0.82]) chair(k, x, -0.75);
    k.box([1.4, 0.05, 0.1], 0.02, "dark", [-1.27, 0.32, -0.75], undefined, 1);
    for (const x of [-1.82, -0.72]) for (const z of [-0.9, -0.6]) k.puck(0.03, 0.34, "dark", [x, 0.02, z], undefined, 8);
    k.box([1.02, 0.62, 0.06], 0.03, "glass", [-1.52, 1.45, -D / 2 + 0.2]);
    // Ibu dan bayi, digambar dari bentuk bulat di layar dinding.
    k.ball([0.085, 0.085, 0.012], "ledOrange", [-1.6, 1.6, -D / 2 + 0.235]);
    k.ball([0.13, 0.14, 0.012], "ledOrange", [-1.6, 1.38, -D / 2 + 0.235]);
    k.ball([0.055, 0.055, 0.02], "ledIce", [-1.51, 1.4, -D / 2 + 0.24]);
    for (const [y, w] of [[1.6, 0.3], [1.48, 0.38], [1.36, 0.22]]) k.box([w, 0.035, 0.012], 0.004, "ledIce", [-1.36 + w / 2, y, -D / 2 + 0.236], undefined, 0);
    k.puck(0.2, 0.06, "dark", [-0.55, 1.5, -D / 2 + 0.17], BACK, 26);
    k.puck(0.165, 0.03, "white", [-0.55, 1.5, -D / 2 + 0.215], BACK, 26);
    k.box([0.022, 0.12, 0.02], 0.007, "dark", [-0.55, 1.55, -D / 2 + 0.25], undefined, 0);
    k.box([0.09, 0.022, 0.02], 0.007, "orange", [-0.51, 1.5, -D / 2 + 0.25], undefined, 0);
    k.puck(0.34, 0.06, "white", [-1.15, 0.34, 0.35], undefined, 28);
    k.lathe([[0, 0], [0.2, 0], [0.18, 0.04], [0.05, 0.08], [0.05, 0.35], [0, 0.35]], "copper", [-1.15, 0.02, 0.35]);
    k.box([0.26, 0.03, 0.2], 0.012, "ice", [-1.2, 0.415, 0.35], [0, 0.4, 0], 1);
    k.box([0.24, 0.03, 0.18], 0.012, "orange", [-1.1, 0.44, 0.37], [0, -0.3, 0], 1);

    // Ruang periksa: ranjang, bantal, selimut, pijakan.
    k.group({ at: [0.98, 0, -0.45] }, () => {
      k.box([1.5, 0.36, 0.5], 0.08, "white", [0, 0.24, 0], undefined, 3);
      k.box([1.8, 0.1, 0.72], 0.04, "dark", [0, 0.5, 0]);
      k.box([1.76, 0.18, 0.7], 0.08, "white", [0, 0.62, 0], undefined, 3);
      k.box([0.44, 0.14, 0.52], 0.07, "ice", [-0.6, 0.76, 0], [0, 0, 0.18], 3);
      k.box([0.86, 0.06, 0.76], 0.03, "orange", [0.42, 0.72, 0], undefined, 2);
      k.box([0.16, 0.07, 0.78], 0.03, "white", [0.02, 0.725, 0], undefined, 2);
      k.box([0.5, 0.14, 0.3], 0.05, "dark", [-0.1, 0.09, 0.62]);
    });
    // Rak dinding: botol, kotak, map, tanaman kecil.
    k.group({ at: [1.2, 1.12, -D / 2 + 0.32] }, () => {
      for (const y of [0, 0.42]) k.box([1.7, 0.05, 0.3], 0.02, "white", [0, y, 0]);
      const bottle = (x: number, y: number, h: number, c: string) => {
        k.lathe([[0, 0], [0.075, 0], [0.085, 0.02], [0.085, h * 0.62], [0.04, h * 0.78], [0.04, h], [0, h]], c, [x, y, 0.02], undefined, 14);
        k.puck(0.05, 0.05, "dark", [x, y + h - 0.01, 0.02], undefined, 10);
      };
      bottle(-0.62, 0.03, 0.27, "orange"); bottle(-0.42, 0.03, 0.22, "ice"); bottle(-0.24, 0.03, 0.27, "white");
      k.box([0.36, 0.22, 0.22], 0.03, "ice", [0.12, 0.14, 0.02]);
      ["dark", "ice", "orange", "dark"].forEach((c, i) => k.box([0.07, 0.28, 0.2], 0.015, c, [0.42 + i * 0.085, 0.17, 0], [0, 0, i === 3 ? -0.12 : 0], 1));
      k.box([0.34, 0.16, 0.22], 0.03, "dark", [-0.5, 0.53, 0]);
      k.box([0.28, 0.12, 0.2], 0.03, "orange", [-0.48, 0.67, 0], [0, 0.2, 0]);
      bottle(0.05, 0.45, 0.24, "ice"); bottle(0.25, 0.45, 0.28, "orange");
    });
    // Timbangan berdiri dengan muka bundar.
    k.group({ at: [1.95, 0.02, 0.62], rot: [0, -0.3, 0] }, () => {
      k.box([0.42, 0.09, 0.46], 0.035, "dark", [0, 0.05, 0]);
      k.box([0.34, 0.02, 0.28], 0.008, "ice", [0, 0.1, 0.05], undefined, 1);
      k.box([0.06, 1.05, 0.06], 0.02, "steel", [0, 0.55, -0.18], undefined, 1);
      k.puck(0.17, 0.08, "dark", [0, 1.12, -0.2], BACK, 22);
      k.puck(0.125, 0.02, "ledIce", [0, 1.12, -0.125], BACK, 22);
    });
    // Lampu garis di langit-langit.
    k.box([W - 0.7, 0.03, 0.07], 0.01, "ledOrange", [0, H - 0.06, -0.1], undefined, 1);

    // Atap: dua pelat keramik dengan garis cahaya di sela.
    k.extrude(roundRect(W + 0.5, ROOF_D + 0.5, 0.36), 0.16, 0.06, "shell", { at: [0, H + 0.08, ROOF_Z], rot: FLAT }, 10);
    k.extrude(roundRect(W + 0.2, ROOF_D + 0.2, 0.3), 0.04, 0.008, "ledOrange", { at: [0, H + 0.175, ROOF_Z], rot: FLAT }, 10);
    k.extrude(roundRect(W + 0.24, ROOF_D + 0.24, 0.3), 0.14, 0.05, "shell", { at: [0, H + 0.26, ROOF_Z], rot: FLAT }, 10);
    // Di atap: panel surya, unit udara, dan sensor.
    k.group({ at: [1.35, H + 0.34, -0.85], rot: [0.32, 0, 0] }, () => {
      k.box([1.3, 0.06, 0.74], 0.02, "dark", [0, 0.16, 0], undefined, 1);
      for (let c = 0; c < 4; c++) for (let r = 0; r < 2; r++) k.box([0.28, 0.02, 0.31], 0.006, "glass", [-0.465 + c * 0.31, 0.195, -0.165 + r * 0.33], undefined, 0);
    });
    sensor(k, [2.2, H + 0.33, -0.3], 0.9);
  });
  // Sensor di dinding kanan depan dan di tepi pondasi.
  sensor(k, [W / 2 - 0.09, 1.72, D / 2 - 0.02], 0.62, BACK);
  for (const x of [-1.95, -1.6, -1.25]) k.box([0.2, 0.05, 0.03], 0.012, "ledIce", [x, 0.13, D / 2 + 0.17], undefined, 0);
});

/** Papan nama dengan tanda tambah putih di atas kaca hitam, bukan palang merah. */
const roofSign = solid((k) => {
  for (const x of [-0.9, 1.3]) k.puck(0.045, 0.34, "copper", [x, 0, 0], undefined, 12);
  k.box([2.75, 0.62, 0.16], 0.1, "glass", [0.32, 0.55, 0]);
  k.extrude(roundRect(0.96, 0.96, 0.3), 0.24, 0.08, "shell", { at: [-1.35, 0.6, 0.02] }, 8);
  k.extrude(roundRect(0.78, 0.78, 0.22), 0.03, 0.01, "glass", { at: [-1.35, 0.6, 0.145] }, 8);
  k.extrude(plusShape(0.5, 0.17), 0.08, 0.025, "ledIce", { at: [-1.35, 0.6, 0.17] });
});

/** Sensor kecil bertiang di panggung, tersambung kabel tipis ke klinik. */
const nodes = solid((k) => {
  platform(k, 10.4, 5.6, 0.05, 0.15);
  for (const [x, z, h, s] of [[0.55, 1.75, 0.95, 0.95], [1.35, 2.15, 0.5, 0.8]]) {
    k.lathe([[0, 0], [0.26, 0], [0.24, 0.05], [0.06, 0.09], [0.045, 0.14], [0.045, h], [0, h]], "shell", [x, 0, z], undefined, LOW ? 12 : 22);
    k.puck(0.07, 0.05, "copper", [x, h - 0.12, z], undefined, 16);
    sensor(k, [x, h, z], s);
  }
  k.tube([[1.35, 0.03, 2.1], [0.95, 0.03, 2.25], [0.55, 0.03, 1.7], [0.75, 0.03, 1.1], [0.6, 0.03, 0.4]], 0.026, "copper", {}, 40);
});

/** Buku KIA yang dipegang robot. Tulisannya ditempel terpisah. */
const book = solid((k) => {
  k.box([1.36, 0.06, 1.72], 0.028, "orange", [0, -0.11, 0]);
  k.box([1.28, 0.17, 1.62], 0.02, "white", [0.02, 0, 0], undefined, 1);
  k.box([1.36, 0.06, 1.72], 0.028, "orange", [0, 0.11, 0]);
  k.box([0.08, 0.27, 1.72], 0.035, "orange", [-0.66, 0, 0]);
  k.box([0.1, 0.012, 1.5], 0.004, "white", [-0.5, 0.142, 0], undefined, 0);
  // Ibu dan bayi di sampul.
  k.ball([0.15, 0.03, 0.15], "white", [0.08, 0.145, -0.02]);
  k.ball([0.25, 0.03, 0.27], "white", [0.08, 0.145, 0.4]);
  k.ball([0.1, 0.045, 0.1], "ice", [0.2, 0.155, 0.32]);
});

export function BukuKia() {
  return (
    <group position={[0.18, -1.0, 1.72]} rotation={[0.95, 0, 0.04]}>
      <Solid geometry={book()} />
      <SignFace text="Buku KIA" size={[1.05, 0.3]} position={[0.06, 0.143, -0.52]} rotation-x={-Math.PI / 2} bg="#FF5A1F" fg="#0B1020" />
    </group>
  );
}

export function Klinik({ station }: { station: number }) {
  const { images, tone } = stations[station];
  return (
    <group>
      <Pop station={station}><Solid geometry={nodes()} castShadow={false} /></Pop>
      <Pop station={station} delay={0.08} position={[0.8, 0, -1.25]}>
        <Solid geometry={building()} />
        <group position={[-0.75, FLOOR + H + 0.32, -0.3]}>
          <Solid geometry={roofSign()} />
          <SignFace text="Klinik Mediva" size={[1.95, 0.42]} position={[0.55, 0.55, 0.085]} bg="#04060A" fg="#F5F7FB" />
        </group>
      </Pop>
      <Pop station={station} delay={0.25} position={[-2.95, 0, 0.85]} rotation-y={0.12}>
        <Notebook station={station} delay={0.45} image={images[0]} tone={tone} scale={1.25} />
      </Pop>
    </group>
  );
}
