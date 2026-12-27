import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { type Group, Shape, type Vector3 } from "three";
import { stations } from "@/data/portfolio";
import { travel } from "@/lib/travel";
import { type Blob, Clay, Contact } from "../shared/clay";
import { Cloths, type Hanging } from "../shared/Cloth";
import { Island, type IslandShape, outline, PLAIN } from "../shared/Island";
import { C, type Kit, LOW, model, roundRect, type V3 } from "../shared/kit";
import { Laptop } from "../shared/Laptop";
import { flower, stone, tuft } from "../shared/nature";
import { Pop } from "../shared/Pop";
import { SignFace } from "../shared/Sign";

/*
 * Tiga lapis: laut di depan, pasir, dan teras rumput tempat toko berdiri.
 * Rel menyeberang di atas air. Sisi toko di kanan, sisi pantai di kiri.
 */
const SEA = -0.24;
const TERRACE = 0.5;
const FLAT: V3 = [-Math.PI / 2, 0, 0];

/** Permukaan lautnya sendiri yang menjadi atas pulau, lalu tumpah di tepinya. */
const SHAPE: IslandShape = {
  ...PLAIN,
  a: 5.5,
  b: 4.05,
  power: 2.5,
  lobes: [0.022, 5, 0.6],
  waves: 13,
  top: [[0.001, SEA, 0], [0.5, SEA, 0], [0.95, SEA, 0], [0.985, SEA - 0.04, 0], [1.005, SEA - 0.16, 0], [1.01, SEA - 0.36, 0.2], [0.995, SEA - 0.58, 0.5], [0.96, SEA - 0.66, 0.55], [0.9, SEA - 0.56, 0.4]],
  base: [[0.95, -0.5, 0], [0.945, -0.95, 0.1], [0.84, -1.3, 0.3], [0.64, -1.6, 0.35], [0.6, -1.95, 0.3], [0.38, -2.3, 0.4], [0.16, -2.55, 0.2], [0.001, -2.6, 0]],
};

/** Garis pantai: z tepi pasir pada tiap x, dengan teluk kecil untuk perahu. */
const shore = (x: number) => 1.55 + 0.16 * Math.sin(x * 1.3 + 0.4) - 0.5 * Math.exp(-(((x + 0.75) / 1.05) ** 2)) + (x < -4 ? (x + 4) * 0.35 : 0);

function land(scale: number, out: number) {
  const pts: [number, number][] = [];
  const n = 72;
  for (let i = 0; i < n; i++) {
    const [x, z] = outline(SHAPE, Math.PI * (0.75 + (i / n) * 1.5));
    if (z * scale < shore(x * scale) + out) pts.push([x * scale, z * scale]);
  }
  const from = pts[pts.length - 1][0];
  const to = pts[0][0];
  for (let i = 1; i < 26; i++) {
    const x = from + ((to - from) * i) / 26;
    pts.push([x, shore(x) + out]);
  }
  const s = new Shape();
  pts.forEach(([x, z], i) => (i ? s.lineTo(x, -z) : s.moveTo(x, -z)));
  s.closePath();
  return s;
}

function terrace() {
  const s = new Shape();
  const pts: [number, number][] = [];
  for (let i = 0; i < 80; i++) {
    const [x, z] = outline(SHAPE, Math.PI + (i / 80) * Math.PI * 1.15);
    if (x * 0.93 > -1.75 && z * 0.93 < 0.2) pts.push([x * 0.93, z * 0.93]);
  }
  pts.push([4.75, 0.42], [4.3, 0.56], [-1.3, 0.3], [-1.62, 0.15], [-1.78, -0.2]);
  pts.forEach(([x, z], i) => (i ? s.lineTo(x, -z) : s.moveTo(x, -z)));
  s.closePath();
  return s;
}

function palm(k: Kit, x: number, z: number, lean: number, h: number, turn: number, y = 0) {
  const frond = new Shape();
  const teeth = LOW ? 4 : 6;
  frond.moveTo(0, -0.04);
  for (let i = 0; i < teeth; i++) {
    const t = (i + 0.55) / teeth;
    const w = 0.3 * Math.sin(Math.PI * (0.16 + t * 0.8));
    frond.lineTo(t * 1.7, -w);
    frond.lineTo(t * 1.7 + 0.09, -w * 0.55);
  }
  frond.lineTo(1.75, 0);
  for (let i = teeth - 1; i >= 0; i--) {
    const t = (i + 0.55) / teeth;
    const w = 0.3 * Math.sin(Math.PI * (0.16 + t * 0.8));
    frond.lineTo(t * 1.7 + 0.09, w * 0.55);
    frond.lineTo(t * 1.7, w);
  }
  frond.lineTo(0, 0.04);
  k.group({ at: [x, y, z], rot: [0, turn, 0] }, () => {
    const at = (t: number): V3 => [lean * t * t, h * t, 0];
    k.lathe([[0, 0], [0.34, 0], [0.24, 0.12], [0.17, 0.3], [0, 0.3]], C.orange, undefined, undefined, 12);
    const rings = LOW ? 6 : 9;
    for (let i = 0; i < rings; i++) {
      const p = at((i + 0.5) / rings);
      const r = 0.17 - 0.07 * (i / rings);
      k.lathe([[0, 0], [r * 0.82, 0], [r, (h / rings) * 0.8], [r * 0.9, h / rings + 0.03], [0, h / rings + 0.03]], i % 2 ? C.orange : C.maroon, [p[0], p[1] - h / rings / 2, 0], [0, 0, (-2 * lean * (i + 0.5)) / rings / h], 10);
    }
    k.group({ at: at(1) }, () => {
      const fronds = LOW ? 6 : 8;
      for (let i = 0; i < fronds; i++) {
        const up = i % 2 ? 0.55 : 0.2;
        k.group({ rot: [0, (i / fronds) * Math.PI * 2 + 0.3, 0] }, () => {
          k.deform((v: Vector3) => {
            v.y += v.x * up - v.x * v.x * 0.46 - Math.abs(v.z) * 0.5;
          }, () => k.extrude(frond, 0.05, 0.015, i % 2 ? C.leaf : C.green, { rot: FLAT }));
        });
      }
      for (const [cx, cz] of [[0.14, 0.1], [-0.12, 0.13], [0.02, -0.16]]) k.ball([0.13, 0.15, 0.13], C.maroon, [cx, -0.13, cz]);
    });
  });
}

function shoreline(k: Kit) {
  // Pasir basah di bawah, pasir kering di atasnya.
  k.extrude(land(0.965, 0), 0.26, 0.09, C.cream, { at: [0, -0.13, 0], rot: FLAT });
  k.extrude(terrace(), TERRACE + 0.1, 0.12, C.leaf, { at: [0, (TERRACE - 0.1) / 2, 0], rot: FLAT });

  // Undakan batu dari pasir ke toko.
  for (const [i, z] of [0.78, 0.5].entries()) k.extrude(roundRect(1.35 - i * 0.15, 0.42, 0.12), 0.18 + i * 0.17, 0.05, C.cream, { at: [-0.02, 0.09 + i * 0.085, z - 0.1], rot: FLAT });

  // Tiang rel di air, masing-masing dengan riak.
  for (const x of [-4.2, -2.8, -1.4, 0, 1.4, 2.8, 4.2]) {
    for (const z of [2.12, 3.08]) {
      k.puck(0.11, 0.42, C.maroon, [x, SEA - 0.12, z], undefined, 10);
      k.ring(0.2, 0.022, C.white, { at: [x, SEA + 0.01, z], rot: [Math.PI / 2, 0, 0] });
    }
  }
  // Ombak kecil di laut lepas.
  for (const [x, z, s] of [[-3.7, 3.5, 1], [-1.9, 3.72, 0.8], [0.6, 3.6, 1], [2.9, 3.55, 0.8], [-3.6, 1.95, 0.7]]) {
    k.tube([[-0.36, 0, 0], [-0.18, 0.05, -0.04], [0, 0, 0], [0.18, 0.05, -0.04], [0.36, 0, 0]], 0.026, C.lilac, { at: [x, SEA + 0.02, z], s });
  }

  palm(k, -4.15, -2.25, 0.45, 3.5, 0.8);
  palm(k, 3.75, -2.65, 0.5, 3.35, 0.5, TERRACE - 0.05);
  palm(k, -2.75, -3.2, -0.3, 2.75, 1.35);

  // Bintang laut, kerang, kelapa jatuh, dan kepiting.
  k.group({ at: [-1.75, 0.03, 0.72], rot: [0, 0.4, 0] }, () => {
    for (let i = 0; i < 5; i++) k.ball([0.06, 0.04, 0.15], C.orange, [Math.sin(i * 1.257) * 0.1, 0, Math.cos(i * 1.257) * 0.1], [0, i * 1.257, 0]);
  });
  for (const [x, z, c] of [[-4.75, 0.55, C.lilac], [1.7, 1.25, C.lilac], [3.6, 1.2, C.orange]] as [number, number, string][]) {
    k.lathe([[0, 0], [0.13, 0.01], [0.12, 0.06], [0.07, 0.11], [0, 0.13]], c, [x, 0, z], [0.5, x, 0], 9);
  }
  k.ball([0.15, 0.14, 0.17], C.maroon, [-4.75, 0.12, -0.75]);
  k.group({ at: [2.75, 0.1, 1.15], rot: [0, -0.4, 0] }, () => {
    k.ball([0.2, 0.12, 0.15], C.maroon);
    for (const s of [-1, 1]) {
      k.ball([0.075, 0.06, 0.06], C.maroon, [s * 0.27, 0.05, 0.13]);
      k.ball(0.032, C.white, [s * 0.07, 0.14, 0.09]);
      for (const z of [-0.07, 0.03]) k.tube([[s * 0.15, 0, z], [s * 0.27, 0.03, z], [s * 0.31, -0.09, z]], 0.018, C.maroon, {}, 5);
    }
  });
  k.group({ at: [0, TERRACE, 0] }, () => {
    for (const [x, z] of [[4.65, -0.3], [1.55, 0.25], [-1.35, 0.02]]) tuft(k, x, z, C.green);
    for (const [x, z, c] of [[1.75, 0.3, C.cream], [4.5, 0.12, C.sun], [-1.15, 0.12, C.orange]] as [number, number, string][]) flower(k, x, z, c);
    stone(k, 4.75, -0.75, 0.8);
  });
}

/** Buih di tepi pasir, bergerak pelan maju mundur. */
const foamShape = model((k) => {
  k.extrude(land(0.965, 0.3), 0.05, 0.02, C.lilac, { at: [0, SEA + 0.005, 0], rot: FLAT });
  k.extrude(land(0.965, 0.13), 0.08, 0.03, C.white, { at: [0, SEA + 0.03, 0], rot: FLAT });
});

/** Rangka toko. Titik nol di tengah lantai, depan ke +z. */
const W = 3.45;
const D = 2.3;
const EAVE = 2.3;
const shop = model((k) => {
  k.extrude(roundRect(W + 0.3, D + 0.3, 0.14), 0.14, 0.05, C.cream, { at: [0, 0.05, 0], rot: FLAT });
  k.group({ at: [0, 0.12, 0] }, () => {
    k.box([W - 0.1, 0.03, D - 0.1], 0.01, C.orange, [0, 0.01, 0], undefined, 0);
    for (let i = 0; i < 5; i++) k.box([W - 0.1, 0.008, 0.02], 0.003, C.maroon, [0, 0.028, -0.8 + i * 0.4], undefined, 0);
    k.glow = 1.45;
    k.box([W, EAVE, 0.14], 0.05, C.cream, [0, EAVE / 2, -D / 2 + 0.07], undefined, 3);
    k.glow = 1.2;
    k.box([0.14, EAVE, 1.1], 0.05, C.cream, [-W / 2 + 0.07, EAVE / 2, -D / 2 + 0.55]);
    k.box([0.14, EAVE, 1.5], 0.05, C.cream, [W / 2 - 0.07, EAVE / 2, -D / 2 + 0.75]);
    k.glow = 1;
    // Tiang dan balok depan.
    for (const x of [-W / 2 + 0.1, W / 2 - 0.1]) {
      k.box([0.26, 0.2, 0.26], 0.06, C.cream, [x, 0.1, D / 2 - 0.12]);
      k.box([0.15, EAVE, 0.15], 0.05, C.maroon, [x, EAVE / 2, D / 2 - 0.12]);
      k.box([0.24, 0.12, 0.24], 0.04, C.sun, [x, EAVE - 0.16, D / 2 - 0.12]);
    }
    k.box([W + 0.1, 0.16, 0.16], 0.05, C.maroon, [0, EAVE - 0.04, D / 2 - 0.12]);
    k.puck(0.035, W - 0.3, C.sun, [-W / 2 + 0.15, EAVE - 0.17, D / 2 + 0.02], [0, 0, -Math.PI / 2], 8);
  });

  // Atap joglo: lereng landai lebar, lalu mahkota curam. Tiap lapis satu baris genteng.
  k.group({ at: [0, EAVE + 0.12, -0.02], s: [0.92, 0.94, 0.97] }, () => {
    const tiers: [number, number, number][] = [
      [4.7, 3.1, 0], [4.2, 2.72, 0.15], [3.7, 2.32, 0.3], [3.2, 1.92, 0.45], [2.75, 1.52, 0.62],
      [2.4, 1.2, 0.82], [2.12, 0.9, 1.03], [1.86, 0.62, 1.24],
    ];
    tiers.forEach(([w, d, y], i) => k.extrude(roundRect(w, d, 0.12), 0.2 + (i > 3 ? 0.05 : 0), 0.06, i === 4 ? C.maroon : C.orange, { at: [0, y + 0.1, 0], rot: FLAT }, 3));
    k.box([1.95, 0.16, 0.24], 0.07, C.maroon, [0, 1.52, 0]);
    for (const s of [-1, 1]) {
      k.tube([[s * 0.9, 1.52, 0], [s * 1.08, 1.6, 0], [s * 1.14, 1.8, 0]], 0.065, C.maroon, {}, 7);
      // Bubungan di keempat sudut.
      for (const f of [-1, 1]) k.tube([[s * 1.35, 0.72, f * 0.72], [s * 1.85, 0.45, f * 1.12], [s * 2.36, 0.2, f * 1.52]], 0.07, C.maroon, {}, 8);
    }
    k.lathe([[0, 0], [0.09, 0], [0.12, 0.08], [0.05, 0.16], [0.07, 0.24], [0, 0.36]], C.sun, [0, 1.58, 0], undefined, 12);
    for (const x of [-0.7, 0.7]) k.box([0.07, 0.4, 0.07], 0.025, C.navy, [x, 0.42, 1.3], undefined, 1);
    k.box([2, 0.52, 0.13], 0.06, C.maroon, [0, 0.56, 1.36]);
  });
});

/** Barang di dalam toko. Dipisah karena sudah teduh oleh atap, jadi tidak perlu ikut membuat bayangan. */
const goods = model((k) => {
  k.group({ at: [0, 0.12, 0] }, () => {
    k.glow = 1.2;
    // Rak di dinding belakang, penuh kain lipat.
    const colors = [C.navy, C.maroon, C.sun, C.leaf, C.lilac, C.orange, C.blue];
    for (const [r, y] of [0.42, 0.86, 1.3].entries()) {
      k.box([2.8, 0.06, 0.42], 0.025, C.maroon, [0, y, -D / 2 + 0.33], undefined, 1);
      for (let i = 0; i < 6; i++) {
        const stack = 2 + ((i + r) % 3);
        for (let j = 0; j < stack; j++) {
          k.box([0.38, 0.075, 0.32], 0.032, colors[(i * 2 + j * 3 + r) % 7], [-1.17 + i * 0.465, y + 0.07 + j * 0.078, -D / 2 + 0.35], [0, ((i + j) % 3) * 0.05 - 0.05, 0], 1);
        }
      }
    }
    for (const x of [-1.4, 1.4]) k.box([0.07, 1.62, 0.42], 0.025, C.maroon, [x, 0.8, -D / 2 + 0.33], undefined, 1);

    // Meja kasir dengan gulungan kain.
    k.box([1.15, 0.62, 0.46], 0.08, C.leaf, [0.55, 0.32, 0.05]);
    k.box([1.27, 0.09, 0.56], 0.04, C.cream, [0.55, 0.67, 0.05]);
    k.glow = 1.1;
    for (const [i, c] of [C.maroon, C.sun, C.blue].entries()) {
      k.group({ at: [0.32 + (i === 2 ? 0.09 : i * 0.18), 0.8 + (i === 2 ? 0.14 : 0), -0.14], rot: [Math.PI / 2, 0, 0] }, () => {
        k.puck(0.088, 0.4, c, undefined, undefined, 12);
        k.puck(0.035, 0.44, C.cream, [0, -0.02, 0], undefined, 8);
      });
    }
    k.box([0.3, 0.16, 0.24], 0.04, C.navy, [0.92, 0.79, 0.02]);
    k.box([0.24, 0.13, 0.03], 0.012, C.lilac, [0.92, 0.92, -0.06], [-0.35, 0, 0], 1);

    // Manekin berkemeja.
    k.group({ at: [-0.5, 0, 0.12] }, () => {
      k.lathe([[0, 0], [0.2, 0], [0.19, 0.04], [0.035, 0.07], [0.035, 0.55], [0, 0.55]], C.navy, undefined, undefined, 14);
      k.lathe([[0, 0.5], [0.24, 0.5], [0.22, 0.75], [0.27, 1.02], [0.22, 1.16], [0.09, 1.22], [0.07, 1.32], [0, 1.33]], C.maroon, undefined, undefined, 16);
      for (const s of [-1, 1]) k.tube([[s * 0.2, 1.12, 0], [s * 0.33, 0.98, 0.02], [s * 0.35, 0.8, 0.05]], 0.075, C.maroon, {}, 5);
      k.box([0.035, 0.66, 0.02], 0.008, C.sun, [0, 0.82, 0.255], undefined, 1);
      for (const y of [0.62, 0.8, 0.98]) for (const s of [-1, 1]) k.ball([0.05, 0.05, 0.02], C.sun, [s * 0.12, y, 0.215]);
    });

  });
});

/** Tungku, wajan malam, dan canting di depan toko. */
const wax = model((k) => {
  k.lathe([[0, 0], [0.2, 0], [0.17, 0.08], [0.22, 0.28], [0.17, 0.28], [0, 0.2]], C.maroon, undefined, undefined, 16);
  k.lathe([[0, 0.24], [0.12, 0.25], [0.27, 0.36], [0.29, 0.39], [0.25, 0.38], [0, 0.33]], C.navy, undefined, undefined, 18);
  k.puck(0.21, 0.03, C.sun, [0, 0.335, 0], undefined, 16);
  k.tube([[0.1, 0.4, 0], [0.42, 0.58, 0.04]], 0.026, C.cream, {}, 3);
  k.ball([0.055, 0.045, 0.045], C.orange, [0.07, 0.39, 0]);
});

/** Jukung: badan ramping dengan dua cadik. */
const boat = model((k) => {
  const hull = (l: number, w: number) => {
    const s = new Shape();
    s.moveTo(-l, 0);
    s.quadraticCurveTo(-l * 0.4, w, 0, w);
    s.quadraticCurveTo(l * 0.4, w, l, 0);
    s.quadraticCurveTo(l * 0.4, -w, 0, -w);
    s.quadraticCurveTo(-l * 0.4, -w, -l, 0);
    return s;
  };
  const sheer = (v: Vector3) => {
    const low = Math.max(0, 0.2 - v.y);
    v.x *= 1 - low * 0.9;
    v.z *= 1 - low * 1.7;
    v.y += v.x * v.x * 0.3;
  };
  k.deform(sheer, () => {
    k.extrude(hull(0.98, 0.25), 0.3, 0.04, C.sun, { at: [0, 0.12, 0], rot: FLAT });
    k.extrude(hull(1, 0.265), 0.07, 0.025, C.maroon, { at: [0, 0.27, 0], rot: FLAT });
    k.extrude(hull(0.82, 0.17), 0.03, 0.01, C.navy, { at: [0, 0.305, 0], rot: FLAT });
  });
  for (const x of [-0.3, 0.3]) k.box([0.12, 0.035, 0.38], 0.015, C.cream, [x, 0.345, 0], undefined, 1);
  for (const x of [-0.42, 0.42]) k.tube([[x, 0.12, -0.58], [x, 0.36, -0.3], [x, 0.4, 0], [x, 0.36, 0.3], [x, 0.12, 0.58]], 0.024, C.maroon, {}, 12);
  for (const s of [-1, 1]) k.tube([[-0.72, 0.13, s * 0.58], [-0.4, 0.08, s * 0.58], [0.4, 0.08, s * 0.58], [0.72, 0.13, s * 0.58]], 0.045, C.cream, {}, 9);
  k.group({ at: [0.02, 0.4, 0.04], rot: [0, 0.35, 0] }, () => {
    k.tube([[-0.62, 0, 0], [0.4, 0, 0]], 0.022, C.orange, {}, 3);
    k.ball([0.17, 0.022, 0.07], C.orange, [0.52, 0, 0]);
  });
});

const GROUND: Blob[] = [
  [-3.42, 0.12, 2.8, 1.95, -0.05], [-4.15, -2.25, 0.75, 0.75, "o"], [-2.75, -3.2, 0.7, 0.7, "o"],
  [1.6, 0.42, 6.3, 0.4, 0, 0.8], [-1.85, -1.6, 0.4, 3.2, 0, 0.8], [-1.75, 0.72, 0.4, 0.4, "o", 0.7], [2.75, 1.15, 0.5, 0.36, "o", 0.8], [-0.02, 0.62, 1.4, 0.7, 0, 0.7],
];
const ON_TERRACE: Blob[] = [
  [-1.62, -0.03, 3.85, 2.75, 0, 1.1], [1.82, 1.18, 2.7, 1.85, -0.22, 1], [2.15, -0.95, 0.7, 0.7, "o"], [-2.98, 1.62, 0.42, 0.42, "o"],
];
const CLOTHS: Hanging[] = [
  { at: [-1.08, 2.23, 1.06], size: [0.86, 1.5] },
  { at: [1.14, 2.23, 1.06], size: [0.74, 1.34], tint: C.sun },
];

const drift = (g: Group, t: number) => {
  g.position.set(0, Math.sin(t * 0.9) * 0.012, Math.sin(t * 0.55) * 0.075);
};
const bob = (g: Group, t: number) => {
  g.position.y = SEA - 0.02 + Math.sin(t * 1.1) * 0.03;
  g.rotation.set(Math.sin(t * 0.8) * 0.05, 0.16, Math.sin(t * 1.1 + 0.6) * 0.03);
};

export function Gamelab({ station }: { station: number }) {
  const [benindo, pesisirku] = stations[station].images;
  const foam = useRef<Group>(null);
  const jukung = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (travel.reduced || Math.abs(travel.current - station) >= 1) return;
    if (foam.current) drift(foam.current, clock.elapsedTime);
    if (jukung.current) bob(jukung.current, clock.elapsedTime);
  });
  return (
    <group>
      <Island ground={C.blue} rock={C.cream} shape={SHAPE} decor={shoreline} />
      <group ref={foam}><Clay geometry={foamShape()} castShadow={false} /></group>
      <Contact blobs={GROUND} size={[11, 8]} position-y={0.012} />
      <Contact blobs={ON_TERRACE} size={[7.4, 5]} position={[1.6, TERRACE + 0.012, -1.7]} />
      <group ref={jukung} position={[-0.8, SEA - 0.02, 1.56]} rotation-y={0.16}>
        <Clay geometry={boat()} scale={0.92} />
      </group>
      <Pop station={station} delay={0.05} position={[-0.02, TERRACE, -1.75]}>
        <Clay geometry={shop()} />
        <Clay geometry={goods()} castShadow={false} />
        <Cloths items={CLOTHS} />
        <SignFace text="Toko Batik" size={[1.7, 0.36]} position={[0, EAVE + 0.645, 1.37]} />
      </Pop>
      <Pop station={station} delay={0.3} position={[3.42, TERRACE, -0.52]} rotation-y={-0.22}>
        <Laptop station={station} delay={0.45} image={benindo} screenBg={C.sun} screenFg={C.maroon} color={C.lilac} keys={C.cream} scale={0.8} />
      </Pop>
      <Pop station={station} delay={0.4} position={[-3.42, 0, 0.12]} rotation-y={-0.05}>
        <Laptop station={station} delay={0.55} image={pesisirku} screenBg={C.blue} screenFg={C.cream} color={C.cream} keys={C.lilac} scale={0.84} />
      </Pop>
      <Pop station={station} delay={0.6} position={[-1.38, TERRACE, -0.08]}><Clay geometry={wax()} /></Pop>
    </group>
  );
}
