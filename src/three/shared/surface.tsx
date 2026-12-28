import type { ThreeElements } from "@react-three/fiber";
import { type BufferGeometry, Color, MeshPhysicalMaterial, MeshStandardMaterial, Vector3, Vector4, type WebGLProgramParametersWithUniforms } from "three";
import { boundary } from "@/lib/travel";
import { LOW } from "./device";

type Mat = {
  /** Warna di sisi terang dan di sisi gelap. */
  light: string;
  dark: string;
  rough: number;
  metal?: number;
  /** Lapisan bening mengilap di atasnya. */
  coat?: number;
  /** Menyala sendiri. */
  glow?: number;
};

const same = (color: string, rest: Omit<Mat, "light" | "dark">): Mat => ({ light: color, dark: color, ...rest });

/**
 * Semua permukaan di dunia 3D. "shell" dan turunannya berbalik warna di batas terang dan gelap:
 * grafit di latar terang, keramik putih di latar gelap. Yang lain warnanya tetap.
 */
const MATS = {
  shell: { light: "#2A3240", dark: "#F6F8FC", rough: 0.3, coat: 1 },
  shell2: { light: "#141923", dark: "#D3DBE7", rough: 0.55, coat: 0.25 },
  shell3: { light: "#343C4B", dark: "#8F9BB0", rough: 0.6 },
  /** Lantai panggung. */
  stage: { light: "#DDE3EC", dark: "#131927", rough: 0.38, coat: 0.7 },
  white: same("#EEF2F8", { rough: 0.35, coat: 1 }),
  matte: same("#D3DBE7", { rough: 0.75 }),
  dark: same("#141821", { rough: 0.5, coat: 0.3 }),
  glass: same("#04060A", { rough: 0.08, coat: 1 }),
  visor: same("#030408", { rough: 0.05, coat: 0.55 }),
  rubber: same("#0C0F16", { rough: 0.8 }),
  copper: same("#FF5A1F", { rough: 0.26, metal: 0.92, glow: 0.1 }),
  steel: same("#A9B4C6", { rough: 0.3, metal: 1 }),
  orange: same("#F0460C", { rough: 0.5, coat: 0.4 }),
  ice: same("#BBD9FF", { rough: 0.45, coat: 0.5 }),
  leaf: same("#2E9A5E", { rough: 0.45, coat: 0.5 }),
  yellow: same("#F5B21E", { rough: 0.45, coat: 0.5 }),
  brown: same("#8A431C", { rough: 0.6, coat: 0.2 }),
  ledOrange: same("#FF4A10", { rough: 0.6, glow: 1 }),
  ledLeaf: same("#35C97A", { rough: 0.6, glow: 0.9 }),
  ledIce: same("#9CC9FF", { rough: 0.6, glow: 0.95 }),
  /** Alur kaca gelap yang bisa menyala, dipakai litMaterial(). */
  groove: same("#1B2230", { rough: 0.2, coat: 1 }),
  /** Dinding dalam ruangan yang diterangi lampu hangat. */
  room: same("#FFE3CC", { rough: 0.8, glow: 0.6 }),
} satisfies Record<string, Mat>;

export type MatName = keyof typeof MATS;
const names = Object.keys(MATS);
const list: Mat[] = Object.values(MATS);

export function matIndex(name: string) {
  const i = names.indexOf(name);
  if (i < 0) throw new Error(`Material tidak dikenal: ${name}`);
  return i;
}

const vec = (hex: string) => {
  const c = new Color(hex);
  return new Vector3(c.r, c.g, c.b);
};

/** Posisi batas dalam piksel canvas, dan sisi mana yang gelap. Dipakai semua shader. */
export const toneUniforms = {
  uCut: { value: 1e5 },
  uDarkL: { value: 0 },
  uDarkR: { value: 0 },
};

/** Dipanggil sekali per frame dengan lebar canvas dalam piksel perangkat. */
export function updateTone(width: number) {
  const { cut, left, right } = boundary();
  toneUniforms.uCut.value = cut * width;
  toneUniforms.uDarkL.value = Number(left === "dark");
  toneUniforms.uDarkR.value = Number(right === "dark");
}

export const TONE_GLSL = /* glsl */ `
uniform float uCut;
uniform float uDarkL;
uniform float uDarkR;
float darkSide() { return gl_FragCoord.x < uCut ? uDarkL : uDarkR; }
/** Garis cahaya tipis tepat di batas, supaya perubahannya terasa seperti dipindai. */
float edgeGlow() { return uDarkL == uDarkR ? 0.0 : exp(-abs(gl_FragCoord.x - uCut) * 0.22); }
`;

const N = list.length;
const palette = {
  uLight: { value: list.map((m) => vec(m.light)) },
  uDark: { value: list.map((m) => vec(m.dark)) },
  uSurf: { value: list.map((m) => new Vector4(m.rough, m.metal ?? 0, m.coat ?? 0, m.glow ?? 0)) },
};

function patch(shader: WebGLProgramParametersWithUniforms) {
  Object.assign(shader.uniforms, palette, toneUniforms);
  shader.vertexShader = shader.vertexShader
    .replace("#include <common>", "#include <common>\nattribute float mat;\nvarying float vMat;")
    .replace("#include <begin_vertex>", "#include <begin_vertex>\nvMat = mat;");
  const fs = shader.fragmentShader;
  shader.fragmentShader = fs
    .replace("#include <common>", `#include <common>
varying float vMat;
uniform vec3 uLight[${N}];
uniform vec3 uDark[${N}];
uniform vec4 uSurf[${N}];
${TONE_GLSL}`)
    .replace("#include <color_fragment>", `
int mi = int(vMat + 0.5);
float onDark = darkSide();
vec4 surf = uSurf[mi];
vec3 base = mix(uLight[mi], uDark[mi], onDark);
// LED hanya memancarkan cahaya, jadi warnanya tidak pucat saat terkena lampu.
bool led = surf.w > 0.7;
diffuseColor.rgb = led ? vec3(0.0) : base;`)
    .replace("#include <roughnessmap_fragment>", "float roughnessFactor = surf.x;")
    .replace("#include <metalnessmap_fragment>", "float metalnessFactor = surf.y;")
    .replace("#include <emissivemap_fragment>", `
vec3 toEye = normalize(vViewPosition);
float grazing = 1.0 - saturate(dot(normal, toEye));
totalEmissiveRadiance += base * surf.w;
// Cahaya tepi: biru es dari kanan belakang, oranye tipis dari kiri.
float rim = pow(grazing, 2.6);
totalEmissiveRadiance += vec3(0.33, 0.58, 1.0) * rim * smoothstep(-0.25, 0.9, normal.x + normal.y * 0.45) * mix(0.3, 0.75, onDark);
totalEmissiveRadiance += vec3(1.0, 0.16, 0.03) * rim * smoothstep(0.35, 1.0, -normal.x) * mix(0.3, 0.42, onDark);
if (mi == ${names.indexOf("visor")}) {
  // Selaput pelangi tipis yang hanya muncul di tepi visor.
  vec3 film = 0.5 + 0.5 * cos(6.2832 * (grazing * 1.5 + normal.y * 0.35 + vec3(0.0, 0.33, 0.67)));
  totalEmissiveRadiance += film * pow(grazing, 1.8) * 0.3;
}
totalEmissiveRadiance += vec3(1.0, 0.25, 0.05) * edgeGlow() * 1.6;`)
    .replace("#include <lights_physical_fragment>", `#include <lights_physical_fragment>
#ifdef USE_CLEARCOAT
  material.clearcoat *= surf.z;
#endif`);
}

/** Satu material untuk semua objek. HP memakai versi tanpa lapisan clearcoat. */
const create = () => (LOW ? new MeshStandardMaterial() : new MeshPhysicalMaterial({ clearcoat: 1, clearcoatRoughness: 0.09 }));
const solidMaterial = create();
solidMaterial.onBeforeCompile = patch;

/**
 * Permukaan yang sama, ditambah cahaya yang mengalir di "groove". Tiap titik punya atribut `tag`:
 * bilangan bulatnya nomor ruas, pecahannya posisi di sepanjang ruas itu. fill = isi tiap ruas, 0 sampai 1.
 */
export function litMaterial(fill: { value: number[] }, glow: { value: number }) {
  const m = create();
  m.customProgramCacheKey = () => "lit";
  m.onBeforeCompile = (shader) => {
    patch(shader);
    Object.assign(shader.uniforms, { uFill: fill, uGlow: glow });
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", `#include <common>\nattribute float tag;\nuniform float uFill[${fill.value.length}];\nvarying float vLit;\nvarying float vTip;`)
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nfloat along = fract(tag);\nvTip = step(0.94, along);\nvLit = smoothstep(along, along + 0.1, uFill[int(floor(tag))] * 1.1);");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform float uGlow;\nvarying float vLit;\nvarying float vTip;")
      .replace("vec3 toEye =", `float lit = vLit * uGlow;
bool groove = mi == ${names.indexOf("groove")};
// Alur dan ujungnya (pecahan tag di atas 0.94) menyala penuh, keramik di sekitarnya ikut hangat.
float full = groove ? 1.0 : vTip * 0.96;
diffuseColor.rgb *= 1.0 - lit * full;
vec3 heat = groove && vTip > 0.5 ? vec3(1.0, 0.5, 0.2) : vec3(1.0, 0.09, 0.012);
totalEmissiveRadiance += heat * max(full, 0.09) * lit;
vec3 toEye =`);
  };
  return m;
}

export function Solid({ geometry, ...props }: ThreeElements["mesh"] & { geometry: BufferGeometry }) {
  return <mesh castShadow receiveShadow geometry={geometry} material={solidMaterial} {...props} />;
}
