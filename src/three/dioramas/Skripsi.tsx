import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { CatmullRomCurve3, type Mesh, ShaderMaterial, Shape, TubeGeometry, Vector3 } from "three";
import { stations } from "@/data/portfolio";
import { smoothstep, travel } from "@/lib/travel";
import { type Kit, LOW, roundness, roundRect, solid, type V3 } from "../shared/kit";
import { Notebook } from "../shared/Notebook";
import { platform } from "../shared/platform";
import { Pop } from "../shared/Pop";
import { litMaterial, Solid } from "../shared/surface";

/* ---------- Bentuk pohon ---------- */

/** Nomor simpul seperti heap: anak dari n adalah 2n+1 dan 2n+2. Daun: 7 sampai 14. */
const NODES: V3[] = (() => {
  const out: V3[] = [[0, 2.15, 0]];
  const spread = [1.7, 0.9, 0.46];
  const rise = [1.2, 1.25, 0.98];
  for (let i = 1; i < 15; i++) {
    const level = Math.floor(Math.log2(i + 1)) - 1;
    const [px, py, pz] = out[(i - 1) >> 1];
    const side = i % 2 ? -1 : 1;
    const x = px + side * spread[level];
    // Tajuknya melengkung: cabang tengah lebih tinggi daripada yang di tepi.
    const dome = level === 0 ? 0 : 0.34 * (1 - (x / 2.3) ** 2);
    out.push([x, py + rise[level] + dome, pz + [side * 0.35, -side * 0.4, side * 0.2][level]]);
  }
  return out;
})();
const levelOf = (i: number) => Math.floor(Math.log2(i + 1));
const parentOf = (i: number) => (i - 1) >> 1;
const NODE_SIZE = [0.44, 0.35, 0.265];
/** Tebal cabang di pangkal dan di ujung, menurut tingkat simpul yang dituju. */
const THICK: [number, number][] = [[0, 0], [0.23, 0.15], [0.15, 0.1], [0.095, 0.055]];

function leafShape(size: number) {
  const s = new Shape();
  s.moveTo(0, -size * 0.8);
  s.bezierCurveTo(size * 0.8, -size * 0.35, size * 0.62, size * 0.6, 0, size);
  s.bezierCurveTo(-size * 0.62, size * 0.6, -size * 0.8, -size * 0.35, 0, -size * 0.8);
  return s;
}

/** Pipa melengkung yang makin tipis ke ujung. */
function tapered(points: V3[], from: number, to: number, seg: number, sides: number) {
  const curve = new CatmullRomCurve3(points.map((p) => new Vector3(...p)));
  const g = new TubeGeometry(curve, seg, 1, sides);
  const p = g.attributes.position;
  const v = new Vector3();
  for (let i = 0; i < p.count; i++) {
    const t = Math.floor(i / (sides + 1)) / seg;
    const c = curve.getPointAt(t);
    v.fromBufferAttribute(p, i).sub(c).multiplyScalar(from + (to - from) * t).add(c);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  return g;
}

function branch(k: Kit, i: number) {
  const from = NODES[parentOf(i)];
  const to = NODES[i];
  const [r0, r1] = THICK[levelOf(i)];
  const a = new Vector3(...from);
  const along = new Vector3(...to).sub(a);
  const length = along.lengthSq();
  const p = new Vector3();
  k.tagger = (v) => i + Math.min(0.9, Math.max(0, p.copy(v).sub(a).dot(along) / length) * 0.9);
  const bend: V3 = [from[0] + (to[0] - from[0]) * 0.6, from[1] + (to[1] - from[1]) * 0.42, from[2] + (to[2] - from[2]) * 0.5];
  k.add(tapered([from, bend, to], r0, r1, LOW ? 8 : 12, LOW ? 7 : 12), "shell");
  // Alur cahaya di sisi depan cabang.
  const front = ([x, y, z]: V3, r: number): V3 => [x, y, z + r * 0.86];
  k.add(tapered([front(from, r0), front(bend, (r0 + r1) / 2), front(to, r1)], r0 * 0.34, r1 * 0.42, LOW ? 8 : 12, LOW ? 4 : 6), "groove");
}

function node(k: Kit, i: number) {
  const [x, y, z] = NODES[i];
  const r = NODE_SIZE[levelOf(i)];
  k.tagger = () => i + 0.93;
  k.group({ at: [x, y, z + 0.06] }, () => {
    k.ball(r, "glass");
    k.ring(r * 1.04, r * 0.15, "shell");
    k.ring(r * 1.0, r * 0.06, "groove", { at: [0, 0, r * 0.2] });
    // Tanda belah ketupat, bentuk keputusan di diagram alir.
    k.extrude(roundRect(r * 0.62, r * 0.62, r * 0.1), 0.05, 0.015, "groove", { at: [0, 0, r * 0.95], rot: [0, 0, Math.PI / 4] }, 3);
  });
}

function leaf(k: Kit, i: number) {
  const [x, y, z] = NODES[i];
  // Di atas 0.94 seluruh permukaannya ikut menyala.
  k.tagger = () => i + 0.96;
  k.group({ at: [x, y + 0.26, z + 0.02], rot: [0, 0, -x * 0.13] }, () => {
    k.extrude(leafShape(0.47), 0.2, 0.08, "shell", {}, LOW ? 5 : 12);
    // Tulang daun.
    k.box([0.045, 0.6, 0.03], 0.012, "groove", [0, 0.02, 0.1], undefined, 0);
    for (const s of [-1, 1]) for (const h of [-0.06, 0.12]) k.box([0.17, 0.035, 0.03], 0.01, "groove", [s * 0.08, h, 0.1], [0, 0, s * 0.7], 0);
  });
}

/** Tag tiap titik = nomor simpul + kemajuan di sepanjang cabangnya, dibaca litMaterial(). */
const tree = solid((k) => {
  const top = NODES[0][1];
  k.tagger = (v) => Math.min(0.88, Math.max(0, v.y / top) * 0.88);
  const n = roundness(0.6);
  k.lathe([[0, 0], [0.86, 0], [0.84, 0.05], [0.6, 0.16], [0.4, 0.4], [0.29, 0.8], [0.24, 1.3], [0.22, top], [0, top]], "shell", undefined, undefined, n);
  k.lathe([[0.25, 0], [0.3, 0.02], [0.3, 0.08], [0.25, 0.1]], "copper", [0, 1.18, 0], undefined, n);
  // Akar yang menjalar di panggung.
  for (let i = 0; i < 6; i++) {
    const a = i * 1.047 + 0.3;
    const at = (r: number, y: number): V3 => [Math.cos(a) * r, y, Math.sin(a) * r];
    k.add(tapered([at(0.3, 0.38), at(0.72, 0.1), at(1.25 + (i % 2) * 0.25, 0.02)], 0.13, 0.04, LOW ? 5 : 8, LOW ? 5 : 8), "shell");
  }
  const groove: V3[] = [[0, 0.06, 0.88], [0, 0.2, 0.6], [0, 0.5, 0.37], [0, 1.1, 0.27], [0, top - 0.3, 0.215]];
  k.add(tapered(groove, 0.065, 0.06, LOW ? 10 : 16, LOW ? 4 : 6), "groove");
  NODES.forEach((_, i) => {
    if (i > 0) branch(k, i);
    if (levelOf(i) < 3) node(k, i);
    else leaf(k, i);
  });
});

/* ---------- Jalur yang menyala ---------- */

const fill = { value: new Array<number>(15).fill(0) };
const glow = { value: 0 };
const treeMaterial = litMaterial(fill, glow);

/** Urutan daun tujuan, berpindah jauh supaya tiap putaran terasa berbeda. */
const ORDER = [9, 13, 7, 11, 14, 8, 12, 10];
const RUN = 4.2;
const HOLD = 2.8;
const FADE = 1.4;
const CYCLE = RUN + HOLD + FADE + 0.5;

/** Mengisi jalur dari akar ke satu daun. Mengembalikan nomor daun dan terang ujungnya. */
function lightPath(time: number, still: boolean) {
  const round = still ? 0 : Math.floor(time / CYCLE);
  const t = still ? RUN + 1 : time % CYCLE;
  const goal = ORDER[round % ORDER.length];
  const steps = [0, parentOf(parentOf(goal)), parentOf(goal), goal];
  const progress = Math.min(1, t / RUN) * steps.length;
  fill.value.fill(0);
  steps.forEach((id, i) => {
    fill.value[id] = Math.min(1, Math.max(0, progress - i));
  });
  glow.value = 1 - smoothstep(RUN + HOLD, RUN + HOLD + FADE, t);
  return { goal, tip: smoothstep(RUN * 0.9, RUN + 0.6, t) * glow.value };
}

const halo = (power: { value: number }) =>
  new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    uniforms: { uPower: power },
    vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: /* glsl */ `
      varying vec2 vUv;
      uniform float uPower;
      void main() {
        float d = length(vUv - 0.5) * 2.0;
        gl_FragColor = vec4(1.0, 0.24, 0.05, pow(max(0.0, 1.0 - d), 2.2) * 0.62 * uPower);
        #include <colorspace_fragment>
      }`,
  });
const tipHalo = halo({ value: 1 });
const rootHalo = halo(glow);

function DecisionTree({ station }: { station: number }) {
  const tip = useRef<Mesh>(null);
  const time = useRef(0);
  useFrame((_, dt) => {
    const mesh = tip.current;
    if (!mesh || Math.abs(travel.current - station) >= 1) return;
    time.current += Math.min(dt, 0.05);
    const now = lightPath(time.current, travel.reduced);
    const [x, y, z] = NODES[now.goal];
    mesh.position.set(x, y + 0.28, z - 0.16);
    mesh.scale.setScalar(Math.max(now.tip, 0.001));
  });
  return (
    <>
      <Solid geometry={tree()} material={treeMaterial} />
      <mesh ref={tip} material={tipHalo} renderOrder={2}><planeGeometry args={[2.6, 2.6]} /></mesh>
      <mesh material={rootHalo} position={[0, 0.02, 0.35]} rotation-x={-Math.PI / 2} renderOrder={1}><planeGeometry args={[4.6, 3.4]} /></mesh>
    </>
  );
}

const stage = solid((k) => {
  platform(k, 10.4, 4.8, 0.2, 0);
});

export function Skripsi({ station }: { station: number }) {
  const { images, tone } = stations[station];
  return (
    <group>
      <Pop station={station}><Solid geometry={stage()} castShadow={false} /></Pop>
      <Pop station={station} delay={0.08} position={[-0.25, 0, -0.8]}><DecisionTree station={station} /></Pop>
      <Pop station={station} delay={0.28} position={[-2.95, 0, 0.95]} rotation-y={0.12}>
        <Notebook station={station} delay={0.45} image={images[0]} tone={tone} scale={1.12} />
      </Pop>
    </group>
  );
}
