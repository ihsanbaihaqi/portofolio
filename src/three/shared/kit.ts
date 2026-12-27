import {
  BoxGeometry, BufferGeometry, CatmullRomCurve3, Color, Euler, ExtrudeGeometry, Float32BufferAttribute, LatheGeometry,
  Matrix4, Path, Quaternion, Shape, SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3,
} from "three";
import { LOW } from "./device";
import { matIndex } from "./surface";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries, toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export { LOW };

/** Palet objek 3D: warna panel, ditambah krem, kuning, dan hijau daun. */
export const C = {
  blue: "#1E3BFF",
  green: "#00564F",
  leaf: "#1F8A6D",
  maroon: "#7A1F2B",
  navy: "#15182B",
  orange: "#FF8A1F",
  lilac: "#D9CCFF",
  night: "#0E1B52",
  cream: "#FFF1DC",
  sun: "#FFC93C",
  white: "#FFFFFF",
} as const;

export type V3 = [number, number, number];
type V2 = [number, number];
export type Place = { at?: V3; rot?: V3; s?: number | V3 };

const matrix = ({ at = [0, 0, 0], rot = [0, 0, 0], s = 1 }: Place) =>
  new Matrix4().compose(
    new Vector3(...at),
    new Quaternion().setFromEuler(new Euler(...rot)),
    typeof s === "number" ? new Vector3(s, s, s) : new Vector3(...s),
  );

const cache = new Map<string, BufferGeometry>();
function cached(key: string, make: () => BufferGeometry) {
  let g = cache.get(key);
  if (!g) cache.set(key, (g = flat(make())));
  return g;
}
/** Hanya posisi dan normal, tanpa indeks, supaya semua bentuk bisa digabung. */
function flat(g: BufferGeometry) {
  const out = g.index ? g.toNonIndexed() : g;
  for (const name of Object.keys(out.attributes)) if (name !== "position" && name !== "normal") out.deleteAttribute(name);
  out.clearGroups();
  return out;
}

const round = LOW ? 12 : 20;
/** Jumlah ruas lingkaran mengikuti jari-jarinya, supaya lingkaran besar tidak terlihat bersegi. */
export const roundness = (radius: number) => Math.round(Math.min(LOW ? 72 : 144, Math.max(LOW ? 14 : 20, radius * (LOW ? 44 : 90))));

/**
 * Mengumpulkan bentuk clay lalu menggabungkannya menjadi satu geometri dengan warna per-vertex.
 * Satu kit = satu draw call, berapa pun jumlah bagiannya.
 */
export class Kit {
  private parts: BufferGeometry[] = [];
  private stack: Matrix4[] = [new Matrix4()];
  /** Pencerah warna untuk bagian dalam ruangan yang tidak terkena matahari. */
  glow = 1;
  /** Kalau diisi, tiap titik mendapat atribut "tag" untuk dibaca shader. */
  tagger: ((v: Vector3) => number) | null = null;
  private bend: ((v: Vector3) => void) | null = null;
  private relight = false;

  /** solid: warna diganti nama material dari surface.ts, disimpan sebagai atribut "mat". */
  constructor(private solid = false) {}

  add(geometry: BufferGeometry, color: string, place: Place = {}) {
    let g = flat(geometry).clone().applyMatrix4(matrix(place));
    let p = g.attributes.position;
    if (this.bend) {
      const v = new Vector3();
      for (let i = 0; i < p.count; i++) {
        this.bend(v.fromBufferAttribute(p, i));
        p.setXYZ(i, v.x, v.y, v.z);
      }
      if (this.relight) {
        g = toCreasedNormals(g, 0.9);
        p = g.attributes.position;
      }
    }
    g.applyMatrix4(this.stack[this.stack.length - 1]);
    if (this.solid) {
      g.setAttribute("mat", new Float32BufferAttribute(new Float32Array(p.count).fill(matIndex(color)), 1));
      this.tag(g);
      this.parts.push(g);
      return this;
    }
    const { r, g: gr, b } = new Color(color);
    const colors = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) colors.set([r * this.glow, gr * this.glow, b * this.glow], i * 3);
    g.setAttribute("color", new Float32BufferAttribute(colors, 3));
    this.tag(g);
    this.parts.push(g);
    return this;
  }

  private tag(g: BufferGeometry) {
    if (!this.tagger) return;
    const p = g.attributes.position;
    const v = new Vector3();
    const tags = new Float32Array(p.count);
    for (let i = 0; i < p.count; i++) tags[i] = this.tagger(v.fromBufferAttribute(p, i));
    g.setAttribute("tag", new Float32BufferAttribute(tags, 1));
  }

  /** Semua bagian di dalam fn ikut dipindah, diputar, dan diskalakan. */
  group(place: Place, fn: () => void) {
    this.stack.push(this.stack[this.stack.length - 1].clone().multiply(matrix(place)));
    fn();
    this.stack.pop();
    return this;
  }

  /** Membengkokkan setiap titik dari bagian di dalam fn. relight: hitung ulang cahaya, untuk lengkungan besar. */
  deform(bend: (v: Vector3) => void, fn: () => void, relight = false) {
    this.bend = bend;
    this.relight = relight;
    fn();
    this.bend = null;
    return this;
  }

  /** Kehalusan sudut: 0 kotak biasa, 1 detail kecil, 2 benda sedang, 3 benda besar. */
  box([w, h, d]: V3, r: number, color: string, at?: V3, rot?: V3, seg = 2) {
    const n = LOW ? Number(seg > 1) : [0, 1, 1, 2][seg];
    const g = cached(`b${w}|${h}|${d}|${r}|${n}`, () =>
      n === 0 ? new BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, n, Math.min(r, w / 2, h / 2, d / 2)),
    );
    return this.add(g, color, { at, rot });
  }

  lathe(points: V2[], color: string, at?: V3, rot?: V3, seg = round) {
    const n = LOW && !this.solid ? Math.min(seg, round) : seg;
    return this.add(
      cached(`l${n}|${points.join()}`, () => toCreasedNormals(new LatheGeometry(points.map(([x, y]) => new Vector2(x, y)), n), 0.9)),
      color, { at, rot });
  }

  /** Silinder dengan tepi tumpul, berdiri dari y = 0. */
  puck(radius: number, h: number, color: string, at?: V3, rot?: V3, seg = round) {
    const b = Math.min(radius, h) * 0.28;
    return this.lathe([[0, 0], [radius - b, 0], [radius - b * 0.3, b * 0.3], [radius, b], [radius, h - b], [radius - b * 0.3, h - b * 0.3], [radius - b, h], [0, h]], color, at, rot, seg);
  }

  ball(size: number | V3, color: string, at?: V3, rot?: V3) {
    // Benda kecil cukup kasar, yang besar harus bulat mulus.
    const big = this.solid && !LOW && Math.max(...[size].flat()) > 0.09;
    const g = cached(`ball${big}`, () => new SphereGeometry(1, big ? 24 : LOW ? 8 : 12, big ? 14 : LOW ? 5 : 8));
    return this.add(g, color, { at, rot, s: size });
  }

  tube(points: V3[], radius: number, color: string, place: Place = {}, seg = 20) {
    const curve = new CatmullRomCurve3(points.map((p) => new Vector3(...p)));
    this.add(new TubeGeometry(curve, Math.ceil(seg * (LOW ? 0.4 : 0.7)), radius, LOW ? 4 : 6), color, place);
    for (const p of [points[0], points[points.length - 1]]) {
      const end = new Vector3(...p).applyMatrix4(matrix(place));
      this.ball(radius, color, [end.x, end.y, end.z]);
    }
    return this;
  }

  ring(radius: number, thick: number, color: string, place: Place = {}, arc = Math.PI * 2) {
    return this.add(new TorusGeometry(radius, thick, LOW ? 4 : 6, this.solid ? roundness(radius) : LOW ? 10 : 18, arc), color, place);
  }

  /** Bentuk 2D yang ditebalkan dengan bevel, berpusat di z = 0. */
  extrude(shape: Shape, depth: number, bevel: number, color: string, place: Place = {}, curve = 6) {
    const g = new ExtrudeGeometry(shape, {
      depth: Math.max(depth - bevel * 2, 0.001),
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelOffset: -bevel,
      bevelSegments: LOW || bevel < 0.03 ? 1 : 2,
      curveSegments: LOW ? Math.min(curve, this.solid ? 6 : 3) : curve,
      bevelEnabled: bevel > 0,
    });
    g.translate(0, 0, -(depth - bevel * 2) / 2);
    return this.add(toCreasedNormals(g, 0.75), color, place);
  }

  build() {
    const g = mergeGeometries(this.parts);
    this.parts.forEach((p) => p.dispose());
    this.parts = [];
    return g;
  }
}

/** Geometri dibuat sekali saat pertama dipakai, lalu dipakai bersama. */
export function model(make: (k: Kit) => void, isSolid = false): () => BufferGeometry {
  let g: BufferGeometry | null = null;
  return () => {
    if (!g) {
      const k = new Kit(isSolid);
      make(k);
      g = k.build();
    }
    return g;
  };
}

/** Sama dengan model(), untuk objek bergaya baru yang memakai <Solid>. */
export const solid = (make: (k: Kit) => void) => model(make, true);

function trace<T extends Path>(p: T, w: number, h: number, r: number, cx = 0, cy = 0): T {
  const x = cx - w / 2;
  const y = cy - h / 2;
  p.moveTo(x + r, y);
  p.lineTo(x + w - r, y);
  p.quadraticCurveTo(x + w, y, x + w, y + r);
  p.lineTo(x + w, y + h - r);
  p.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  p.lineTo(x + r, y + h);
  p.quadraticCurveTo(x, y + h, x, y + h - r);
  p.lineTo(x, y + r);
  p.quadraticCurveTo(x, y, x + r, y);
  return p;
}
export const roundRect = (w: number, h: number, r: number, cx = 0, cy = 0) => trace(new Shape(), w, h, r, cx, cy);
export function withHoles(shape: Shape, holes: [w: number, h: number, r: number, cx: number, cy: number][]) {
  for (const [w, h, r, cx, cy] of holes) shape.holes.push(trace(new Path(), w, h, r, cx, cy));
  return shape;
}
export const frameShape = (w: number, h: number, r: number, t: number) =>
  withHoles(roundRect(w, h, r), [[w - t * 2, h - t * 2, Math.max(r - t, 0.005), 0, 0]]);

/** Segi banyak dengan sudut membulat sebesar r. */
export function roundPoly(points: V2[], r: number) {
  const s = new Shape();
  points.forEach((p, i) => {
    const toward = ([x, y]: V2): V2 => {
      const d = Math.hypot(x - p[0], y - p[1]);
      const t = Math.min(r / d, 0.5);
      return [p[0] + (x - p[0]) * t, p[1] + (y - p[1]) * t];
    };
    const from = toward(points[(i + points.length - 1) % points.length]);
    const to = toward(points[(i + 1) % points.length]);
    if (i) s.lineTo(...from);
    else s.moveTo(...from);
    s.quadraticCurveTo(...p, ...to);
  });
  s.closePath();
  return s;
}

/** Tanda tambah dengan lebar lengan t. */
export function plusShape(size: number, t: number) {
  const a = size / 2;
  const b = t / 2;
  const s = new Shape();
  ([[-b, -a], [b, -a], [b, -b], [a, -b], [a, b], [b, b], [b, a], [-b, a], [-b, b], [-a, b], [-a, -b], [-b, -b]] as V2[]).forEach(([x, y], i) =>
    i ? s.lineTo(x, y) : s.moveTo(x, y),
  );
  s.closePath();
  return s;
}
