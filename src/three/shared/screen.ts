import { useEffect, useMemo } from "react";
import { CanvasTexture, SRGBColorSpace, TextureLoader, type Texture } from "three";
import { imageSize, type ProjectImage } from "@/data/portfolio";
import { fontReady, setFont } from "@/lib/font";
import { LOW } from "./kit";

const isDev = process.env.NODE_ENV === "development";

/**
 * Tekstur dari canvas. Latar digambar langsung, teksnya menyusul begitu Archivo siap,
 * jadi font cadangan tidak pernah sempat terlihat.
 */
export function useCanvasTexture(
  width: number,
  height: number,
  bg: string,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
): Texture {
  const { texture, ctx } = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const c = canvas.getContext("2d");
    const t = new CanvasTexture(canvas);
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = 8;
    if (c) {
      c.fillStyle = bg;
      c.fillRect(0, 0, width, height);
    }
    return { texture: t, ctx: c };
  }, [width, height, bg]);

  useEffect(() => {
    let alive = true;
    fontReady().then(() => {
      if (!alive || !ctx) return;
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);
      draw(ctx, width, height);
      texture.needsUpdate = true;
    });
    return () => {
      alive = false;
    };
  }, [texture, ctx, bg, width, height, draw]);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

function drawName(ctx: CanvasRenderingContext2D, image: ProjectImage, fg: string, w: number, h: number) {
  const unit = Math.min(w, h * 1.2) / 100;
  const pad = unit * 8;
  ctx.fillStyle = fg;

  // Rel kecil di bagian bawah, menyambung dengan tema perjalanan.
  const railY = h - unit * 16;
  for (let x = unit; x < w; x += unit * 5) ctx.fillRect(x, railY, unit * 1.2, unit * 7);
  ctx.fillRect(0, railY + unit * 1.2, w, unit);
  ctx.fillRect(0, railY + unit * 4.8, w, unit);

  let size = unit * 16;
  const words = image.name.split(" ");
  setFont(ctx, 800, size);
  const widest = Math.max(...words.map((word) => ctx.measureText(word).width));
  if (widest > w - pad * 2) {
    size *= (w - pad * 2) / widest;
    setFont(ctx, 800, size);
  }
  const lines: string[] = [];
  for (const word of words) {
    const joined = lines.length ? `${lines[lines.length - 1]} ${word}` : word;
    if (lines.length && ctx.measureText(joined).width <= w - pad * 2) lines[lines.length - 1] = joined;
    else lines.push(word);
  }
  lines.forEach((line, i) => ctx.fillText(line, pad, pad + size * (0.85 + i * 1.05)));

  if (isDev && image.file) {
    const need = imageSize[image.device];
    setFont(ctx, 600, unit * 4);
    ctx.fillText(image.file, pad, railY - unit * 10);
    ctx.fillText(`${need.width} x ${need.height}`, pad, railY - unit * 4.5);
  }
}

/** Tekstur layar perangkat: gambar dari src, atau nama proyek selama src masih null. */
export function useScreenTexture(image: ProjectImage, bg: string, fg: string): Texture {
  const { width, height } = imageSize[image.device];
  const k = (LOW ? 640 : 1280) / Math.max(width, height);
  const draw = useMemo(
    () => (ctx: CanvasRenderingContext2D, w: number, h: number) => drawName(ctx, image, fg, w, h),
    [image, fg],
  );
  const name = useCanvasTexture(Math.round(width * k), Math.round(height * k), bg, draw);
  const photo = useMemo(() => {
    if (!image.src) return null;
    const t = new TextureLoader().load(image.src);
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, [image.src]);
  useEffect(() => () => photo?.dispose(), [photo]);
  return photo ?? name;
}
