import type { ThreeElements } from "@react-three/fiber";
import { useMemo } from "react";
import { setFont } from "@/lib/font";
import { C } from "./kit";
import { useCanvasTexture } from "./screen";

type Props = Omit<ThreeElements["mesh"], "args"> & { text: string; size: [number, number]; bg?: string; fg?: string };

/** Bidang bertulisan Archivo, untuk ditempel pada papan yang sudah dimodelkan. */
export function SignFace({ text, size, bg = C.cream, fg = C.navy, ...props }: Props) {
  const [w, h] = size;
  const draw = useMemo(
    () => (ctx: CanvasRenderingContext2D, cw: number, ch: number) => {
      let px = ch * 0.62;
      setFont(ctx, 800, px);
      const wide = ctx.measureText(text).width;
      if (wide > cw * 0.88) setFont(ctx, 800, (px *= (cw * 0.88) / wide));
      ctx.fillStyle = fg;
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      ctx.fillText(text, cw / 2, ch / 2 + px * 0.35);
    },
    [text, fg],
  );
  const texture = useCanvasTexture(512, Math.round((512 * h) / w), bg, draw);
  return (
    <mesh receiveShadow {...props}>
      <planeGeometry args={size} />
      <meshStandardMaterial map={texture} roughness={0.75} />
    </mesh>
  );
}
