/**
 * Screenshot tiap stasiun di lebar 360, 768, dan 1440px, plus angka render.
 * Jalankan `npm run dev` dulu, lalu: node scripts/shot.mjs <folder> [url] [id,id,...]
 */
import { mkdirSync } from "node:fs";
import { chromium } from "playwright";

const [out = "shots", url = "http://localhost:3000", only] = process.argv.slice(2);
const ids = only ? only.split(",") : ["pembuka", "klinik-mediva", "gamelab", "skripsi", "pilah-yuk", "proyek-lain", "kontak"];
const sizes = [[360, 740], [768, 1024], [1440, 900]];
mkdirSync(out, { recursive: true });

const browser = await chromium.launch({ args: ["--enable-gpu", "--ignore-gpu-blocklist"] });
await Promise.all(
  sizes.map(async ([width, height]) => {
    const page = await browser.newPage({ viewport: { width, height } });
    page.on("console", (m) => ["error", "warning"].includes(m.type()) && console.log(width, m.type(), m.text().slice(0, 300)));
    page.on("pageerror", (e) => console.log(width, "pageerror", e.message));
    await page.goto(`${url}/#${ids[0]}`);
    await page.waitForFunction(() => window.__render, null, { timeout: 30000 }).catch(() => console.log(width, "3D tidak jalan"));
    for (const id of ids) {
      await page.evaluate((h) => { location.hash = h; }, id);
      await page.waitForTimeout(id === "skripsi" ? 5600 : 1900);
      await page.screenshot({ path: `${out}/${width}-${id}.png` });
      const info = await page.evaluate((h) => {
        const s = document.getElementById(h);
        const title = s.querySelector("h1,h2").getBoundingClientRect();
        const body = s.querySelector("[data-panel-body]");
        const lines = Math.round(title.height / parseFloat(getComputedStyle(s.querySelector("h1,h2")).lineHeight));
        return { ...window.__render, titleTop: Math.round(title.top), titleLeft: Math.round(title.left), lines, overflowY: body.scrollHeight - body.clientHeight, overflowX: body.scrollWidth - body.clientWidth };
      }, id);
      console.log(width, id, JSON.stringify(info));
    }
  }),
);
await browser.close();
