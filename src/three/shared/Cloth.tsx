import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import { CanvasTexture, Color, DoubleSide, type InstancedMesh, Matrix4, MeshStandardMaterial, PlaneGeometry, SRGBColorSpace, Vector3 } from "three";
import { travel } from "@/lib/travel";
import { C, LOW } from "./kit";

/** Motif kawung: empat kelopak lonjong bertemu di tengah tiap kotak, dengan tumpal di tepi bawah. */
function drawKawung(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = C.navy;
  ctx.fillRect(0, 0, w, h);
  const cell = w / 4;
  const border = cell * 0.9;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, w, h - border);
  ctx.clip();
  for (let y = 0; y < h / cell; y++) {
    for (let x = 0; x < 4; x++) {
      ctx.save();
      ctx.translate((x + 0.5) * cell, (y + 0.5) * cell);
      for (let i = 0; i < 4; i++) {
        ctx.save();
        ctx.rotate(Math.PI / 4 + (i * Math.PI) / 2);
        ctx.fillStyle = C.cream;
        ctx.beginPath();
        ctx.ellipse(cell * 0.35, 0, cell * 0.29, cell * 0.175, 0, 0, Math.PI * 2);
        ctx.fill();
        // Biji di dalam kelopak.
        ctx.fillStyle = C.maroon;
        ctx.beginPath();
        ctx.ellipse(cell * 0.35, 0, cell * 0.15, cell * 0.045, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = C.orange;
      for (const [dx, dy] of [[0, 0], [0.5, 0], [0, 0.5]]) {
        ctx.beginPath();
        ctx.arc(dx * cell, dy * cell, cell * 0.055, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }
  ctx.restore();
  ctx.fillStyle = C.maroon;
  ctx.fillRect(0, h - border, w, border);
  ctx.fillStyle = C.sun;
  ctx.fillRect(0, h - border, w, cell * 0.07);
  for (let x = 0; x < 8; x++) {
    ctx.beginPath();
    ctx.moveTo((x * cell) / 2, h);
    ctx.lineTo(((x + 0.5) * cell) / 2, h - border * 0.74);
    ctx.lineTo(((x + 1) * cell) / 2, h);
    ctx.fill();
  }
}

const sway = { value: 0 };
const setSway = (t: number) => {
  sway.value = t;
};

/** Bagian atas kain diam, makin ke bawah makin bergoyang. */
function clothMaterial(map: CanvasTexture) {
  const m = new MeshStandardMaterial({ map, roughness: 0.85, side: DoubleSide });
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uSway = sway;
    shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\nuniform float uSway;").replace(
      "#include <begin_vertex>",
      `#include <begin_vertex>
      float hang = pow(1.0 - uv.y, 1.4);
      float phase = instanceMatrix[3].x * 1.7;
      transformed.z += hang * (sin(uSway * 1.1 + phase + position.x * 2.4) * 0.075 + sin(uSway * 0.63 + phase) * 0.06);
      transformed.x += hang * sin(uSway * 0.8 + phase) * 0.03;`,
    );
  };
  return m;
}

export type Hanging = { at: [number, number, number]; turn?: number; size: [number, number]; tint?: string };

/** Kain kawung yang digantung dari tepi atasnya. Semua lembar satu draw call. */
export function Cloths({ items }: { items: Hanging[] }) {
  const ref = useRef<InstancedMesh>(null);
  const { geometry, material } = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = LOW ? 256 : 512;
    canvas.height = canvas.width * 1.5;
    const ctx = canvas.getContext("2d");
    if (ctx) drawKawung(ctx, canvas.width, canvas.height);
    const map = new CanvasTexture(canvas);
    map.colorSpace = SRGBColorSpace;
    map.anisotropy = 8;
    // Lipatan lembut, supaya kain tidak tampak seperti papan.
    const g = new PlaneGeometry(1, 1, LOW ? 12 : 20, LOW ? 6 : 10);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getX(i) + 0.5) * Math.PI * 5) * 0.035 * (1.15 - g.attributes.uv.getY(i) * 0.5));
    g.translate(0, -0.5, 0);
    g.computeVertexNormals();
    return { geometry: g, material: clothMaterial(map) };
  }, []);

  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    items.forEach(({ at, turn = 0, size, tint = C.white }, i) => {
      mesh.setMatrixAt(i, new Matrix4().makeRotationY(turn).scale(new Vector3(size[0], size[1], 1)).setPosition(...at));
      mesh.setColorAt(i, new Color(tint));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [items]);

  useFrame(({ clock }) => {
    if (!travel.reduced) setSway(clock.elapsedTime);
  });
  return <instancedMesh ref={ref} args={[geometry, material, items.length]} castShadow receiveShadow />;
}
