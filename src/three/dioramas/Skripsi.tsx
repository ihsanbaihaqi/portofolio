import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useRef } from "react";
import { type BufferGeometry, Color, type InstancedMesh, Matrix4, type Mesh, MeshBasicMaterial, MeshStandardMaterial, Quaternion, ShaderMaterial, Shape, Vector3 } from "three";
import { stations } from "@/data/portfolio";
import { smoothstep, travel } from "@/lib/travel";
import { type Blob, Clay, clayMaterial, Contact } from "../shared/clay";
import { Island, type IslandShape, PLAIN } from "../shared/Island";
import { C, type Kit, LOW, model, roundRect, type V3 } from "../shared/kit";
import { Laptop } from "../shared/Laptop";
import { stone, tuft } from "../shared/nature";
import { Pop } from "../shared/Pop";
import { SignFace } from "../shared/Sign";

/** Pulau bulat dengan bukit di belakang, tempat pohon keputusan besar tumbuh. */
const SHAPE: IslandShape = {
  ...PLAIN,
  a: 5.35,
  b: 4.15,
  power: 2.3,
  lobes: [0.018, 3, 1],
  waves: 7,
  base: [[0.95, -0.3, 0], [0.93, -0.75, 0.15], [0.8, -1.1, 0.4], [0.7, -1.3, 0.5], [0.44, -1.6, 0.6], [0.36, -2.1, 0.5], [0.16, -2.5, 0.4], [0.001, -2.75, 0]],
};
const HILL: V3 = [0.95, 0, -1.75];
const HILL_H = 0.62;

/* ---------- Pohon keputusan ---------- */

/** Nomor simpul seperti heap: anak dari n adalah 2n+1 dan 2n+2. Daun: 7 sampai 14. */
const NODES: V3[] = (() => {
  const out: V3[] = [[0, 0.95, 0]];
  const spread = [1.22, 0.62, 0.36];
  const rise = [1.0, 0.86, 0.74];
  for (let i = 1; i < 15; i++) {
    const level = Math.floor(Math.log2(i + 1)) - 1;
    const [px, py, pz] = out[(i - 1) >> 1];
    const side = i % 2 ? -1 : 1;
    out.push([px + side * spread[level], py + rise[level] + (level === 2 ? (i % 3) * 0.05 : 0), pz + (level === 1 ? side * 0.28 : level === 2 ? side * -0.12 : 0)]);
  }
  return out;
})();
const LEAF_COLORS = [C.orange, C.leaf, C.lilac];
const NODE_SIZE = [0.5, 0.4, 0.31];

function leafShape(size: number) {
  const s = new Shape();
  s.moveTo(0, -size * 0.7);
  s.bezierCurveTo(size * 0.75, -size * 0.35, size * 0.6, size * 0.6, 0, size);
  s.bezierCurveTo(-size * 0.6, size * 0.6, -size * 0.75, -size * 0.35, 0, -size * 0.7);
  return s;
}

function branch(k: Kit, id: number, from: V3, to: V3, radius: number) {
  const a = new Vector3(...from);
  const along = new Vector3(...to).sub(a);
  const length = along.lengthSq();
  const p = new Vector3();
  k.tagger = (v) => id + Math.min(0.9, Math.max(0, p.copy(v).sub(a).dot(along) / length) * 0.9);
  const [fx, fy, fz] = from;
  const [tx, ty, tz] = to;
  k.tube([from, [fx + (tx - fx) * 0.62, fy + (ty - fy) * 0.34, fz + (tz - fz) * 0.5], to], radius, C.cream, {}, LOW ? 12 : 11);
}

/** Tag tiap titik = nomor simpul + kemajuan di sepanjang cabangnya, dibaca shader. */
const bigTree = model((k) => {
  // Batang melebar ke akar.
  k.tagger = (v) => Math.min(0.85, Math.max(0, v.y / 0.95) * 0.85);
  k.lathe([[0, -0.1], [0.44, -0.1], [0.3, 0.08], [0.21, 0.35], [0.18, 0.95], [0, 0.95]], C.cream, undefined, undefined, 16);
  for (let i = 0; i < 5; i++) {
    const a = i * 1.257 + 0.5;
    k.tube([[Math.cos(a) * 0.16, 0.24, Math.sin(a) * 0.16], [Math.cos(a) * 0.42, 0.05, Math.sin(a) * 0.42], [Math.cos(a) * 0.72, -0.14, Math.sin(a) * 0.72]], 0.08, C.cream, {}, 7);
  }
  NODES.forEach((at, i) => {
    const level = Math.floor(Math.log2(i + 1));
    if (i > 0) branch(k, i, NODES[(i - 1) >> 1], at, [0, 0.125, 0.09, 0.062][level]);
    k.tagger = () => i + 0.95;
    if (level < 3) {
      // Simpul keputusan: belah ketupat dengan bingkai.
      const s = NODE_SIZE[level];
      k.group({ at: [at[0], at[1], at[2] + 0.02] }, () => {
        k.extrude(roundRect(s, s, s * 0.2), 0.26, 0.07, C.lilac, { rot: [0, 0, Math.PI / 4] }, 3);
        k.extrude(roundRect(s * 0.58, s * 0.58, s * 0.12), 0.06, 0.02, C.night, { at: [0, 0, 0.13], rot: [0, 0, Math.PI / 4] }, 3);
      });
    } else {
      const tilt = i % 2 ? 0.28 : -0.28;
      k.extrude(leafShape(0.36), 0.16, 0.055, LEAF_COLORS[i % 3], { at: [at[0], at[1] + 0.23, at[2] + 0.02], rot: [0, 0, tilt] }, 7);
    }
  });
});

/** Versi kecil untuk hutan di sekelilingnya: satu simpul, dua cabang, empat daun. */
const smallTree = model((k) => {
  k.lathe([[0, 0], [0.2, 0], [0.12, 0.12], [0.085, 0.75], [0, 0.75]], C.cream, undefined, undefined, 10);
  const diamond = (at: V3, s: number, color: string) => k.extrude(roundRect(s, s, s * 0.2), 0.16, 0.045, color, { at, rot: [0, 0, Math.PI / 4] }, 2);
  diamond([0, 0.8, 0.02], 0.27, C.lilac);
  for (const s of [-1, 1]) {
    const mid: V3 = [s * 0.4, 1.28, s * 0.06];
    k.tube([[0, 0.8, 0], [s * 0.26, 0.92, 0], mid], 0.055, C.cream, {}, 8);
    diamond(mid, 0.21, C.lilac);
    for (const q of [-1, 1]) {
      const tip: V3 = [s * 0.4 + q * 0.2, 1.66, s * 0.06];
      k.tube([mid, tip], 0.04, C.cream, {}, 3);
      k.extrude(leafShape(0.19), 0.1, 0.035, (s + q) % 4 ? C.leaf : C.orange, { at: [tip[0], tip[1] + 0.12, tip[2]], rot: [0, 0, -q * 0.3] }, 3);
    }
  }
});

/** [x, z, skala, putaran, tinggi tanah] */
const FOREST: [number, number, number, number, number][] = [
  [-3.95, -2.05, 1.5, 0.15, 0], [-2.35, -3, 1.55, -0.2, 0], [4.45, -1.75, 1.15, 0.2, 0], [3.35, -2.9, 1.35, -0.1, 0], [-4.85, 0.15, 0.72, 0.3, 0],
];

function Forest() {
  const ref = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const up = new Vector3(0, 1, 0);
    FOREST.forEach(([x, z, s, turn, y], i) =>
      mesh.setMatrixAt(i, new Matrix4().compose(new Vector3(x, y, z), new Quaternion().setFromAxisAngle(up, turn), new Vector3(s, s, s))),
    );
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, []);
  return <instancedMesh ref={ref} args={[smallTree(), clayMaterial, FOREST.length]} castShadow receiveShadow />;
}

/* ---------- Jalur yang menyala ---------- */

const path = { fill: { value: new Array<number>(15).fill(0) }, glow: { value: 0 } };
/** Urutan daun tujuan, berpindah jauh supaya tiap putaran terasa berbeda. */
const ORDER = [9, 13, 7, 11, 14, 8, 12, 10];
const RUN = 3.6;
const HOLD = 2.6;
const FADE = 1.4;
const CYCLE = RUN + HOLD + FADE + 0.4;
const glowColor = new Color(C.sun);

const pathMaterial = new MeshStandardMaterial({ vertexColors: true, roughness: 0.7 });
pathMaterial.onBeforeCompile = (shader) => {
  Object.assign(shader.uniforms, { uFill: path.fill, uGlow: path.glow, uColor: { value: glowColor } });
  shader.vertexShader = shader.vertexShader
    .replace("#include <common>", "#include <common>\nattribute float tag;\nuniform float uFill[15];\nvarying float vLit;")
    .replace("#include <begin_vertex>", "#include <begin_vertex>\nfloat along = fract(tag);\nvLit = smoothstep(along, along + 0.14, uFill[int(floor(tag))] * 1.14);");
  shader.fragmentShader = shader.fragmentShader
    .replace("#include <common>", "#include <common>\nuniform float uGlow;\nuniform vec3 uColor;\nvarying float vLit;")
    .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\nfloat lit = vLit * uGlow;\ndiffuseColor.rgb = mix(diffuseColor.rgb, uColor, lit * 0.75);\ntotalEmissiveRadiance += uColor * lit * 0.95;");
};

/** Mengisi jalur dari akar ke satu daun. Mengembalikan nomor daun dan terang ujungnya. */
function lightPath(time: number, still: boolean) {
  const round = still ? 0 : Math.floor(time / CYCLE);
  const t = still ? RUN + 1 : time % CYCLE;
  const leaf = ORDER[round % ORDER.length];
  const steps = [0, (((leaf - 1) >> 1) - 1) >> 1, (leaf - 1) >> 1, leaf];
  const progress = Math.min(1, t / RUN) * steps.length;
  path.fill.value.fill(0);
  steps.forEach((id, i) => {
    path.fill.value[id] = Math.min(1, Math.max(0, progress - i));
  });
  path.glow.value = 1 - smoothstep(RUN + HOLD, RUN + HOLD + FADE, t);
  return { leaf, tip: smoothstep(RUN * 0.92, RUN + 0.6, t) * path.glow.value };
}

const HALO_VERTEX = "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }";
const HALO = "varying vec2 vUv; uniform float uAlpha; void main(){ float d = length(vUv - 0.5) * 2.0; float a = pow(max(0.0, 1.0 - d), 2.0); gl_FragColor = vec4(1.0, 0.8, 0.36, a * uAlpha); }";
const glowMaterial = (uAlpha: { value: number }) =>
  new ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uAlpha }, vertexShader: HALO_VERTEX, fragmentShader: HALO });
const tipGlow = glowMaterial({ value: 0.8 });
/**
 * Memakai terang jalur yang sama, jadi tanah ikut terang dan padam bersama pohon.
 * Dibuat sebagai material utuh, karena lewat prop `uniforms` fiber hanya menyalin nilainya.
 */
const rootGlow = glowMaterial(path.glow);

function DecisionTree({ station }: { station: number }) {
  const halo = useRef<Mesh>(null);
  const time = useRef(0);
  useFrame((_, dt) => {
    const mesh = halo.current;
    if (!mesh || Math.abs(travel.current - station) >= 1) return;
    time.current += Math.min(dt, 0.05);
    const { leaf, tip } = lightPath(time.current, travel.reduced);
    const [x, y, z] = NODES[leaf];
    mesh.position.set(x, y + 0.2, z + 0.16);
    mesh.scale.setScalar(tip);
    mesh.visible = tip > 0.01;
  });
  return (
    <group>
      <mesh geometry={bigTree()} material={pathMaterial} castShadow receiveShadow />
      <mesh ref={halo} visible={false} rotation={[-0.36, -0.3, 0]} renderOrder={4} material={tipGlow}>
        <planeGeometry args={[2.3, 2.3]} />
      </mesh>
      <mesh position={[0, 0.07, 0.35]} rotation-x={-Math.PI / 2} renderOrder={2} material={rootGlow}>
        <planeGeometry args={[4.4, 2.9]} />
      </mesh>
    </group>
  );
}

/* ---------- Pelengkap ---------- */

const arrow = (w: number, h: number) => {
  const s = new Shape();
  s.moveTo(-w / 2, -h / 2);
  s.lineTo(w / 2 - h * 0.45, -h / 2);
  s.lineTo(w / 2, 0);
  s.lineTo(w / 2 - h * 0.45, h / 2);
  s.lineTo(-w / 2, h / 2);
  s.closePath();
  return s;
};
const BOARDS: { text: string; y: number; dir: 1 | -1; color: string; turn: number }[] = [
  { text: "Informatika", y: 2.72, dir: 1, color: C.sun, turn: -0.06 },
  { text: "Farmasi", y: 2.16, dir: -1, color: C.cream, turn: 0.1 },
  { text: "Ilmu Hukum", y: 1.6, dir: 1, color: C.lilac, turn: -0.12 },
];

const signpost = model((k) => {
  k.puck(0.085, 3.1, C.maroon, undefined, undefined, 12);
  k.ball(0.13, C.sun, [0, 3.15, 0]);
  k.lathe([[0, 0], [0.32, 0], [0.26, 0.1], [0.12, 0.2], [0, 0.2]], C.lilac, undefined, undefined, 14);
  for (const { y, dir, color, turn } of BOARDS) {
    k.group({ at: [dir * 0.12, y, 0.12], rot: [0, turn, 0] }, () => {
      k.extrude(arrow(1.86, 0.46), 0.12, 0.04, color, { rot: [0, 0, dir > 0 ? 0 : Math.PI] }, 2);
      for (const dy of [-0.13, 0.13]) k.ball(0.028, C.navy, [-dir * 0.12, dy, 0.06]);
    });
  }
});

/** Bulan sabit clay. Warnanya sengaja lebih terang dari cahaya sekitar. */
const moon = model((k) => {
  const s = new Shape();
  // Dua lingkaran yang berpotongan tepat di ujung sabit.
  s.absarc(0, 0, 0.55, 0.974, Math.PI * 2 - 0.974, false);
  s.absarc(0.24, 0, 0.46, Math.PI * 2 - 1.42, 1.42, true);
  k.glow = 1.7;
  k.extrude(s, 0.16, 0.03, C.cream, { rot: [0, 0, 0.35] }, 14);
});

function ground(k: Kit) {
  // Bukit rumput; warnanya beda dari tanah supaya pohon utama punya panggung sendiri.
  k.group({ at: HILL, s: [1, 1, 0.64] }, () => k.lathe([[2.75, -0.05], [2.68, 0.1], [2.4, 0.32], [1.9, 0.5], [1.2, 0.6], [0, HILL_H]], C.leaf, undefined, undefined, LOW ? 20 : 36));
  // Jejak batu menuju akar pohon.
  for (const [x, z, r] of [[-0.35, 1.55, 0.3], [0.02, 1.02, -0.2], [0.3, 0.45, 0.4]]) k.extrude(roundRect(0.58, 0.4, 0.16), 0.08, 0.03, C.lilac, { at: [x, 0.02, z], rot: [-Math.PI / 2, 0, r] });
  for (const [x, z] of [[-4.7, 1.5], [-0.75, 0.15], [4.75, 0.9], [2.3, 3.55], [-2.9, 3.4]]) tuft(k, x, z, C.leaf, 1.15);
  for (const [x, z, s] of [[-4.95, 1.1, 0.8], [4.9, 0.55, 0.9], [-1.5, 3.65, 0.8], [3.5, 3.3, 0.7]]) stone(k, x, z, s, C.lilac);
  // Daun yang gugur di sekitar akar.
  [[-0.6, 0.72], [1.35, 0.35], [2.05, 0.6], [-0.9, 1.35], [0.9, 1.45]].forEach(([x, z], i) => k.extrude(leafShape(0.15), 0.05, 0.018, LEAF_COLORS[i % 3], { at: [x, 0.035, z], rot: [-Math.PI / 2 + 0.12, 0, i * 1.7] }, 3));
  // Jamur bercahaya.
  for (const [x, z, s] of [[-4.45, 1.75, 1], [-4.2, 1.9, 0.7], [4.55, 1.35, 1], [2.6, 0.1, 0.8], [2.82, 0.22, 0.55], [0.1, 3.55, 0.8]]) {
    k.puck(0.05 * s, 0.17 * s, C.cream, [x, 0, z], undefined, 8);
    k.glow = 1.6;
    k.lathe([[0, 0], [0.15, 0], [0.16, 0.035], [0.1, 0.11], [0, 0.14]].map(([a, b]) => [a * s, b * s]), C.sun, [x, 0.15 * s, z], undefined, 12);
    k.glow = 1;
  }
}

const GROUND: Blob[] = [
  [-2.85, 0.35, 3.55, 2.45, -0.06], [3.75, 0.35, 0.75, 0.75, "o"], [-3.95, -2.05, 0.7, 0.7, "o"], [-2.35, -3, 0.7, 0.7, "o"], [4.45, -1.75, 0.55, 0.55, "o"], [3.35, -2.9, 0.6, 0.6, "o"], [-4.85, 0.15, 0.4, 0.4, "o"],
  [0, 2.6, 9.6, 1.24, 0, 0.6], [4.9, 0.55, 0.44, 0.34, "o"], [-4.95, 1.1, 0.4, 0.3, "o"],
];
const ON_HILL: Blob[] = [[0, 0, 1.15, 1, "o", 1]];

const flyMaterial = new MeshBasicMaterial({ color: C.sun, toneMapped: false });
const flyShape = model((k) => k.ball(1, C.sun));
const FLIES = LOW ? 8 : 14;
const flyMatrix = new Matrix4();
function placeFlies(mesh: InstancedMesh, t: number) {
  for (let i = 0; i < FLIES; i++) {
    const a = i * 2.4;
    const x = -0.4 + ((i * 1.9) % 5.2) + Math.sin(t * 0.23 + a) * 0.35;
    const y = 1.1 + ((i * 1.3) % 2.9) + Math.sin(t * 0.37 + a * 2) * 0.22;
    const z = -1.6 + ((i * 1.9) % 3) + Math.cos(t * 0.29 + a) * 0.35;
    const s = 0.026 + 0.014 * (0.5 + 0.5 * Math.sin(t * 0.7 + a));
    mesh.setMatrixAt(i, flyMatrix.makeScale(s, s, s).setPosition(x, y, z));
  }
  mesh.instanceMatrix.needsUpdate = true;
}
function Fireflies({ station }: { station: number }) {
  const ref = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    if (ref.current) placeFlies(ref.current, 0);
  }, []);
  useFrame(({ clock }) => {
    if (ref.current && !travel.reduced && Math.abs(travel.current - station) < 1) placeFlies(ref.current, clock.elapsedTime);
  });
  const geometry: BufferGeometry = flyShape();
  return <instancedMesh ref={ref} args={[geometry, flyMaterial, FLIES]} frustumCulled={false} />;
}

export function Skripsi({ station }: { station: number }) {
  return (
    <group>
      <Island ground={C.blue} rock={C.lilac} shape={SHAPE} decor={ground} />
      <Contact blobs={GROUND} size={[11, 8]} position-y={0.012} />
      <Pop station={station} delay={0.05} position={[HILL[0], HILL_H, HILL[2]]}>
        <Contact blobs={ON_HILL} size={[2, 1.8]} position-y={0.01} />
        <DecisionTree station={station} />
      </Pop>
      <Pop station={station} delay={0.25}><Forest /></Pop>
      <Pop station={station} delay={0.3} position={[-2.85, 0, 0.35]} rotation-y={-0.06}>
        <Laptop station={station} delay={0.45} image={stations[station].images[0]} screenBg={C.lilac} screenFg={C.navy} color={C.cream} keys={C.lilac} scale={1.05} />
      </Pop>
      <Pop station={station} delay={0.5} position={[3.75, 0, 0.35]} rotation-y={-0.14}>
        <Clay geometry={signpost()} />
        {BOARDS.map(({ text, y, dir, color, turn }) => (
          <group key={text} position={[dir * 0.12, y, 0.12]} rotation-y={turn}>
            <SignFace text={text} size={[1.42, 0.34]} position={[-dir * 0.08, 0, 0.064]} bg={color} />
          </group>
        ))}
      </Pop>
      <Pop station={station} delay={0.6} position={[-2.9, 4.0, -2.4]} rotation-y={-0.25}><Clay geometry={moon()} castShadow={false} /></Pop>
      <Fireflies station={station} />
    </group>
  );
}
