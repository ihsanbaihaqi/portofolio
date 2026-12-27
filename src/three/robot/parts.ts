import { CapsuleGeometry, SphereGeometry } from "three";
import { LOW } from "../shared/device";
import { type Kit, roundPoly, solid, type V3 } from "../shared/kit";
import { HEAD, headLoop, headShell, headSlice, onHead, visorEdge, visorGlass } from "./shape";

const N = LOW ? 32 : 64;
const EAR = LOW ? 24 : 48;
const SIDE: V3 = [0, 0, -Math.PI / 2];

/** Cincin padat dengan sisi luar menggembung. Tepi atas dan bawahnya membulat. */
function hoop(k: Kit, mat: string, y: number, h: number, bottom: number, top: number, bulge = 0.06, seg = N) {
  const r = Math.min(0.09, h * 0.3);
  const pts: [number, number][] = [[0, 0], [bottom - r, 0], [bottom - r * 0.3, r * 0.3]];
  const steps = bulge > 0.02 ? (LOW ? 3 : 6) : 1;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    pts.push([bottom + (top - bottom) * t + Math.sin(t * Math.PI) * bulge, r + (h - r * 2) * t]);
  }
  pts.push([top - r * 0.3, h - r * 0.3], [top - r, h], [0, h]);
  k.lathe(pts, mat, [0, y, 0], undefined, seg);
}

/** Baut kecil di permukaan kepala. */
function screw(k: Kit, yaw: number, pitch: number) {
  const a = onHead(yaw, pitch, 0.004);
  k.ball(0.036, "steel", [a.x, a.y, a.z]);
}

/** Kepala. Titik nol di tengah kapsul, wajah menghadap +z. */
export const headModel = solid((k) => {
  k.add(headShell(), "shell");
  // Visor: bingkai grafit, garis logam oranye, lalu kaca hitam.
  k.add(headLoop(visorEdge(0.035, 0.008), 0.052), "dark");
  k.add(headLoop(visorEdge(0.082, 0.006), 0.017), "copper");
  k.add(visorGlass(), "visor");
  // Garis sambungan cangkang dan alur di ubun-ubun.
  for (const x of [-0.83, 0.83]) k.add(headSlice(x, 0.0015, 0.013), "dark");
  k.add(headSlice(0, 0.0015, 0.011), "shell2");
  for (const s of [-1, 1]) {
    screw(k, s * 1.33, 0.52);
    screw(k, s * 1.33, -0.55);
  }
  // Sensor kecil di atas visor: tiga titik, yang tengah menyala.
  for (const [x, m] of [[-0.17, "dark"], [0, "ledIce"], [0.17, "dark"]] as const) {
    const a = onHead(x * 0.62, 0.74, 0.004);
    k.ball([0.034, 0.034, 0.034], m, [a.x, a.y, a.z]);
  }
  // Telinga: piringan bertingkat dengan cincin logam oranye.
  for (const s of [-1, 1]) {
    k.group({ at: [s * (HEAD.a - 0.1), 0, 0], rot: [0, 0, s > 0 ? -Math.PI / 2 : Math.PI / 2] }, () => {
      hoop(k, "dark", 0, 0.16, 0.6, 0.58, 0.01, EAR);
      hoop(k, "copper", 0.13, 0.07, 0.53, 0.52, 0.01, EAR);
      hoop(k, "shell", 0.17, 0.13, 0.46, 0.4, 0.02, EAR);
      k.ring(0.24, 0.02, "dark", { at: [0, 0.302, 0], rot: [Math.PI / 2, 0, 0] });
      k.lathe([[0, 0.02], [0.15, 0.02], [0.17, 0], [0.17, -0.03]], "glass", [0, 0.305, 0], undefined, 20);
      k.ring(0.17, 0.014, "ledIce", { at: [0, 0.312, 0], rot: [Math.PI / 2, 0, 0] });
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        k.ball(0.022, "steel", [Math.cos(a) * 0.335, 0.292, Math.sin(a) * 0.335]);
      }
    });
  }
  // Antena sirip hanya di satu sisi.
  k.group({ at: [HEAD.a + 0.1, 0.3, -0.08], rot: [0, 0.75, -0.12] }, () => {
    k.extrude(roundPoly([[-0.2, 0], [0.24, 0], [0.5, 1.02], [0.34, 1.16], [0.2, 1.08]], 0.12), 0.13, 0.04, "shell", {}, 5);
    k.extrude(roundPoly([[-0.02, 0.2], [0.17, 0.2], [0.35, 0.86], [0.26, 0.86]], 0.05), 0.16, 0.02, "copper", {}, 4);
    k.box([0.6, 0.16, 0.24], 0.06, "dark", [0.02, 0.0, 0], undefined, 3);
    k.add(new CapsuleGeometry(0.055, 0.09, 4, 12), "ledOrange", { at: [0.4, 1.17, 0], rot: [0, 0, -0.9] });
  });
  // Bagian belakang: panel, kisi udara, dan port.
  k.group({ at: [0, -0.02, -HEAD.c + 0.02] }, () => {
    k.box([1.5, 0.8, 0.16], 0.07, "shell2", [0, 0, 0], undefined, 3);
    for (let i = 0; i < 5; i++) k.box([0.72, 0.055, 0.05], 0.02, "dark", [-0.24, 0.24 - i * 0.12, -0.08], undefined, 1);
    k.puck(0.13, 0.05, "copper", [0.45, 0.1, -0.06], [-Math.PI / 2, 0, 0], 20);
    k.puck(0.07, 0.06, "glass", [0.45, 0.1, -0.07], [-Math.PI / 2, 0, 0], 16);
  });
});

/** Badan dari cincin bertumpuk. Titik nol di pangkal leher, badan ke bawah sampai sekitar -2.3. */
export const bodyModel = solid((k) => {
  // Leher: bola logam dan karet berlipat.
  k.ball(0.27, "copper", [0, 0.1, 0]);
  for (let i = 0; i < 3; i++) hoop(k, "rubber", -0.08 - i * 0.075, 0.07, 0.36 + i * 0.035, 0.34 + i * 0.035, 0.03);
  // Inti kaca hitam yang terlihat di sela cincin.
  k.lathe([[0, 0], [0.4, 0], [0.62, 0.3], [0.86, 0.75], [0.86, 1.5], [0.5, 1.95], [0, 1.95]], "glass", [0, -2.15, 0], undefined, N);

  hoop(k, "shell2", -0.46, 0.24, 0.92, 0.66, 0.05);
  hoop(k, "copper", -0.52, 0.045, 0.88, 0.88, 0.01);
  hoop(k, "shell", -1.13, 0.58, 1.08, 1.02, 0.1);
  hoop(k, "ledOrange", -1.2, 0.035, 0.93, 0.93, 0);
  hoop(k, "shell", -1.6, 0.36, 0.95, 1.06, 0.06);
  hoop(k, "copper", -1.66, 0.045, 0.82, 0.82, 0.01);
  hoop(k, "shell2", -1.93, 0.25, 0.66, 0.82, 0.05);
  hoop(k, "dark", -2.1, 0.15, 0.46, 0.55, 0.03);
  hoop(k, "copper", -2.2, 0.1, 0.34, 0.4, 0.02);
  k.lathe([[0, 0], [0.24, 0], [0.3, 0.08], [0, 0.08]], "ledOrange", [0, -2.24, 0], undefined, 24);

  // Lensa di dada.
  k.group({ at: [0, -0.83, 1.05], rot: [Math.PI / 2, 0, 0] }, () => {
    hoop(k, "dark", -0.03, 0.12, 0.3, 0.28, 0.01);
    hoop(k, "copper", 0.05, 0.055, 0.235, 0.225, 0);
    k.lathe([[0, 0.05], [0.08, 0.043], [0.15, 0.022], [0.185, 0]], "visor", [0, 0.1, 0], undefined, 28);
    k.ring(0.085, 0.012, "ledIce", { at: [0, 0.142, 0], rot: [Math.PI / 2, 0, 0] });
  });
  // Kisi, baut, dan sambungan vertikal di cincin dada.
  for (const s of [-1, 1]) {
    k.group({ rot: [0, s * 0.62, 0] }, () => {
      for (let i = 0; i < 3; i++) k.box([0.2, 0.035, 0.04], 0.014, "dark", [0, -0.74 - i * 0.085, 1.145], undefined, 1);
    });
    k.group({ rot: [0, s * 1.15, 0] }, () => {
      k.box([0.022, 0.42, 0.02], 0.008, "dark", [0, -0.84, 1.15], undefined, 1);
      k.ball(0.026, "steel", [0.12, -0.7, 1.14]).ball(0.026, "steel", [0.12, -0.98, 1.14]);
    });
    // Soket bahu tempat medan magnet tangan.
    k.group({ at: [s * 1.02, -0.82, 0], rot: s > 0 ? SIDE : [0, 0, Math.PI / 2] }, () => {
      hoop(k, "dark", 0, 0.14, 0.27, 0.25, 0.01, 22);
      hoop(k, "copper", 0.1, 0.055, 0.2, 0.18, 0, 22);
      k.puck(0.11, 0.03, "ledIce", [0, 0.14, 0], undefined, 18);
    });
  }
});

export type HandPose = "open" | "point" | "touch" | "aim" | "hold";
/** Lekukan tiap jari (telunjuk, tengah, kelingking), dan jempol. */
const CURL: Record<"open" | "point" | "touch" | "aim", { fingers: [number, number][]; thumb: [out: number, curl: number] }> = {
  open: { fingers: [[0.1, 0.16], [0.02, 0.12], [0.16, 0.22]], thumb: [0.85, 0.2] },
  // Meraba: telunjuk lurus, jari lain sedikit menekuk dan terbuka.
  touch: { fingers: [[0, 0.04], [0.3, 0.34], [0.5, 0.5]], thumb: [0.95, 0.25] },
  // Menunjuk dilihat dari punggung tangan: telunjuk lebih panjang, jempol terbuka.
  aim: { fingers: [[0.02, 0.05], [1.75, 1.75], [1.75, 1.75]], thumb: [0.75, 0.2] },
  point: { fingers: [[0.02, 0.06], [1.62, 1.75], [1.68, 1.75]], thumb: [0.3, 1.1] },
};

/** Satu ruas jari berdiri dari y = 0. */
function link(k: Kit, r: number, len: number, mat: string) {
  k.add(new CapsuleGeometry(r, len, LOW ? 2 : 5, LOW ? 8 : 18), mat, { at: [0, len / 2 + r * 0.55, 0] });
}
function finger(k: Kit, r: number, a: number, b: number, bend: [number, number]) {
  k.ball(r * 0.82, "copper", [0, 0, 0]);
  k.group({ rot: [bend[0], 0, 0] }, () => {
    link(k, r, a, "shell");
    k.group({ at: [0, a + r * 1.55, 0], rot: [bend[1], 0, 0] }, () => {
      k.ball(r * 0.8, "copper", [0, -r * 0.15, 0]);
      link(k, r * 0.94, b, "shell2");
    });
  });
}

/**
 * Tangan melayang. Jari ke +y, telapak menghadap +z. side 1 = jempol ke -x (tangan di kanan layar
 * dengan telapak ke depan), side -1 = sebaliknya.
 */
const hand = (pose: HandPose, side: 1 | -1) =>
  solid((k) => {
    k.add(new SphereGeometry(1, LOW ? 14 : 30, LOW ? 9 : 18), "shell", { s: [0.42, 0.44, 0.23] });
    // Bantalan telapak dan cakram di punggung tangan.
    k.box([0.44, 0.4, 0.14], 0.07, "dark", [0, -0.03, 0.165], undefined, 3);
    k.box([0.24, 0.035, 0.02], 0.009, "ledOrange", [0, 0.06, 0.238], undefined, 1);
    k.box([0.24, 0.035, 0.02], 0.009, "shell3", [0, -0.03, 0.238], undefined, 1);
    k.box([0.24, 0.035, 0.02], 0.009, "shell3", [0, -0.12, 0.238], undefined, 1);
    k.group({ at: [0, 0.02, -0.2], rot: [-Math.PI / 2, 0, 0] }, () => {
      hoop(k, "dark", 0, 0.06, 0.2, 0.19, 0, 24);
      k.ring(0.135, 0.016, "ledOrange", { at: [0, 0.062, 0], rot: [Math.PI / 2, 0, 0] });
    });
    // Pergelangan bertingkat, bagian bawahnya menyala tipis karena melayang.
    hoop(k, "copper", -0.5, 0.1, 0.25, 0.27, 0.01, 24);
    hoop(k, "shell", -0.78, 0.27, 0.27, 0.34, 0.03, 26);
    hoop(k, "dark", -0.86, 0.09, 0.22, 0.25, 0.01, 22);
    k.puck(0.16, 0.03, "ledIce", [0, -0.885, 0], undefined, 18);
    if (pose === "hold") {
      // Memegang buku dari samping: jari menekuk ke belakang sampul, jempol melewati tepi lalu menekan sampul depan.
      for (const x of [-0.06, 0.2, 0.44]) k.group({ at: [side * x * 0.86, 0.34 - Math.abs(x) * 0.2, 0.02] }, () => finger(k, 0.118, 0.16, 0.12, [1.5, 0.12]));
      k.group({ at: [-side * 0.3, 0.3, -0.02] }, () => finger(k, 0.13, 0.66, 0.44, [-0.04, 1.62]));
      return;
    }
    const c = CURL[pose];
    [-0.25, 0, 0.25].forEach((x, i) => {
      const n = side > 0 ? i : 2 - i;
      const r = [0.132, 0.138, 0.122][n];
      k.group({ at: [x, 0.37 - Math.abs(x) * 0.22, 0.01], rot: [0, 0, -x * 0.5] }, () => finger(k, r, [0.15, 0.19, 0.12][n] + (pose === "aim" && n === 0 ? 0.13 : 0), pose === "aim" && n === 0 ? 0.2 : 0.09, c.fingers[n]));
    });
    k.group({ at: [-side * 0.36, -0.08, 0.06], rot: [0, -side * 0.5, side * c.thumb[0]] }, () => finger(k, 0.128, 0.1, 0.09, [c.thumb[1] * 0.45, c.thumb[1] * 0.6]));
  });

const hands = {
  open: { 1: hand("open", 1), [-1]: hand("open", -1) },
  point: { 1: hand("point", 1), [-1]: hand("point", -1) },
  touch: { 1: hand("touch", 1), [-1]: hand("touch", -1) },
  aim: { 1: hand("aim", 1), [-1]: hand("aim", -1) },
  hold: { 1: hand("hold", 1), [-1]: hand("hold", -1) },
};
export const handModel = (pose: HandPose, side: 1 | -1) => hands[pose][side]();
