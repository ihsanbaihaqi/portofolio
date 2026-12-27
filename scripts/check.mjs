/**
 * Uji navigasi: roda mouse, keyboard, tombol, hash, reduced motion, tanpa WebGL.
 * Jalankan server dulu, lalu: node scripts/check.mjs [url] [folder screenshot]
 */
import { mkdirSync } from "node:fs";
import { chromium } from "playwright";

const [url = "http://localhost:3000", out = "shots"] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ["--enable-gpu", "--ignore-gpu-blocklist"] });
let failed = 0;
const expect = (name, got, want) => {
  const ok = got === want;
  if (!ok) failed++;
  console.log(ok ? "OK   " : "GAGAL", name, ok ? "" : `dapat ${got}, harusnya ${want}`);
};
const station = (page) => page.evaluate(() => { const m = document.querySelector("main"); return Math.round((m.scrollLeft / m.clientWidth) * 100) / 100; });
const open = async (options = {}, hash = "") => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, ...options });
  page.on("pageerror", (e) => { failed++; console.log("GAGAL pageerror", e.message); });
  await page.goto(url + "/" + hash);
  await page.waitForSelector(".journey[data-ready]");
  await page.waitForTimeout(800);
  return page;
};

const tests = {
  // Browser dibekukan sebentar di tengah jalan: tujuan dan hash tidak boleh berhenti di stasiun antara.
  async tersendat() {
    const page = await open();
    await page.waitForTimeout(1500);
    await page.evaluate(() => {
      window.hashes = [];
      const replace = history.replaceState.bind(history);
      history.replaceState = (state, title, url) => { if (url) window.hashes.push(String(url)); replace(state, title, url); };
      const m = document.querySelector("main");
      let count = 0;
      m.addEventListener("scroll", () => {
        if (++count % 8) return;
        const end = performance.now() + 220;
        while (performance.now() < end);
      });
    });
    for (let i = 0; i < 3; i++) await page.keyboard.press("ArrowRight");
    await page.waitForFunction(() => location.hash === "#skripsi", null, { timeout: 8000 }).catch(() => {});
    expect("tersendat: hash hanya mencatat tujuan akhir", await page.evaluate(() => window.hashes.join(",")), "#skripsi");
  },
  async rodaMouse() {
    const page = await open();
    await page.mouse.move(300, 300);
    await page.mouse.wheel(0, 100);
    await page.waitForTimeout(420);
    await page.screenshot({ path: `${out}/melaju.png` });
    await page.waitForTimeout(1200);
    expect("satu putaran roda = satu stasiun", await station(page), 1);
    // Inersia trackpad: delta mengecil terus, tetap satu stasiun.
    for (let d = 90; d > 2; d *= 0.93) { await page.mouse.wheel(0, d); await page.waitForTimeout(16); }
    await page.waitForTimeout(1200);
    expect("inersia trackpad = satu stasiun", await station(page), 2);
    await page.mouse.wheel(0, -100);
    await page.waitForTimeout(1500);
    expect("roda ke atas = mundur", await station(page), 1);
  },
  async keyboard() {
    const page = await open();
    for (let i = 0; i < 3; i++) await page.keyboard.press("ArrowRight");
    await page.waitForTimeout(1800);
    expect("tiga panah kanan cepat", await station(page), 3);
    expect("hash ikut berubah", await page.evaluate(() => location.hash), "#skripsi");
    await page.keyboard.press("End");
    await page.waitForTimeout(1800);
    expect("End ke Kontak", await station(page), 6);
    await page.keyboard.press("ArrowLeft");
    await page.waitForTimeout(1500);
    expect("panah kiri", await station(page), 5);
  },
  async tombolDanHash() {
    const page = await open({}, "#gamelab");
    expect("buka langsung lewat hash", await station(page), 2);
    await page.getByRole("button", { name: "Stasiun berikutnya" }).click();
    await page.waitForTimeout(1500);
    expect("tombol berikutnya", await station(page), 3);
    await page.getByRole("link", { name: "Klinik Mediva", exact: true }).click();
    await page.waitForTimeout(1800);
    expect("klik nama stasiun", await station(page), 1);
    await page.setViewportSize({ width: 800, height: 900 });
    await page.waitForTimeout(500);
    expect("ubah ukuran layar tetap di stasiun", await station(page), 1);
  },
  // Batas terang-gelap harus tepat di tepi panel, dan warna header terbelah di titik yang sama.
  async batasWarna() {
    const page = await open();
    await page.waitForTimeout(1500);
    for (const at of [0.33, 1.4]) {
      await page.evaluate((f) => {
        const m = document.querySelector("main");
        m.style.scrollSnapType = "none";
        m.scrollTo({ left: f * m.clientWidth, behavior: "instant" });
      }, at);
      await page.waitForTimeout(1200);
      const gap = await page.evaluate((i) => {
        const cut = parseFloat(document.querySelector(".journey").style.getPropertyValue("--cut"));
        return Math.abs(cut - document.querySelectorAll(".panel")[i].getBoundingClientRect().left);
      }, Math.ceil(at));
      expect(`batas warna di tepi panel (${at})`, gap < 1.5, true);
      await page.screenshot({ path: `${out}/batas-${at}.png` });
    }
  },
  async tanpaGerakan() {
    const page = await open({ reducedMotion: "reduce" });
    await page.keyboard.press("ArrowRight");
    await page.waitForTimeout(80);
    expect("reduced motion pindah langsung", await station(page), 1);
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${out}/tanpa-gerakan.png` });
  },
  async tanpaWebGL() {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.addInitScript(() => {
      const get = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, ...a) { return type.startsWith("webgl") ? null : get.call(this, type, ...a); };
    });
    await page.goto(`${url}/#gamelab`);
    await page.waitForTimeout(1500);
    expect("bingkai 2D tampil", await page.locator("#gamelab .panel-fallback").isVisible(), true);
    await page.screenshot({ path: `${out}/tanpa-webgl.png` });
  },
  async layar1024() {
    const page = await open({ viewport: { width: 1024, height: 768 } }, "#proyek-lain");
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${out}/1024.png` });
    const over = await page.evaluate(() => [...document.querySelectorAll("[data-panel-body]")].map((b) => b.scrollHeight - b.clientHeight).join());
    console.log("info  sisa gulir teks di 1024x768:", over);
  },
};
// Satu per satu: beberapa adegan 3D sekaligus berebut GPU dan membuat hasil uji waktu tidak bisa dipercaya.
for (const [name, run] of Object.entries(tests)) {
  try { await run(); } catch (e) { failed++; console.log("GAGAL", name, e.message.split("\n")[0]); }
  await Promise.all(browser.contexts().map((c) => c.close()));
}
await browser.close();
process.exit(failed ? 1 : 0);
