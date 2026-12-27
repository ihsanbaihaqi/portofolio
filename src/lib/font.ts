/** Nama keluarga font Archivo hasil next/font, untuk dipakai di canvas. */
export const fontFamily = () =>
  getComputedStyle(document.documentElement).getPropertyValue("--font-archivo").trim() || "sans-serif";

let ready: Promise<unknown> | null = null;

/**
 * Selesai saat Archivo benar-benar siap dipakai canvas. Canvas tidak menggambar ulang
 * sendiri ketika font datang terlambat, jadi semua teks 3D harus menunggu ini.
 * Kalau font gagal dimuat, teks tetap digambar dengan font cadangan.
 */
export function fontReady() {
  ready ??= Promise.all([
    document.fonts.load(`800 32px ${fontFamily()}`),
    document.fonts.load(`600 32px ${fontFamily()}`),
  ]).catch(() => undefined);
  return ready;
}

/** Memasang font judul: bobot tebal, lebar 125%. */
export function setFont(ctx: CanvasRenderingContext2D, weight: number, size: number) {
  ctx.font = `${weight} expanded ${size}px ${fontFamily()}`;
}
