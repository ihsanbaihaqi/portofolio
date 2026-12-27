import type { ThreeElements } from "@react-three/fiber";
import { useMemo } from "react";
import { type BufferGeometry, CanvasTexture, MeshStandardMaterial, SRGBColorSpace } from "three";
import { LOW } from "./kit";

/** Satu material matte untuk semua objek clay. Warnanya ada di geometri. */
export const clayMaterial = new MeshStandardMaterial({ vertexColors: true, roughness: 0.7 });

export function Clay({ geometry, ...props }: ThreeElements["mesh"] & { geometry: BufferGeometry }) {
  return <mesh castShadow receiveShadow geometry={geometry} material={clayMaterial} {...props} />;
}

/** [x, z, lebar, dalam, putaran, pekat]. Bulat kalau putaran = "o". */
export type Blob = [x: number, z: number, w: number, d: number, turn?: number | "o", strength?: number];

/**
 * Bayangan kontak di bawah objek, digambar di kode. Satu bidang untuk seluruh permukaan,
 * dan tetap ada di HP yang bayangan real-time-nya dimatikan.
 */
export function Contact({ blobs, size, ...props }: Omit<ThreeElements["mesh"], "args"> & { blobs: Blob[]; size: [number, number] }) {
  const [w, d] = size;
  const texture = useMemo(() => {
    const k = (LOW ? 384 : 768) / w;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(w * k);
    canvas.height = Math.round(d * k);
    const ctx = canvas.getContext("2d");
    if (ctx) {
      // shadowBlur dipakai karena Safari tidak mendukung ctx.filter. Bentuk aslinya digambar di luar canvas.
      const off = canvas.width * 2;
      ctx.shadowOffsetX = off;
      for (const [x, z, bw, bd, turn = 0, strength = 1] of blobs) {
        for (const [grow, blur, alpha] of [[0.12, 0.42, 0.34], [0, 0.1, 0.42]]) {
          ctx.shadowColor = `rgb(12 12 34 / ${alpha * strength})`;
          ctx.shadowBlur = blur * k;
          ctx.setTransform(1, 0, 0, 1, (x + w / 2) * k - off, (z + d / 2) * k);
          if (turn !== "o") ctx.rotate(-turn);
          const pw = (bw + grow) * k;
          const pd = (bd + grow) * k;
          ctx.beginPath();
          if (turn === "o") ctx.ellipse(0, 0, pw / 2, pd / 2, 0, 0, Math.PI * 2);
          else ctx.roundRect(-pw / 2, -pd / 2, pw, pd, 0.12 * k);
          ctx.fill();
        }
      }
    }
    const t = new CanvasTexture(canvas);
    t.colorSpace = SRGBColorSpace;
    return t;
  }, [blobs, w, d]);
  return (
    <mesh rotation-x={-Math.PI / 2} renderOrder={1} {...props}>
      <planeGeometry args={size} />
      <meshBasicMaterial map={texture} transparent depthWrite={false} toneMapped={false} polygonOffset polygonOffsetFactor={-2} />
    </mesh>
  );
}
