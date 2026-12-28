import { useEffect, useMemo, useState } from "react";
import { CanvasTexture, SRGBColorSpace, TextureLoader, type Texture } from "three";
import { imageSize, type ProjectImage, type Tone } from "@/data/portfolio";
import { fontReady, setFont } from "@/lib/font";
import { LOW } from "./kit";

/** Layar terang di panel gelap, layar gelap di panel terang. */
export const SCREEN: Record<Tone, [bg: string, fg: string]> = { light: ["#0B1020", "#F5F7FB"], dark: ["#F4F6FA", "#0B1020"] };

const isDev = process.env.NODE_ENV === "development";

/**
 * Tekstur dari canvas. Latar digambar langsung, teksnya menyusul begitu font siap,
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

  // Pita data di bagian bawah, sama dengan yang menyambungkan semua stasiun.
  const lineY = h - unit * 16;
  ctx.strokeStyle = "#FF5A1F";
  ctx.lineWidth = unit * 3.4;
  ctx.beginPath();
  ctx.moveTo(-unit * 4, lineY + unit * 6);
  ctx.bezierCurveTo(w * 0.3, lineY + unit * 10, w * 0.55, lineY - unit * 9, w + unit * 4, lineY - unit);
  ctx.stroke();

  let size = unit * 16;
  const words = image.name.split(" ");
  setFont(ctx, 700, size);
  const widest = Math.max(...words.map((word) => ctx.measureText(word).width));
  if (widest > w - pad * 2) {
    size *= (w - pad * 2) / widest;
    setFont(ctx, 700, size);
  }
  const lines: string[] = [];
  for (const word of words) {
    const joined = lines.length ? `${lines[lines.length - 1]} ${word}` : word;
    if (lines.length && ctx.measureText(joined).width <= w - pad * 2) lines[lines.length - 1] = joined;
    else lines.push(word);
  }
  // Di HP, nama turun ke bawah kamera depan.
  const top = image.device === "phone" ? unit * 24 : pad;
  lines.forEach((line, i) => ctx.fillText(line, pad, top + size * (0.85 + i * 1.05)));

  if (isDev && image.file) {
    const need = imageSize[image.device];
    setFont(ctx, 600, unit * 4);
    ctx.fillText(image.file, pad, lineY - unit * 10);
    ctx.fillText(`${need.width} x ${need.height}`, pad, lineY - unit * 4.5);
  }
}

/** Tekstur layar perangkat: gambar dari src, atau nama proyek selama gambarnya kosong, belum selesai dimuat, atau tidak ditemukan. */
export function useScreenTexture(image: ProjectImage, bg: string, fg: string): Texture {
  const { width, height } = imageSize[image.device];
  const k = (LOW ? 640 : 1280) / Math.max(width, height);
  const draw = useMemo(
    () => (ctx: CanvasRenderingContext2D, w: number, h: number) => drawName(ctx, image, fg, w, h),
    [image, fg],
  );
  const name = useCanvasTexture(Math.round(width * k), Math.round(height * k), bg, draw);
  const [photo, setPhoto] = useState<Texture | null>(null);
  useEffect(() => {
    if (!image.src) return;
    let alive = true;
    const t = new TextureLoader().load(image.src, () => alive && setPhoto(t));
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = 8;
    return () => {
      alive = false;
      setPhoto(null);
      t.dispose();
    };
  }, [image.src]);
  return photo ?? name;
}
