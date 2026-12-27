/** Nama keluarga font Plus Jakarta Sans hasil next/font, untuk dipakai di canvas. */
export const fontFamily = () =>
  getComputedStyle(document.documentElement).getPropertyValue("--font-jakarta").trim() || "sans-serif";

let ready: Promise<unknown> | null = null;

/**
 * Selesai saat Plus Jakarta Sans benar-benar siap dipakai canvas. Canvas tidak menggambar ulang
 * sendiri ketika font datang terlambat, jadi semua teks 3D harus menunggu ini.
 * Kalau font gagal dimuat, teks tetap digambar dengan font cadangan.
 */
export function fontReady() {
  ready ??= Promise.all([
    document.fonts.load(`700 32px ${fontFamily()}`),
    document.fonts.load(`600 32px ${fontFamily()}`),
  ]).catch(() => undefined);
  return ready;
}

/** Memasang font judul: ukuran dalam piksel canvas. */
export function setFont(ctx: CanvasRenderingContext2D, weight: number, size: number) {
  ctx.font = `${weight} ${size}px ${fontFamily()}`;
}
