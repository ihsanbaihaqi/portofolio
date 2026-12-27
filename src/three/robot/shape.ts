import { BufferGeometry, CatmullRomCurve3, Float32BufferAttribute, TubeGeometry, Vector3 } from "three";
import { LOW } from "../shared/device";

/*
 * Bentuk kepala: kapsul lebar dari superelipsoid |x/a|^p + |y/b|^p + |z/c|^p = 1.
 * Semua bagian wajah (visor, bingkai, mata, garis sambungan) ditempel di permukaan yang sama,
 * jadi lengkungnya selalu cocok. Arah ditulis sebagai yaw dan pitch dalam radian.
 */
export const HEAD = { a: 1.78, b: 1.08, c: 1.16, p: 2.75 };
const EPS = 1e-4;

const spow = (v: number, e: number) => Math.sign(v) * Math.abs(v) ** e;

/** Titik di permukaan kepala, digeser keluar sejauh lift. */
export function onHead(yaw: number, pitch: number, lift = 0, out = new Vector3()) {
  const { a, b, c, p } = HEAD;
  const x = Math.sin(yaw) * Math.cos(pitch);
  const y = Math.sin(pitch);
  const z = Math.cos(yaw) * Math.cos(pitch);
  const r = (Math.abs(x) ** p + Math.abs(y) ** p + Math.abs(z) ** p) ** (-1 / p);
  const n = new Vector3(spow(x * r, p - 1) / a, spow(y * r, p - 1) / b, spow(z * r, p - 1) / c).normalize();
  return out.set(x * r * a, y * r * b, z * r * c).addScaledVector(n, lift);
}

/** Permukaan dari fungsi (u, v) di 0 sampai 1. Normalnya dihitung dari fungsinya, jadi tanpa jahitan. */
export function surface(fn: (u: number, v: number, out: Vector3) => Vector3, nu: number, nv: number, withUv?: (u: number, v: number) => [number, number]) {
  const pos: number[] = [];
  const nor: number[] = [];
  const uvs: number[] = [];
  const idx: number[] = [];
  const at = new Vector3();
  const du = new Vector3();
  const dv = new Vector3();
  const tmp = new Vector3();
  for (let j = 0; j <= nv; j++) {
    for (let i = 0; i <= nu; i++) {
      const u = i / nu;
      const v = j / nv;
      fn(u, v, at);
      pos.push(at.x, at.y, at.z);
      const cu = Math.min(Math.max(u, EPS), 1 - EPS);
      const cv = Math.min(Math.max(v, 0.002), 0.998);
      fn(cu + EPS, cv, du).sub(fn(cu - EPS, cv, tmp));
      fn(cu, cv + EPS, dv).sub(fn(cu, cv - EPS, tmp));
      du.cross(dv).normalize();
      nor.push(du.x, du.y, du.z);
      if (withUv) uvs.push(...withUv(u, v));
      if (i < nu && j < nv) {
        const k = j * (nu + 1) + i;
        idx.push(k, k + 1, k + nu + 1, k + 1, k + nu + 2, k + nu + 1);
      }
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new Float32BufferAttribute(nor, 3));
  if (withUv) g.setAttribute("uv", new Float32BufferAttribute(uvs, 2));
  g.setIndex(idx);
  return g;
}

/** Seluruh cangkang kepala. */
export const headShell = () =>
  surface((u, v, out) => onHead((u - 0.5) * Math.PI * 2, (v - 0.5) * Math.PI, 0, out), LOW ? 36 : 72, LOW ? 20 : 40);

/** Batas visor: setengah lebar dan setengah tinggi dalam radian, dan titik tengahnya. */
export const VISOR = { yaw: 1.12, pitch: 0.47, mid: -0.03, n: 3.2 };

/** Mengubah kotak satuan menjadi bidang membulat, lalu ke arah di permukaan kepala. */
function visorDir(s: number, t: number, scale: number): [number, number, number] {
  const { yaw, pitch, mid, n } = VISOR;
  const q = Math.max(Math.abs(s), Math.abs(t));
  const l = (Math.abs(s) ** n + Math.abs(t) ** n) ** (1 / n) || 1;
  const k = (q / l) * scale;
  return [s * k * yaw, t * k * pitch + mid, q];
}

/** Kaca visor: sedikit menonjol di tengah, menyatu dengan bingkai di tepi. */
export const visorGlass = () =>
  surface((u, v, out) => {
    const [yaw, pitch, q] = visorDir(u * 2 - 1, v * 2 - 1, 1);
    return onHead(yaw, pitch, 0.012 + 0.06 * (1 - q ** 6), out);
  }, LOW ? 20 : 40, LOW ? 10 : 20);

/** Bidang mata, melayang tipis di atas kaca. uv berisi yaw dan pitch asli. */
export const faceSheet = () =>
  surface((u, v, out) => {
    const [yaw, pitch, q] = visorDir(u * 2 - 1, v * 2 - 1, 0.93);
    return onHead(yaw, pitch, 0.024 + 0.06 * (1 - (q * 0.93) ** 6), out);
  }, LOW ? 16 : 28, LOW ? 8 : 14, (u, v) => {
    const [yaw, pitch] = visorDir(u * 2 - 1, v * 2 - 1, 0.93);
    return [yaw, pitch];
  });

/** Tabung tertutup yang mengikuti permukaan kepala. */
export function headLoop(path: (t: number) => [yaw: number, pitch: number, lift?: number], radius: number, seg = 96) {
  const n = LOW ? 28 : 56;
  const pts = Array.from({ length: n }, (_, i) => onHead(...path((i / n) * Math.PI * 2)));
  return new TubeGeometry(new CatmullRomCurve3(pts, true), LOW ? seg / 2 : seg, radius, LOW ? 5 : 8, true);
}

/** Tepi visor yang diperbesar sejauh grow. */
export const visorEdge = (grow: number, lift: number) => (t: number): [number, number, number] => {
  const { yaw, pitch, mid, n } = VISOR;
  const c = Math.cos(t);
  const s = Math.sin(t);
  const r = (Math.abs(c) ** n + Math.abs(s) ** n) ** (-1 / n);
  return [c * r * (yaw + grow), s * r * (pitch + grow) + mid, lift];
};

/** Potongan melintang kepala di x tetap (dalam satuan -1 sampai 1). */
export function headSlice(x: number, lift: number, radius: number) {
  const { a, b, c, p } = HEAD;
  const rest = (1 - Math.abs(x) ** p) ** (1 / p);
  const n = LOW ? 28 : 56;
  const pts = Array.from({ length: n }, (_, i) => {
    const t = (i / n) * Math.PI * 2;
    const r = (Math.abs(Math.cos(t)) ** p + Math.abs(Math.sin(t)) ** p) ** (-1 / p);
    return new Vector3(x * a, Math.cos(t) * r * rest * b * (1 + lift), Math.sin(t) * r * rest * c * (1 + lift));
  });
  return new TubeGeometry(new CatmullRomCurve3(pts, true), LOW ? 36 : 72, radius, LOW ? 4 : 6, true);
}
