import { useEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import { CanvasTexture, SRGBColorSpace, TextureLoader, type Texture } from "three";
import { imageSize, type ProjectImage } from "@/data/portfolio";

const isDev = process.env.NODE_ENV === "development";

function drawPlaceholder(canvas: HTMLCanvasElement, image: ProjectImage, bg: string, fg: string) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const { width: w, height: h } = canvas;
  const unit = Math.min(w, h * 1.2) / 100;
  const family = getComputedStyle(document.documentElement).getPropertyValue("--font-archivo") || "sans-serif";
  const pad = unit * 8;

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Rel kecil di bagian bawah, menyambung dengan tema perjalanan.
  ctx.fillStyle = fg;
  const railY = h - unit * 14;
  for (let x = 0; x < w; x += unit * 5) ctx.fillRect(x, railY, unit * 1.2, unit * 6);
  ctx.fillRect(0, railY + unit, w, unit * 0.9);
  ctx.fillRect(0, railY + unit * 4, w, unit * 0.9);

  if ("fontStretch" in ctx) ctx.fontStretch = "expanded";
  ctx.textBaseline = "alphabetic";
  let size = unit * 15;
  const words = image.name.split(" ");
  const setFont = () => (ctx.font = `800 ${size}px ${family}`);
  setFont();
  const widest = Math.max(...words.map((word) => ctx.measureText(word).width));
  if (widest > w - pad * 2) {
    size *= (w - pad * 2) / widest;
    setFont();
  }
  const lines: string[] = [];
  for (const word of words) {
    const joined = lines.length ? `${lines[lines.length - 1]} ${word}` : word;
    if (lines.length && ctx.measureText(joined).width <= w - pad * 2) lines[lines.length - 1] = joined;
    else lines.push(word);
  }
  lines.forEach((line, i) => ctx.fillText(line, pad, pad + size * (0.85 + i * 1.05)));

  if (isDev) {
    const need = imageSize[image.device];
    ctx.font = `600 ${unit * 4.2}px ${family}`;
    ctx.fillText(image.file, pad, railY - unit * 11);
    ctx.fillText(`${need.width} x ${need.height}`, pad, railY - unit * 5);
  }
}

/** Tekstur layar perangkat: gambar dari src, atau nama proyek selama src masih null. */
export function useScreenTexture(image: ProjectImage, bg: string, fg: string): Texture {
  const invalidate = useThree((s) => s.invalidate);
  const texture = useMemo(() => {
    if (image.src) {
      const t = new TextureLoader().load(image.src, () => invalidate());
      t.colorSpace = SRGBColorSpace;
      return t;
    }
    const { width, height } = imageSize[image.device];
    const k = 1024 / Math.max(width, height);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(width * k);
    canvas.height = Math.round(height * k);
    drawPlaceholder(canvas, image, bg, fg);
    const t = new CanvasTexture(canvas);
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }, [image, bg, fg, invalidate]);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}
