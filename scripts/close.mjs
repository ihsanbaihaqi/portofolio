/** Screenshot jarak dekat objek 3D. Perlu `npm run dev`. Pakai: node scripts/close.mjs <folder> */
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
];
const browser = await chromium.launch({ args: ["--enable-gpu", "--ignore-gpu-blocklist"] });
// Satu per satu: terlalu banyak adegan sekaligus membuat benda belum selesai muncul saat difoto.
for (const id of new Set(shots.map((s) => s[1]))) {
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
  await page.close();
}
await browser.close();
