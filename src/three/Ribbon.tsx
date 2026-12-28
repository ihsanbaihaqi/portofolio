import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { BufferGeometry, CatmullRomCurve3, DoubleSide, Float32BufferAttribute, type Group, Matrix4, ShaderMaterial, type Texture, Vector3 } from "three";
import { setFont } from "@/lib/font";
import { smoothstep, travel } from "@/lib/travel";
import { SPACING } from "./layout";
import { LOW } from "./shared/device";
import { useCanvasTexture } from "./shared/screen";
import { solid } from "./shared/kit";
import { Solid, TONE_GLSL, toneUniforms } from "./shared/surface";

const WORDS = ["Laravel", "Flutter", "Unity", "MySQL", "Figma"];
const WIDTH = 0.66;
const TEX: [number, number] = LOW ? [1024, 64] : [2048, 128];
/** Panjang satu putaran tulisan dalam satuan dunia, supaya hurufnya tidak melar. */
const REPEAT = (WIDTH * TEX[0]) / TEX[1];

type P = [x: number, y: number, z: number, bank?: number];

/**
 * Lingkaran mengelilingi badan robot, dalam putaran: 0 = tepat di depan, maju ke kanan layar.
 * Sisi belakangnya lebih tinggi supaya terlihat di belakang badan. Pangkalnya tersembunyi di balik
 * pita yang keluar ke kanan, jadi terbaca sebagai satu lingkaran utuh.
 */
function orbit(from: number, to: number, steps: number): P[] {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = from + ((to - from) * i) / steps;
    const a = t * Math.PI * 2;
    const r = 0.93 + 0.07 * smoothstep(from, from + 0.3, t);
    return [Math.sin(a) * 3.7 * r, 2.12 - Math.cos(a) * 0.68 + Math.sin(a) * 0.22, Math.cos(a) * 2.6 * r, -0.16];
  });
}

/** Titik kendali tiap stasiun, dalam koordinat stasiun itu. */
const PATHS: P[][] = [
  [...orbit(-0.84, 0.13, 18), [4.5, 2.1, 0.5, -0.05], [6.8, 2.5, -0.9]],
  [[-6.8, 0.7, -1.4], [-4.6, 3.1, -3], [-1.4, 4.7, -4, 0.15], [2.4, 4.9, -4, 0.15], [5.4, 3.4, -2.6, 0.1], [7.6, 1.2, -0.6]],
  // GAMELAB: rendah di belakang robot dan laptop, lalu naik di kanan kain.
  [[-7, 0.9, -2], [-4, 1.3, -3], [0, 1.7, -3.4], [4, 2.1, -3.2], [6.4, 3.2, -2.4], [8, 2.2, -1.4]],
  // Skripsi: rendah di belakang laptop dan pangkal pohon, lalu naik di kanan.
  [[-7.4, 2.3, -2.6], [-4.4, 1.5, -3.4], [-1, 0.8, -3.4], [2.6, 0.6, -3], [5.2, 1.3, -2.6], [7.6, 2.6, -1.4]],
  // Pilah Yuk!: lewat di belakang robot dan mesin arcade.
  [[-7, 2, -2.4], [-4, 0.9, -3.6], [0, 0.6, -4], [4, 1.2, -4], [7.4, 2.5, -2.4]],
  // Proyek lain: tinggi di kiri, turun di belakang badan robot, naik lagi di kanan.
  [[-7, 5.6, -2.6], [-4, 5, -4], [0, 3.4, -4.4], [4, 3.2, -4], [7.4, 4.4, -2.4]],
  // Kontak: melengkung di atas laptop, lalu berakhir di telapak tangan robot.
  [[-7, 1.6, -2.4], [-5.2, 3.7, -2.8], [-3.2, 5, -2.4], [-1.5, 4.55, -1.2], [-0.5, 3.6, 0.1], [0.55, 3.3, 0.9]],
];

/**
 * Tulisan teknologi hanya di Pembuka dan Kontak. Di stasiun proyek pitanya polos, supaya
 * Flutter, Unity, dan Figma tidak dikira dipakai di proyek itu.
 */
function wordsAt(x: number) {
  const contact = (PATHS.length - 1) * SPACING;
  return 1 - smoothstep(8, 11, x) + smoothstep(contact - 11, contact - 8, x);
}

/** Pita utuh, dipotong per stasiun supaya yang jauh tidak ikut digambar. */
function buildRibbon() {
  const points: Vector3[] = [];
  const banks: number[] = [];
  PATHS.forEach((path, s) => {
    for (const [x, y, z, bank = 0] of path) {
      points.push(new Vector3(x + s * SPACING, y, z));
      banks.push(bank);
    }
    // Di antara stasiun pita turun, di belakang robot yang sedang lewat.
    if (s < PATHS.length - 1) {
      points.push(new Vector3((s + 0.5) * SPACING, 0.7, -2.4));
      banks.push(-0.1);
    }
  });
  const curve = new CatmullRomCurve3(points, false, "centripetal");
  curve.arcLengthDivisions = 1600;
  const length = curve.getLength();
  const n = Math.round(length * (LOW ? 2.2 : 4.5));
  const at = new Vector3();
  const along = new Vector3();
  const up = new Vector3();
  const face = new Vector3();
  const rows: { at: Vector3; up: Vector3; face: Vector3; u: number; half: number; station: number }[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    curve.getPointAt(t, at);
    curve.getTangentAt(t, along);
    const f = curve.getUtoTmapping(t, 0) * (points.length - 1);
    const k = Math.min(Math.floor(f), points.length - 2);
    const bank = banks[k] + (banks[k + 1] - banks[k]) * (f - k);
    up.set(0, 1, 0).addScaledVector(along, -along.y).normalize().applyAxisAngle(along, bank);
    face.crossVectors(along, up);
    const s = t * length;
    // Pangkalnya meruncing. Ujungnya utuh karena dijepit logam (lihat tip).
    const taper = smoothstep(0, 0.6, s);
    rows.push({ at: at.clone(), up: up.clone(), face: face.clone(), u: s, half: (WIDTH / 2) * taper, station: Math.round(at.x / SPACING) });
  }

  const across = LOW ? 2 : 4;
  const end = rows[rows.length - 1];
  const tip = new Matrix4().makeBasis(new Vector3().crossVectors(end.up, end.face).normalize(), end.up, end.face).setPosition(end.at);
  const pieces = PATHS.map((_, station) => {
    const first = rows.findIndex((r) => r.station >= station);
    const last = Math.min(rows.length - 1, rows.length - [...rows].reverse().findIndex((r) => r.station <= station));
    const pos: number[] = [];
    const nor: number[] = [];
    const uv: number[] = [];
    const words: number[] = [];
    const idx: number[] = [];
    for (let i = first; i <= last; i++) {
      const r = rows[i];
      for (let j = 0; j <= across; j++) {
        const v = (j / across) * 2 - 1;
        // Penampangnya sedikit melengkung, jadi pantulannya bergeser halus.
        const curl = (1 - v * v) * 0.05;
        const p = r.at.clone().addScaledVector(r.up, v * r.half).addScaledVector(r.face, curl);
        pos.push(p.x, p.y, p.z);
        const m = r.face.clone().addScaledVector(r.up, v * 0.35).normalize();
        nor.push(m.x, m.y, m.z);
        uv.push(r.u, j / across);
        words.push(wordsAt(r.at.x));
      }
      if (i < last) {
        for (let j = 0; j < across; j++) {
          const a = (i - first) * (across + 1) + j;
          const b = a + across + 1;
          idx.push(a, b, a + 1, b, b + 1, a + 1);
        }
      }
    }
    const g = new BufferGeometry();
    g.setAttribute("position", new Float32BufferAttribute(pos, 3));
    g.setAttribute("normal", new Float32BufferAttribute(nor, 3));
    g.setAttribute("uv", new Float32BufferAttribute(uv, 2));
    g.setAttribute("words", new Float32BufferAttribute(words, 1));
    g.setIndex(idx);
    return g;
  });
  return { pieces, tip };
}

/** Penutup logam di ujung pita, supaya pitanya terlihat selesai. Pita datang dari -x. */
const clasp = solid((k) => {
  k.box([0.2, WIDTH + 0.2, 0.17], 0.07, "shell", [0.03, 0, 0], undefined, 3);
  k.box([0.05, WIDTH + 0.215, 0.185], 0.02, "copper", [-0.05, 0, 0], undefined, 2);
  k.box([0.03, WIDTH * 0.62, 0.02], 0.008, "ledOrange", [0.05, 0, 0.088], undefined, 1);
  k.box([0.03, WIDTH * 0.62, 0.02], 0.008, "ledOrange", [0.05, 0, -0.088], undefined, 1);
  for (const s of [-1, 1]) k.ball(0.05, "copper", [0.03, s * (WIDTH / 2 + 0.11), 0]);
});

const flow = { value: 0 };
const setFlow = (t: number) => {
  flow.value = t;
};

function ribbonMaterial(map: Texture) {
  return new ShaderMaterial({
    side: DoubleSide,
    toneMapped: false,
    uniforms: { ...toneUniforms, uMap: { value: map }, uTime: flow },
    vertexShader: /* glsl */ `
      attribute float words;
      varying float vWords;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vEye;
      void main() {
        vUv = uv;
        vWords = words;
        vNormal = normalize(mat3(modelMatrix) * normal);
        vec4 world = modelMatrix * vec4(position, 1.0);
        vEye = cameraPosition - world.xyz;
        gl_Position = projectionMatrix * viewMatrix * world;
      }`,
    fragmentShader: /* glsl */ `
      varying float vWords;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vEye;
      uniform sampler2D uMap;
      uniform float uTime;
      ${TONE_GLSL}
      /** Titik cahaya yang mengalir di satu jalur. */
      float beads(float gap, float speed, float lane, float size) {
        float s = vUv.x - uTime * speed;
        float id = floor(s / gap);
        vec2 d = vec2((fract(s / gap) - 0.5) * gap, (vUv.y - lane) * ${WIDTH.toFixed(2)});
        float on = 0.45 + 0.55 * fract(sin(id * 91.7) * 43758.5);
        float tail = d.x < 0.0 ? 0.16 : 1.0;
        return on * exp(-dot(d * vec2(tail, 1.0), d * vec2(tail, 1.0)) / (size * size));
      }
      void main() {
        bool front = gl_FrontFacing;
        vec3 n = normalize(vNormal) * (front ? 1.0 : -1.0);
        vec3 eye = normalize(vEye);
        vec3 r = reflect(-eye, n);
        float light = 0.62 + 0.38 * clamp(dot(n, normalize(vec3(-0.35, 0.6, 0.75))), 0.0, 1.0);
        vec3 color = (front ? vec3(1.0, 0.115, 0.014) : vec3(0.72, 0.066, 0.008)) * light;
        // Pantulan dua lampu studio panjang.
        color += vec3(1.0, 0.62, 0.4) * (smoothstep(0.86, 0.99, dot(r, normalize(vec3(-0.5, 0.75, 0.45)))) * 0.4 + pow(1.0 - abs(dot(n, eye)), 3.0) * 0.32);
        float u = (vUv.x - uTime * 0.22) / ${REPEAT.toFixed(3)} * (front ? 1.0 : -1.0);
        // Turunan diambil sebelum fract, supaya tidak ada garis di sambungan putaran.
        float text = textureGrad(uMap, vec2(fract(u), vUv.y), vec2(dFdx(u), dFdx(vUv.y)), vec2(dFdy(u), dFdy(vUv.y))).r;
        color = mix(color, vec3(1.0, 0.95, 0.9), text * vWords * (front ? 0.96 : 0.6));
        float edge = smoothstep(0.045, 0.02, min(vUv.y, 1.0 - vUv.y));
        color = mix(color, vec3(1.0, 0.5, 0.25), edge * 0.7);
        color += vec3(1.0, 0.86, 0.7) * (beads(1.7, 1.15, 0.13, 0.034) + beads(2.3, 0.8, 0.87, 0.03));
        // Pita polos mendapat aliran cahaya yang lebih ramai di tengah.
        color += vec3(1.0, 0.86, 0.7) * (1.0 - vWords) * (beads(2.9, 1.5, 0.5, 0.05) + beads(1.3, 0.95, 0.32, 0.022) + beads(1.9, 1.25, 0.68, 0.026));
        gl_FragColor = vec4(color + edgeGlow() * 0.4, 1.0);
        #include <colorspace_fragment>
      }`,
  });
}

function drawWords(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = "#ffffff";
  ctx.textBaseline = "alphabetic";
  const size = h * 0.5;
  setFont(ctx, 700, size);
  const wide = WORDS.map((word) => ctx.measureText(word).width);
  const gap = (w - wide.reduce((a, b) => a + b, 0)) / WORDS.length;
  let x = gap / 2;
  WORDS.forEach((word, i) => {
    ctx.fillText(word, x, h * 0.5 + size * 0.36);
    x += wide[i] + gap;
    ctx.beginPath();
    ctx.arc((x - gap / 2) % w, h / 2, h * 0.055, 0, Math.PI * 2);
    ctx.fill();
  });
}

/** Pita data oranye yang menyambungkan semua stasiun. */
export function Ribbon() {
  const texture = useCanvasTexture(TEX[0], TEX[1], "#000000", drawWords);
  const { pieces, tip } = useMemo(() => buildRibbon(), []);
  const material = useMemo(() => ribbonMaterial(texture), [texture]);
  const group = useRef<Group>(null);
  useFrame((_, dt) => {
    if (!travel.reduced) setFlow(flow.value + Math.min(dt, 0.05));
    group.current?.children.forEach((c, i) => {
      c.visible = Math.abs(travel.current - Math.min(i, PATHS.length - 1)) < 1.05;
    });
  });
  return (
    <group ref={group}>
      {pieces.map((g, i) => <mesh key={i} geometry={g} material={material} castShadow={!LOW} />)}
      <Solid geometry={clasp()} matrix={tip} matrixAutoUpdate={false} />
    </group>
  );
}
