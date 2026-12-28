/** Screenshot jarak dekat objek 3D. Perlu `npm run dev`. Pakai: node scripts/close.mjs <folder> [url] [id,id,...] */
import { mkdirSync } from "node:fs";
import { chromium } from "playwright";

const [out = "shots", url = "http://localhost:3000"] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const S = 22;
const shots = [
  ["robot", "pembuka", { at: [0, 3.6, 0], distance: 17, azimuth: 0, elevation: 0.08 }],
  ["robot-wajah", "pembuka", { at: [0.1, 5.3, 0], distance: 10.5, azimuth: 0.2, elevation: 0.12 }],
  ["robot-badan", "pembuka", { at: [0.1, 2.6, 0], distance: 9.5, azimuth: -0.25, elevation: 0.16 }],
  ["robot-tunjuk", "pembuka", { at: [-3.2, 3.5, 0.6], distance: 7, azimuth: -0.1, elevation: 0.05 }],
  ["landasan", "pembuka", { at: [0.1, 0.2, 0], distance: 11, azimuth: 0, elevation: 0.4 }],
  ["robot-tangan", "pembuka", { at: [3.2, 4.3, 0.6], distance: 7, azimuth: 0.1, elevation: 0.05 }],
  ["robot-belakang", "pembuka", { at: [0.1, 4, 0], distance: 17, azimuth: 2.6, elevation: 0.2 }],
  ["klinik", "klinik-mediva", { at: [S + 0.3, 1.9, 0], distance: 20, azimuth: -0.1, elevation: 0.2 }],
  ["klinik-dalam", "klinik-mediva", { at: [S + 0.95, 1.6, -1], distance: 11.5, azimuth: 0, elevation: 0.16 }],
  ["klinik-buku", "klinik-mediva", { at: [S + 4.6, 1.3, 2.6], distance: 4.6, azimuth: -0.05, elevation: 0.12 }],
  ["klinik-buku-samping", "klinik-mediva", { at: [S + 4.6, 1.3, 2.4], distance: 6, azimuth: -0.95, elevation: 0.25 }],
  ["klinik-robot", "klinik-mediva", { at: [S + 4.6, 2, 1.3], distance: 8.5, azimuth: -0.05, elevation: 0.12 }],
  ["gamelab-kain", "gamelab", { at: [2 * S + 0.6, 4.6, -1.3], distance: 13, azimuth: 0.1, elevation: 0.05 }],
  ["gamelab-urai", "gamelab", { at: [2 * S - 0.6, 4.8, -1.3], distance: 7, azimuth: 0.1, elevation: 0.05 }],
  ["gamelab-tangan", "gamelab", { at: [2 * S - 1.7, 3.5, 0.4], distance: 6, azimuth: 0.1, elevation: 0.08 }],
  ["gamelab-laptop", "gamelab", { at: [2 * S + 1.9, 1.1, 1], distance: 13, azimuth: 0.1, elevation: 0.2 }],
  ["skripsi-pohon", "skripsi", { at: [3 * S - 0.2, 3.4, -0.8], distance: 15, azimuth: -0.06, elevation: 0.07 }],
  ["skripsi-simpul", "skripsi", { at: [3 * S - 0.8, 2.9, -0.6], distance: 6.5, azimuth: -0.2, elevation: 0.12 }],
  ["skripsi-daun", "skripsi", { at: [3 * S - 1.4, 5.2, -0.8], distance: 6.5, azimuth: 0.1, elevation: 0.05 }],
  ["skripsi-robot", "skripsi", { at: [3 * S + 3.2, 2.5, 1.1], distance: 8.5, azimuth: -0.06, elevation: 0.08 }],
  ["pilah-arcade", "pilah-yuk", { at: [4 * S + 2.6, 3.4, -0.6], distance: 14, azimuth: -0.3, elevation: 0.12 }],
  ["pilah-tempat-sampah", "pilah-yuk", { at: [4 * S - 1.3, 1.2, 1.3], distance: 11, azimuth: -0.15, elevation: 0.3 }],
  ["pilah-robot", "pilah-yuk", { at: [4 * S - 2.5, 4, 0], distance: 10, azimuth: -0.2, elevation: 0.15 }],
  ["proyek-lain-perangkat", "proyek-lain", { at: [5 * S, 3.2, 0.6], distance: 19, azimuth: 0, elevation: 0.09 }],
  ["proyek-lain-robot", "proyek-lain", { at: [5 * S, 4.3, 0], distance: 11, azimuth: 0.15, elevation: 0.05 }],
  ["kontak-robot", "kontak", { at: [6 * S + 2.4, 3, 0.4], distance: 12, azimuth: 0.2, elevation: 0.1 }],
  ["kontak-ujung-pita", "kontak", { at: [6 * S + 0.4, 3, 0.8], distance: 7, azimuth: 0.2, elevation: 0.1 }],
];
const only = process.argv[4]?.split(",");
const browser = await chromium.launch({ args: ["--enable-gpu", "--ignore-gpu-blocklist"] });
// Satu per satu: terlalu banyak adegan sekaligus membuat benda belum selesai muncul saat difoto.
for (const id of only ?? new Set(shots.map((s) => s[1]))) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 750 } });
  page.on("pageerror", (e) => console.log("pageerror", e.message));
  await page.goto(`${url}/#${id}`);
  await page.waitForFunction(() => window.__render, null, { timeout: 30000 });
  // Di Skripsi jalurnya perlu waktu sampai ke daun.
  await page.waitForTimeout(id === "skripsi" ? 5000 : 2200);
  await page.addStyleTag({ content: "main,header,nav{visibility:hidden}:root{--stage-h:100svh!important}.journey{--open:1!important}.journey-canvas{mask:none!important}" });
  for (const [name, station, close] of shots) {
    if (station !== id) continue;
    await page.evaluate((c) => { window.__close = c; }, close);
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${out}/${name}.png` });
  }
  await page.close();
}
await browser.close();
