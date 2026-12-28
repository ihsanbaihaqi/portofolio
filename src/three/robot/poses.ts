import type { V3 } from "../shared/kit";
import type { HandPose } from "./parts";

export type HandAt = { kind: HandPose; at: V3; rot: V3; /** Melambai pelan. */ wave?: boolean; /** Pengali ukuran, untuk tangan yang sedang bekerja. */ size?: number };
export type Pose = {
  /** Pangkal leher, relatif terhadap stasiun. */
  at: V3;
  scale: number;
  /** Arah badan: positif = menoleh ke kanan layar. */
  yaw: number;
  /** Arah pandang saat kursor diam, dalam radian. */
  look: [yaw: number, pitch: number];
  /** Tangan di kiri layar, lalu di kanan layar. */
  left: HandAt;
  right: HandAt;
};

/** Sampah di stasiun Pilah Yuk! melayang di atas telapak tangan robot (koordinat stasiun). */
export const TRASH_HOME: V3 = [-1.45, 3.75, 0.2];

export const POSES: Pose[] = [
  {
    at: [0.1, 3.72, 0],
    scale: 1.36,
    yaw: -0.16,
    look: [-0.1, -0.02],
    left: { kind: "point", at: [-2.32, 0.06, 0.55], rot: [1.2, 0.2, 1.52] },
    right: { kind: "open", at: [2.62, 0.6, 0.5], rot: [-0.05, -0.25, -0.24], wave: true },
  },
  {
    at: [4.6, 1.95, 1.3],
    scale: 0.6,
    yaw: -0.14,
    look: [-0.22, -0.1],
    left: { kind: "hold", at: [-0.9, -1.41, 1.65], rot: [-0.321, 1.451, 1.571] },
    right: { kind: "hold", at: [0.9, -1.41, 1.65], rot: [-0.321, -1.451, -1.571] },
  },
  // GAMELAB: melayang di kiri, menoleh ke kain dan meraba bagian yang menjadi titik cahaya.
  {
    at: [-3.7, 2.95, 0.2],
    scale: 0.82,
    yaw: 0.5,
    look: [0.5, 0.06],
    left: { kind: "open", at: [-1.45, -1.4, 0.85], rot: [-0.5, 0.35, 0.4] },
    right: { kind: "touch", at: [2.7, 0.15, 0.45], rot: [0.05, 2.7, 0.75], size: 1.15 },
  },
  // Skripsi: di kanan bawah tajuk, menunjuk ke atas ke arah pohon.
  {
    at: [3.85, 2.1, 1.1],
    scale: 0.8,
    yaw: -0.42,
    look: [-0.4, 0.16],
    left: { kind: "aim", at: [-2.3, 0.1, 0.8], rot: [0.1, 2.95, -0.75], size: 1.15 },
    right: { kind: "open", at: [1.75, -1.3, 0.6], rot: [-0.45, -0.3, -0.5] },
  },
  // Pilah Yuk!: melayang tinggi di kiri, menyodorkan sampah di atas telapak tangan.
  {
    at: [-3.6, 4.05, -0.8],
    scale: 0.74,
    yaw: 0.3,
    look: [0.28, -0.1],
    left: { kind: "open", at: [-1.75, -1.2, 0.7], rot: [-0.5, 0.35, 0.45] },
    right: { kind: "open", at: [2.85, -1.42, 1.35], rot: [-1.05, 0, -1.35], size: 1.2 },
  },
  // Proyek lain: di tengah, kedua tangan menyodorkan HP di kiri dan kanannya.
  {
    at: [0, 4.45, -0.6],
    scale: 0.84,
    yaw: 0,
    look: [0, -0.06],
    left: { kind: "open", at: [-1.85, -0.75, 1.1], rot: [-0.35, 0.25, 0.95] },
    right: { kind: "open", at: [1.85, -0.75, 1.1], rot: [-0.35, -0.25, -0.95] },
  },
  // Kontak: menghadap pengunjung, melambai, dan tangan satunya menerima ujung pita.
  {
    at: [2.65, 3.1, 0.3],
    scale: 0.98,
    yaw: 0.16,
    look: [0.16, 0.02],
    left: { kind: "open", at: [-2.05, -0.72, 0.9], rot: [-1.05, 0, 1.35], size: 1.1 },
    right: { kind: "open", at: [2.6, 0.1, 0.5], rot: [0, 0.05, -0.25], wave: true, size: 1.05 },
  },
];
