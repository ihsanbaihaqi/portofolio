import { useFrame } from "@react-three/fiber";
import { useMemo } from "react";
import {
  BufferGeometry, CanvasTexture, DoubleSide, Float32BufferAttribute, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry,
  RepeatWrapping, ShaderMaterial, Sphere, SRGBColorSpace, Vector3,
} from "three";
import { travel } from "@/lib/travel";
import { LOW } from "./device";
import { TONE_GLSL, toneUniforms } from "./surface";

/*
 * Satu kain batik kawung besar. Sisi kirinya terurai: kainnya hilang sedikit demi sedikit dan kelopaknya
 * diteruskan oleh titik cahaya. Kain dan titik memakai fungsi gelombang yang sama, jadi selalu menempel.
 * Titik nol di tengah tepi atas.
 */
export const CLOTH = { w: 6.8, h: 4.8 };
/** Lebar satu motif kawung. */
const CELL = 1.2;
/** Letak batas urai, sebagai bagian dari lebar kain dihitung dari kiri. */
const EDGE = 0.36;
const TILT = Math.PI / 4;

const WAVE_GLSL = /* glsl */ `
uniform float uTime;
vec3 cloth(vec2 at) {
  float hang = 1.0 - at.y;
  float free = 1.0 - at.x;
  float z = sin(at.x * 21.0 + hang * 1.1) * 0.21 * (0.45 + 0.55 * hang) + sin(at.x * 8.0 + 1.0) * 0.16;
  z += free * free * 0.35 * hang;
  z += hang * (sin(uTime * 0.95 + at.x * 7.0 - hang * 1.6) * 0.1 + sin(uTime * 0.55 + at.x * 3.0) * 0.09);
  float x = (at.x - 0.5) * ${CLOTH.w.toFixed(2)} + hang * sin(uTime * 0.7 + at.x * 2.0) * 0.05;
  return vec3(x, -hang * ${CLOTH.h.toFixed(2)} + sin(at.x * 21.0) * 0.05 * hang, z);
}`;

const clock = { value: 0 };
const pixels = { value: 900 };
function setClock(dt: number, height: number) {
  clock.value += dt;
  pixels.value = height;
}

/** Satu motif: empat kelopak lonjong bertemu di tengah, berisi satu biji, dengan bunga kecil di sela. */
function drawKawung(ctx: CanvasRenderingContext2D, s: number) {
  ctx.fillStyle = "#0D1220";
  ctx.fillRect(0, 0, s, s);
  ctx.translate(s / 2, s / 2);
  const oval = (rx: number, ry: number, color: string, line = 0) => {
    ctx.beginPath();
    ctx.ellipse(s * 0.35, 0, s * rx, s * ry, 0, 0, Math.PI * 2);
    if (line) {
      ctx.strokeStyle = color;
      ctx.lineWidth = s * line;
      ctx.stroke();
    } else {
      ctx.fillStyle = color;
      ctx.fill();
    }
  };
  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.rotate(TILT + (i * Math.PI) / 2);
    oval(0.3, 0.185, "#3A1B12");
    oval(0.285, 0.17, "#F2DCC4", 0.026);
    oval(0.135, 0.04, "#F2DCC4");
    ctx.restore();
  }
  ctx.fillStyle = "#D9763F";
  for (const [x, y] of [[0, 0], [0.5, 0], [-0.5, 0], [0, 0.5], [0, -0.5]]) {
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.beginPath();
      ctx.arc((x + Math.cos(a) * 0.05) * s, (y + Math.sin(a) * 0.05) * s, s * 0.021, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function clothMaterial() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = LOW ? 256 : 512;
  const ctx = canvas.getContext("2d");
  if (ctx) drawKawung(ctx, canvas.width);
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 8;
  map.wrapS = map.wrapT = RepeatWrapping;
  map.repeat.set(CLOTH.w / CELL, CLOTH.h / CELL);
  const m = new MeshStandardMaterial({ map, roughness: 0.52, side: DoubleSide });
  m.customProgramCacheKey = () => "batik";
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, toneUniforms, { uTime: clock });
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", `#include <common>\nvarying vec2 vAt;\nvarying float vFold;\n${WAVE_GLSL}`)
      .replace("#include <beginnormal_vertex>", `
vAt = uv;
vec3 here = cloth(uv);
vFold = smoothstep(-0.32, 0.42, here.z);
vec3 objectNormal = normalize(cross(cloth(uv + vec2(0.004, 0.0)) - here, cloth(uv + vec2(0.0, 0.004)) - here));`)
      .replace("#include <begin_vertex>", "vec3 transformed = here;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>
varying vec2 vAt;
varying float vFold;
${TONE_GLSL}
float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
float soft(vec2 p) {
  vec2 i = floor(p);
  vec2 f = smoothstep(0.0, 1.0, fract(p));
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}`)
      .replace("#include <map_fragment>", `
vec2 size = vec2(${CLOTH.w.toFixed(2)}, ${CLOTH.h.toFixed(2)});
vec2 p = vAt * size;
vec4 tile = texture2D(map, vMapUv);
// Pinggiran: garis tembaga, deret tumpal, lalu tepi polos.
float low = p.y;
float side = size.x - p.x;
float rim = min(low, min(side, size.y - p.y));
vec3 hem = vec3(0.006, 0.009, 0.018);
if (low < 0.62) {
  tile.rgb = hem;
  float saw = abs(fract(p.x / 0.3) - 0.5) * 2.0;
  if (low > 0.14 && low < 0.14 + 0.34 * (1.0 - saw)) tile.rgb = vec3(0.62, 0.17, 0.05);
  if (low > 0.55) tile.rgb = vec3(0.82, 0.62, 0.45);
}
if (rim < 0.1) tile.rgb = rim > 0.06 ? vec3(0.62, 0.17, 0.05) : hem;
diffuseColor *= tile;
diffuseColor.rgb *= 0.5 + 0.75 * vFold;
// Kain terurai menjadi bulatan yang makin kecil ke kiri, seperti cetakan raster.
float left = vAt.x - ${EDGE.toFixed(2)} + (soft(p * 1.3) - 0.5) * 0.09;
float keep = smoothstep(-0.09, 0.07, left) * 0.76;
if (length(fract(p / 0.085) - 0.5) > keep) discard;
float ember = 1.0 - smoothstep(-0.06, 0.09, left);`)
      .replace("#include <emissivemap_fragment>", `
float bright = smoothstep(0.05, 0.4, tile.r);
totalEmissiveRadiance += vec3(1.0, 0.12, 0.015) * ember * (0.1 + bright * 0.9);
diffuseColor.rgb *= 1.0 - ember * 0.6;
vec3 toEye = normalize(vViewPosition);
totalEmissiveRadiance += vec3(0.33, 0.58, 1.0) * pow(1.0 - abs(dot(normal, toEye)), 3.0) * 0.25;
totalEmissiveRadiance += vec3(1.0, 0.25, 0.05) * edgeGlow() * 1.2;`);
  };
  return m;
}

const random = (i: number) => {
  const v = Math.sin(i * 127.1 + 11.7) * 43758.5453;
  return v - Math.floor(v);
};

/** Titik cahaya berjajar di garis kelopak dan bijinya, dari sisi kain yang terurai sampai lepas ke udara. */
function dotGeometry() {
  const at: number[] = [];
  const seed: number[] = [];
  let n = 0;
  const put = (x: number, y: number) => {
    n++;
    const u = x / CLOTH.w;
    const v = y / CLOTH.h;
    if (u > EDGE + 0.1 || v < 0.02 || v > 0.99) return;
    // Dekat kain rapat, di ujung tinggal sedikit.
    if (random(n) > 0.22 + 1.5 * (u / EDGE)) return;
    at.push(u, v, 0);
    seed.push(random(n + 0.31), random(n + 0.57), random(n + 0.83));
  };
  const rings: [rx: number, ry: number, count: number][] = LOW ? [[0.28, 0.165, 15], [0.1, 0, 3]] : [[0.285, 0.17, 24], [0.2, 0.095, 13], [0.1, 0.02, 5]];
  for (let row = 0; row < CLOTH.h / CELL; row++) {
    for (let col = 0; col < (CLOTH.w * EDGE) / CELL + 0.5; col++) {
      for (let i = 0; i < 4; i++) {
        const turn = TILT + (i * Math.PI) / 2;
        for (const [rx, ry, count] of rings) {
          for (let d = 0; d < count; d++) {
            const a = (d / count) * Math.PI * 2;
            const lx = 0.35 + Math.cos(a) * rx;
            const ly = Math.sin(a) * ry;
            put((col + 0.5 + lx * Math.cos(turn) - ly * Math.sin(turn)) * CELL, (row + 0.5 + lx * Math.sin(turn) + ly * Math.cos(turn)) * CELL);
          }
        }
      }
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(at, 3));
  g.setAttribute("seed", new Float32BufferAttribute(seed, 3));
  g.boundingSphere = new Sphere(new Vector3(-CLOTH.w / 4, -CLOTH.h / 2, 0), CLOTH.w);
  return g;
}

function dotMaterial() {
  return new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    uniforms: { ...toneUniforms, uTime: clock, uPixels: pixels },
    vertexShader: /* glsl */ `
      attribute vec3 seed;
      varying float vPower;
      uniform float uPixels;
      ${WAVE_GLSL}
      void main() {
        vec2 at = position.xy;
        float away = 1.0 - smoothstep(-0.02, ${(EDGE * 0.6).toFixed(3)}, at.x);
        vec3 p = cloth(at) + vec3(0.0, 0.0, 0.03);
        float t = uTime * (0.25 + seed.y * 0.3) + seed.x * 6.28;
        // Makin jauh dari kain, makin lepas dari motifnya.
        p += away * away * vec3(-0.75 * seed.x, (seed.y - 0.35) * 1.1, (seed.z - 0.5) * 1.6);
        p += (0.012 + away * 0.13) * vec3(sin(t), cos(t * 1.3), sin(t * 0.7));
        float beat = 0.5 + 0.5 * sin(uTime * 1.3 - at.x * 26.0 + seed.z * 2.0);
        vPower = 0.7 + 0.3 * beat;
        vec4 eye = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * eye;
        float size = (${LOW ? "0.085" : "0.06"}) * (0.75 + seed.z * 0.5) * (1.0 + away * 0.35 * seed.x) * (0.9 + beat * 0.2);
        gl_PointSize = size * 2.0 * projectionMatrix[1][1] * uPixels * 0.5 / gl_Position.w;
      }`,
    fragmentShader: /* glsl */ `
      varying float vPower;
      ${TONE_GLSL}
      void main() {
        float r = length(gl_PointCoord - 0.5) * 2.0;
        float core = 1.0 - smoothstep(0.4, 0.52, r);
        float halo = pow(max(1.0 - r, 0.0), 1.6) * 0.5;
        float dark = darkSide();
        // Di latar terang titiknya oranye pekat, di latar gelap intinya lebih terang.
        vec3 color = mix(vec3(1.0, 0.1, 0.008), vec3(1.0, 0.42, 0.16), core * dark * (1.0 - smoothstep(0.0, 0.4, r)));
        gl_FragColor = vec4(color, max(core, halo) * vPower);
        #include <colorspace_fragment>
      }`,
  });
}

const unseen = new MeshBasicMaterial({ colorWrite: false, depthWrite: false });

export function Batik({ station }: { station: number }) {
  const { sheet, sheetMaterial, dots, dotsMaterial, shade } = useMemo(() => {
    const g = new PlaneGeometry(1, 1, LOW ? 44 : 84, LOW ? 12 : 26);
    g.boundingSphere = new Sphere(new Vector3(0, -CLOTH.h / 2, 0), CLOTH.w);
    // Pengganti untuk bayangan: hanya bagian kain yang masih utuh.
    const wide = CLOTH.w * (1 - EDGE);
    const s = new PlaneGeometry(wide, CLOTH.h).translate((CLOTH.w - wide) / 2, -CLOTH.h / 2, 0);
    return { sheet: g, sheetMaterial: clothMaterial(), dots: dotGeometry(), dotsMaterial: dotMaterial(), shade: s };
  }, []);
  useFrame(({ gl }, dt) => {
    if (Math.abs(travel.current - station) < 1) setClock(travel.reduced ? 0 : Math.min(dt, 0.05), gl.domElement.height);
  });
  return (
    <>
      <mesh geometry={sheet} material={sheetMaterial} />
      <points geometry={dots} material={dotsMaterial} renderOrder={3} />
      {!LOW && <mesh geometry={shade} material={unseen} castShadow />}
    </>
  );
}
