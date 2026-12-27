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

const RELAX: HandAt = { kind: "open", at: [1.95, -1.35, 0.55], rot: [-0.7, -0.35, -0.55] };

/** Pose sementara untuk stasiun yang dibangun di tahap berikutnya: menunjuk laptop di kirinya. */
const presenting: Pose = {
  at: [3.55, 2.75, 0.7],
  scale: 0.92,
  yaw: -0.38,
  look: [-0.35, -0.12],
  left: { kind: "point", at: [-2.15, -0.55, 0.85], rot: [0.25, -0.35, 1.72] },
  right: RELAX,
};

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
  presenting,
  presenting,
  { ...presenting, look: [0, 0], yaw: -0.15, right: { kind: "open", at: [2.15, 0.15, 0.5], rot: [0, -0.2, -0.2], wave: true } },
];
