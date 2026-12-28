import { type BufferGeometry, Shape, type Vector3 } from "three";
import type { TrashId } from "@/data/portfolio";
import { type Kit, plusShape, roundPoly, solid } from "./kit";

/** Sampah untuk game Pilah Yuk!. Semua berpusat di titik nol, tingginya sekitar 1.2 satuan. */

const petal = (w: number, h: number) => {
  const s = new Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(w, h * 0.15, w * 0.9, h * 0.7, 0, h);
  s.bezierCurveTo(-w * 0.9, h * 0.7, -w, h * 0.15, 0, 0);
  return s;
};

/** Daun kering yang menggulung, dengan tulang daun dan lubang gigitan. */
function daun(k: Kit) {
  k.group({ at: [-0.02, -0.5, 0], rot: [0, 0, -0.35] }, () => {
    k.deform((v: Vector3) => { v.z += (v.y - 0.5) ** 2 * 0.5 - Math.abs(v.x) * 0.38 + Math.sin(v.y * 9) * 0.02; }, () => {
      const s = petal(0.62, 1.2);
      k.extrude(s, 0.1, 0.035, "brown", {}, 9);
      k.box([0.05, 1.05, 0.05], 0.02, "yellow", [0, 0.56, 0.05], undefined, 3);
      for (let i = 0; i < 4; i++) for (const x of [-1, 1]) {
        k.box([0.3 - i * 0.045, 0.035, 0.04], 0.015, "yellow", [x * (0.15 - i * 0.015), 0.36 + i * 0.19, 0.055], [0, 0, x * 0.7], 1);
      }
    }, true);
    k.tube([[0, 0.03, 0.13], [0.02, -0.14, 0.16], [0.1, -0.27, 0.12]], 0.035, "yellow", {}, 8);
  });
}

/** Kulit pisang: empat helai menjuntai dari satu tangkai. */
function pisang(k: Kit) {
  for (let i = 0; i < 4; i++) {
    k.group({ at: [0, 0.32, 0], rot: [0, i * 1.571 + 0.5, 0] }, () => {
      // Helai naik sedikit, lalu jatuh ke luar.
      const drape = (v: Vector3) => {
        const t = v.y;
        const lift = v.z - v.x * v.x * 0.9;
        v.y = 0.1 * Math.sin(t * 3) - t * t * 0.78 + lift;
        v.z = t * 0.82 + lift * 0.5;
      };
      k.deform(drape, () => k.extrude(petal(0.34, 1.02), 0.07, 0.025, "yellow", {}, 8).extrude(petal(0.25, 0.9), 0.05, 0.018, "white", { at: [0, 0.04, -0.05] }, 6), true);
      k.deform(drape, () => k.box([0.09, 0.12, 0.09], 0.03, "brown", [0, 1, 0]));
    });
  }
  k.lathe([[0, 0.2], [0.24, 0.26], [0.2, 0.42], [0.11, 0.56], [0.09, 0.78], [0, 0.8]], "yellow", undefined, [0.08, 0, -0.12], 10);
  k.puck(0.1, 0.08, "brown", [0.09, 0.76, 0.06], [0.08, 0, -0.12], 10);
}

function botol(k: Kit) {
  k.group({ at: [0, -0.68, 0], rot: [0, 0, 0] }, () => {
    k.lathe([
      [0, 0.04], [0.2, 0], [0.31, 0.03], [0.34, 0.1], [0.31, 0.16], [0.34, 0.22], [0.31, 0.28], [0.34, 0.34], [0.33, 0.4],
      [0.33, 0.76], [0.35, 0.82], [0.32, 0.94], [0.16, 1.12], [0.13, 1.16], [0.13, 1.22], [0, 1.22],
    ], "ice");
    k.lathe([[0.335, 0.42], [0.352, 0.44], [0.352, 0.72], [0.335, 0.74]], "white");
    k.ring(0.16, 0.03, "orange", { at: [0, 1.19, 0], rot: [Math.PI / 2, 0, 0] });
    k.puck(0.165, 0.17, "orange", [0, 1.22, 0]);
    for (let i = 0; i < 12; i++) k.box([0.025, 0.12, 0.02], 0.008, "copper", [Math.cos(i * 0.524) * 0.165, 1.31, Math.sin(i * 0.524) * 0.165], [0, -i * 0.524 + Math.PI / 2, 0], 0);
    // Gelombang air di label dan kilau di badan.
    k.tube([[-0.2, 0.55, 0.3], [-0.1, 0.61, 0.345], [0, 0.55, 0.36], [0.1, 0.61, 0.345], [0.2, 0.55, 0.3]], 0.028, "ice", {}, 14);
    k.tube([[-0.21, 0.83, 0.28], [-0.17, 0.95, 0.24]], 0.025, "white", {}, 3);
  });
}

function kaleng(k: Kit) {
  k.group({ at: [0, -0.56, 0], rot: [0.12, 0, 0.08] }, () => {
    // Penyok di sisi kanan.
    k.deform((v: Vector3) => { const d = Math.exp(-((v.y - 0.62) ** 2) * 16) * Math.max(0, v.x) * 0.5; v.x -= d * 0.7; }, () => {
      k.lathe([[0, 0.05], [0.3, 0], [0.34, 0.03], [0.42, 0.14], [0.42, 0.3], [0.42, 0.45], [0.42, 0.6], [0.42, 0.75], [0.42, 0.94], [0.35, 1.06]], "orange", undefined, undefined, 24);
      k.lathe([[0.425, 0.3], [0.436, 0.32], [0.436, 0.45], [0.436, 0.6], [0.436, 0.74], [0.425, 0.76]], "white", undefined, undefined, 24);
    });
    k.lathe([[0.34, 1.05], [0.37, 1.08], [0.36, 1.12], [0.32, 1.11], [0.3, 1.06], [0, 1.06]], "steel");
    k.ring(0.38, 0.022, "steel", { at: [0, 0.07, 0], rot: [Math.PI / 2, 0, 0] });
    k.ring(0.08, 0.026, "steel", { at: [0, 1.11, 0.1], rot: [Math.PI / 2 - 0.5, 0, 0] });
    k.puck(0.04, 0.05, "steel", [0, 1.06, 0], undefined, 8);
    k.ball([0.13, 0.17, 0.05], "orange", [-0.12, 0.53, 0.41], [0, -0.28, 0.3]);
    k.ball([0.1, 0.13, 0.05], "yellow", [0.1, 0.5, 0.42], [0, 0.24, -0.3]);
  });
}

function baterai(k: Kit) {
  k.group({ at: [0, -0.62, 0], rot: [0, 0, -0.06] }, () => {
    k.puck(0.36, 0.8, "dark", undefined, undefined, 24);
    k.lathe([[0, 0.78], [0.355, 0.78], [0.365, 0.82], [0.365, 1.02], [0.33, 1.08], [0, 1.08]], "copper", undefined, undefined, 24);
    k.puck(0.14, 0.15, "steel", [0, 1.06, 0]);
    k.ring(0.362, 0.018, "white", { at: [0, 0.79, 0], rot: [Math.PI / 2, 0, 0] });
    k.extrude(plusShape(0.24, 0.08), 0.06, 0.015, "dark", { at: [0, 0.93, 0.36] });
    k.extrude(roundPoly([[0.07, 0.26], [-0.13, -0.03], [-0.01, -0.03], [-0.07, -0.26], [0.13, 0.05], [0.01, 0.05]], 0.02), 0.07, 0.018, "copper", { at: [0, 0.42, 0.36], s: 1.1 });
    // Cairan yang bocor dari bawah.
    k.ball([0.11, 0.09, 0.08], "ledLeaf", [-0.22, 0.02, 0.27]).ball([0.05, 0.12, 0.04], "ledLeaf", [-0.19, 0.12, 0.31]);
  });
}

function lampu(k: Kit) {
  k.group({ at: [0, -0.62, 0], rot: [0, 0, 0.14] }, () => {
    k.puck(0.09, 0.08, "dark", undefined, undefined, 10);
    k.lathe([[0, 0.05], [0.13, 0.06], [0.2, 0.14], [0.2, 0.42], [0, 0.42]], "dark");
    for (let i = 0; i < 4; i++) k.ring(0.205, 0.032, "steel", { at: [0, 0.15 + i * 0.08, 0], rot: [Math.PI / 2 + 0.1, 0, 0] });
    k.lathe([[0.2, 0.43], [0.24, 0.52], [0.36, 0.7], [0.44, 0.9], [0.42, 1.08], [0.32, 1.23], [0.16, 1.32], [0, 1.34]], "white", undefined, undefined, 36);
    // Retakan dan noda hangus, tanda lampu sudah mati.
    k.tube([[-0.14, 1.2, 0.29], [-0.03, 1.05, 0.41], [-0.13, 0.94, 0.42], [0.03, 0.8, 0.4], [-0.03, 0.68, 0.34]], 0.017, "dark", {}, 14);
    k.tube([[-0.03, 1.05, 0.41], [0.11, 1.0, 0.41]], 0.014, "dark", {}, 3).tube([[0.03, 0.8, 0.4], [0.16, 0.77, 0.35]], 0.014, "dark", {}, 3);
    k.ball([0.2, 0.07, 0.2], "dark", [0, 0.5, 0]);
  });
}

/** Muncul di telapak tangan robot saat semua sampah sudah terpilah. */
function bintang(k: Kit) {
  const pts = Array.from({ length: 10 }, (_, i): [number, number] => {
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
    const r = i % 2 ? 0.32 : 0.66;
    return [Math.cos(a) * r, Math.sin(a) * r];
  });
  k.extrude(roundPoly(pts, 0.14), 0.34, 0.12, "orange", {}, 5);
}

export const TRASH: Record<TrashId | "bintang", () => BufferGeometry> = {
  daun: solid(daun), pisang: solid(pisang), botol: solid(botol), kaleng: solid(kaleng), baterai: solid(baterai), lampu: solid(lampu), bintang: solid(bintang),
};
