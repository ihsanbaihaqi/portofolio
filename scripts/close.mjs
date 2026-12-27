/** Screenshot jarak dekat objek 3D. Perlu `npm run dev`. Pakai: node scripts/close.mjs <folder> */
import { mkdirSync } from "node:fs";
import { chromium } from "playwright";

const [out = "shots", url = "http://localhost:3000"] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const S = 22;
const shots = [
  ["bus-samping", "pembuka", { at: [2.1, 0.9, 2.6], distance: 8.5, azimuth: -0.25, elevation: 0.22 }],
  ["bus-hidung", "pembuka", { at: [2.6, 0.9, 2.6], distance: 8.5, azimuth: 0.95, elevation: 0.25 }],
  ["bus-malam", "skripsi", { at: [3 * S + 2.3, 0.9, 2.6], distance: 9.5, azimuth: 0.35, elevation: 0.3 }],
  ["gamelab", "gamelab", { at: [2 * S, 1.6, -0.5], distance: 21, azimuth: -0.28, elevation: 0.34 }],
  ["gamelab-toko", "gamelab", { at: [2 * S + 0.5, 1.9, -1.4], distance: 11.5, azimuth: -0.15, elevation: 0.26 }],
  ["gamelab-pantai", "gamelab", { at: [2 * S - 2.4, 0.9, 0.8], distance: 11, azimuth: -0.35, elevation: 0.45 }],
  ["skripsi", "skripsi", { at: [3 * S, 1.6, -0.5], distance: 21, azimuth: -0.28, elevation: 0.34 }],
  ["skripsi-pohon", "skripsi", { at: [3 * S + 1.4, 2.5, -1.5], distance: 12, azimuth: -0.15, elevation: 0.24 }],
  ["meja", "pembuka", { at: [0, 1.7, -0.6], distance: 21, azimuth: -0.28, elevation: 0.42 }],
  ["meja-kanan", "pembuka", { at: [2.4, 1.9, -1], distance: 11, azimuth: -0.2, elevation: 0.5 }],
  ["klinik", "klinik-mediva", { at: [S, 1.6, -0.5], distance: 21, azimuth: -0.28, elevation: 0.34 }],
  ["klinik-dalam", "klinik-mediva", { at: [S + 1.9, 1.5, -1.4], distance: 11.5, azimuth: 0, elevation: 0.26 }],
];
const browser = await chromium.launch({ args: ["--enable-gpu", "--ignore-gpu-blocklist"] });
await Promise.all(["pembuka", "klinik-mediva", "gamelab", "skripsi"].map(async (id) => {
  const page = await browser.newPage({ viewport: { width: 1200, height: 750 } });
  page.on("pageerror", (e) => console.log("pageerror", e.message));
  await page.goto(`${url}/#${id}`);
  await page.waitForFunction(() => window.__render, null, { timeout: 30000 });
  await page.waitForTimeout(2200);
  await page.addStyleTag({ content: "main,header,nav{visibility:hidden}:root{--stage-h:100svh!important}.journey{--open:1!important}.journey-canvas{mask:none!important}" });
  for (const [name, station, close] of shots) {
    if (station !== id) continue;
    await page.evaluate((c) => { window.__close = c; }, close);
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${out}/${name}.png` });
  }
}));
await browser.close();
