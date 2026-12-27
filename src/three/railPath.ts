import { BufferGeometry, Float32BufferAttribute, Vector3 } from "three";
import { LAST_STATION } from "@/data/portfolio";
import { smoothstep } from "@/lib/travel";
import { LOW } from "./shared/kit";

/** Jarak antar stasiun dalam satuan dunia. */
export const SPACING = 22;
/** Railbus berhenti di sisi kanan pulau supaya tidak menutupi objek utama. */
export const STOP_OFFSET = 2.1;
export const TRACK_START = -4.3;
export const TRACK_END = LAST_STATION * SPACING + 4.4;
/** Tinggi permukaan atas rel dari tanah pulau. */
export const RAIL_TOP = 0.27;

const TRACK_Z = 2.6;
const DIP = 2.1;
const SWING = 1.3;

/** Titik tanah rel pada x. Datar di pulau, lalu turun dan mendekat ke kamera di antaranya. */
export function trackPoint(x: number, out = new Vector3()): Vector3 {
  const d = Math.abs(x - Math.round(x / SPACING) * SPACING);
  const t = smoothstep(5, SPACING / 2, d);
  return out.set(x, -DIP * t, TRACK_Z + SWING * t);
}

export const busX = (p: number) => p * SPACING + STOP_OFFSET;

/**
 * Menyapu penampang tertutup di sepanjang rel.
 * Penampang ditulis sebagai [samping, tinggi], berurutan searah jarum jam dilihat dari depan.
 */
export function sweepTrack(x0: number, x1: number, section: [number, number][], step = LOW ? 0.7 : 0.5) {
  const n = Math.max(1, Math.round((x1 - x0) / step));
  const m = section.length;
  const pos: number[] = [];
  const idx: number[] = [];
  const a = new Vector3();
  const b = new Vector3();
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    trackPoint(x - 0.01, a);
    trackPoint(x + 0.01, b).sub(a).setY(0).normalize();
    const sideX = -b.z;
    const sideZ = b.x;
    trackPoint(x, a);
    for (const [s, h] of section) pos.push(a.x + sideX * s, a.y + h, a.z + sideZ * s);
  }
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < m; k++) {
      const p = i * m + k;
      const q = i * m + ((k + 1) % m);
      idx.push(p, q, p + m, q, q + m, p + m);
    }
  }
  // Tutup kedua ujung.
  for (let k = 1; k < m - 1; k++) {
    idx.push(0, k + 1, k);
    const e = n * m;
    idx.push(e, e + k, e + k + 1);
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** Penampang persegi bersudut bulat. */
export function roundedSection(w: number, y0: number, y1: number, r: number): [number, number][] {
  const n = LOW ? 1 : 2;
  const out: [number, number][] = [];
  const corners: [number, number, number][] = [
    [w / 2 - r, y1 - r, 0],
    [w / 2 - r, y0 + r, -Math.PI / 2],
    [-w / 2 + r, y0 + r, -Math.PI],
    [-w / 2 + r, y1 - r, -Math.PI * 1.5],
  ];
  for (const [cx, cy, a0] of corners) {
    for (let i = 0; i <= n; i++) {
      const a = a0 + Math.PI / 2 - (i / n) * (Math.PI / 2);
      out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
  }
  return out;
}
