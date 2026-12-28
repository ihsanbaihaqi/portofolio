/**
 * Uji game Pilah Yuk!: tombol, jawaban benar dan salah, main lagi, keyboard, tempat sampah 3D, swipe, dan reduced motion.
 * Jalankan server dulu, lalu: node scripts/game.mjs [url] [folder screenshot]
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

/** Kunci jawaban ditulis ulang di sini, supaya salah ketik di data ikut ketahuan. */
const ANSWER = { "Daun kering": "Organik", "Kulit pisang": "Organik", "Botol plastik": "Anorganik", Kaleng: "Anorganik", Baterai: "B3", "Lampu bekas": "B3" };
const BINS = ["Organik", "Anorganik", "B3"];
const wrongFor = (name) => BINS.find((b) => b !== ANSWER[name]);
/** Posisi tempat sampah 3D di layar, dalam piksel. Ubah kalau letaknya atau kameranya berubah. */
const SPOT = {
  desktop: { Organik: [784, 456], Anorganik: [936, 456], B3: [1082, 456] },
  phone: { Organik: [74, 272], Anorganik: [141, 268], B3: [208, 264] },
};
const PHONE = { viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 };

const open = async (options = {}) => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, ...options });
  page.on("pageerror", (e) => { failed++; console.log("GAGAL pageerror", e.message); });
  await page.goto(`${url}/#pilah-yuk`);
  await page.waitForFunction(() => document.querySelector("#nama-sampah")?.textContent);
  await page.waitForTimeout(1800);
  return page;
};
const name = (page) => page.locator("#nama-sampah").textContent();
const button = (page, bin) => page.locator("[data-game]").getByRole("button", { name: bin, exact: true });
const live = (page) => page.locator("[data-game] [aria-live]").textContent();
const progress = (page) => page.locator("[data-game] p").first().textContent();
const station = (page) => page.evaluate(() => { const m = document.querySelector("main"); return Math.round((m.scrollLeft / m.clientWidth) * 100) / 100; });
const next = (page, before) => page.waitForFunction((b) => document.querySelector("#nama-sampah")?.textContent !== b, before, { timeout: 5000 });
async function playRight(page, answer) {
  const seen = [];
  for (let i = 0; i < 6; i++) {
    const item = await name(page);
    seen.push(item);
    await answer(ANSWER[item], item);
    await next(page, item);
  }
  return seen;
}

const tests = {
  async semuaBenar() {
    const page = await open();
    const seen = await playRight(page, (bin) => button(page, bin).click());
    expect("keenam sampah muncul sekali", [...seen].sort().join(), Object.keys(ANSWER).sort().join());
    expect("semua benar: hasil", await page.getByText("Selesai, 6 dari 6 benar").count(), 1);
    expect("hasil diumumkan", (await live(page)).includes("Selesai. 6 dari 6 benar pada percobaan pertama."), true);
    await page.waitForTimeout(700);
    await page.screenshot({ path: `${out}/game-selesai.png` });
    // Main lagi, dan urutannya diacak: enam permainan tidak mungkin selalu sama.
    const orders = new Set([seen.join()]);
    await page.getByRole("button", { name: "Main lagi" }).click();
    expect("main lagi mulai dari awal", (await progress(page)).includes("1 dari 6"), true);
    for (let g = 0; g < 2; g++) {
      orders.add((await playRight(page, (bin) => button(page, bin).click())).join());
      await page.getByRole("button", { name: "Main lagi" }).click();
    }
    expect("urutan diacak", orders.size > 1, true);
  },
  async jawabanSalah() {
    const page = await open();
    const item = await name(page);
    await button(page, wrongFor(item)).click();
    await page.waitForTimeout(380);
    await page.screenshot({ path: `${out}/game-salah.png` });
    const first = await live(page);
    expect("salah: diumumkan dengan petunjuk", /^Belum tepat, bukan .+\. .+\. Coba lagi\./.test(first), true);
    expect("salah: petunjuk terlihat", await page.locator("[data-game] strong").textContent(), "Belum tepat.");
    await page.waitForTimeout(900);
    expect("salah: sampah tetap sama", await name(page), item);
    await button(page, wrongFor(item)).click();
    expect("salah lagi: diumumkan ulang", (await live(page)) !== first, true);
    await playRight(page, (bin) => button(page, bin).click());
    expect("skor hanya percobaan pertama", await page.getByText("Selesai, 5 dari 6 benar").count(), 1);
  },
  async klikGanda() {
    const page = await open();
    const item = await name(page);
    await button(page, ANSWER[item]).dblclick();
    await next(page, item);
    await page.waitForTimeout(1200);
    expect("klik ganda dihitung sekali", (await progress(page)).includes("2 dari 6"), true);
    expect("klik ganda tidak menjawab sampah berikutnya", await page.locator("[data-game] strong").textContent(), "Benar.");
  },
  async keyboard() {
    const page = await open();
    const focusOn = async (label) => {
      for (let i = 0; i < 60; i++) {
        if ((await page.evaluate(() => (document.activeElement.closest("[data-game]") ? document.activeElement.textContent : ""))) === label) return true;
        await page.keyboard.press("Tab");
      }
      return false;
    };
    let reached = true;
    let key = 0;
    await playRight(page, async (bin) => {
      // Selalu mulai dari tombol pertama supaya cukup menekan Tab ke depan.
      if (key) for (let i = 0; i < 2; i++) await page.keyboard.press("Shift+Tab");
      reached &&= await focusOn(bin);
      await page.keyboard.press(key++ % 2 ? "Space" : "Enter");
    });
    expect("semua tombol tercapai dengan Tab", reached, true);
    expect("selesai dengan keyboard", await page.getByText("Selesai, 6 dari 6 benar").count(), 1);
    expect("fokus pindah ke Main lagi", await page.evaluate(() => document.activeElement.textContent), "Main lagi");
    await page.keyboard.press("Enter");
    await page.waitForTimeout(100);
    expect("fokus kembali ke pilihan pertama", await page.evaluate(() => document.activeElement.textContent), "Organik");
    expect("tetap di stasiun game", await station(page), 4);
  },
  async tempatSampah3D() {
    const page = await open();
    await playRight(page, (bin) => page.mouse.click(...SPOT.desktop[bin]));
    expect("selesai lewat tempat sampah 3D", await page.getByText("Selesai, 6 dari 6 benar").count(), 1);
    await page.getByRole("button", { name: "Main lagi" }).click();
    // Mouse digeser melewati tempat sampah bukan pilihan.
    await page.mouse.move(...SPOT.desktop.Organik);
    await page.mouse.down();
    await page.mouse.move(SPOT.desktop.Organik[0] + 40, SPOT.desktop.Organik[1], { steps: 5 });
    await page.mouse.up();
    await page.waitForTimeout(200);
    expect("geser mouse bukan pilihan", await page.locator("[data-game] strong").count(), 0);
  },
  // Robot mengangguk saat benar dan menggeleng saat salah. Dibandingkan dengan gerak diamnya.
  async reaksiRobot() {
    const page = await open();
    const item = await name(page);
    for (const [bin, file] of [[wrongFor(item), "robot-menggeleng"], [ANSWER[item], "robot-mengangguk"]]) {
      await button(page, bin).click();
      for (let i = 1; i <= 3; i++) {
        await page.waitForTimeout(150);
        await page.screenshot({ path: `${out}/${file}-${i}.png`, clip: { x: 620, y: 60, width: 800, height: 520 } });
      }
      await page.waitForTimeout(1200);
    }
  },
  async sentuhDanSwipe() {
    const page = await open(PHONE);
    const box = async (l) => { const b = await l.boundingBox(); return b.y + b.height; };
    const nav = await page.evaluate(() => document.querySelector("nav").getBoundingClientRect().top - 32);
    const lowest = Math.max(await box(page.locator("#nama-sampah")), ...(await Promise.all(BINS.map((b) => box(button(page, b))))));
    expect("360x740: nama dan tiga tombol terlihat", lowest <= nav && (await page.locator("#nama-sampah").boundingBox()).y > 333, true);
    const item = await name(page);
    const cdp = await page.context().newCDPSession(page);
    const touch = (type, x, y) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y }] });
    const swipe = async ([x, y], dx, dy) => {
      await touch("touchStart", x, y);
      for (let i = 1; i <= 10; i++) { await touch("touchMove", x + (dx * i) / 10, y + (dy * i) / 10); await page.waitForTimeout(16); }
      await touch("touchEnd");
      await page.waitForTimeout(1500);
    };
    await swipe(SPOT.phone.Organik, 230, 0);
    expect("swipe dari tempat sampah pindah stasiun", await station(page), 3);
    expect("swipe tidak dihitung", await page.locator("[data-game] strong").count(), 0);
    await swipe([310, 200], -230, 0);
    expect("swipe kembali", await station(page), 4);
    const b = await button(page, "Anorganik").boundingBox();
    await swipe([b.x + b.width / 2, b.y + 10], -12, -90);
    expect("geser dari tombol tidak dihitung", await page.locator("[data-game] strong").count(), 0);
    expect("sampah masih sama", await name(page), item);
    await page.locator("#pilah-yuk [data-panel-body]").evaluate((e) => { e.scrollTop = 0; });
    await playRight(page, (bin) => page.touchscreen.tap(...SPOT.phone[bin]));
    expect("selesai dengan ketukan di HP", await page.getByText("Selesai, 6 dari 6 benar").count(), 1);
    expect("360x740: Main lagi terlihat", (await box(page.getByRole("button", { name: "Main lagi" }))) <= nav, true);
    await page.evaluate(() => { location.hash = "#kontak"; });
    await page.waitForTimeout(600);
    expect("360x740: tombol email terlihat", (await box(page.locator("#kontak a[href^=mailto]"))) <= nav, true);
  },
  async tanpaGerakan() {
    const page = await open({ reducedMotion: "reduce" });
    const clip = { x: 620, y: 60, width: 780, height: 520 };
    const a = await page.screenshot({ clip });
    await page.waitForTimeout(400);
    expect("reduced motion: diam", a.equals(await page.screenshot({ clip })), true);
    const item = await name(page);
    await button(page, ANSWER[item]).click();
    await page.waitForTimeout(60);
    const mid = await page.screenshot({ clip });
    await page.waitForTimeout(100);
    expect("reduced motion: langsung pindah tanpa lompatan", !mid.equals(a) && mid.equals(await page.screenshot({ clip })), true);
    await next(page, item);
    const before = await page.screenshot({ clip });
    await button(page, wrongFor(await name(page))).click();
    await page.waitForTimeout(150);
    expect("reduced motion: salah tidak memantul", before.equals(await page.screenshot({ clip })), true);
  },
  async tanpaWebGL() {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.addInitScript(() => {
      const get = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, ...a) { return type.startsWith("webgl") ? null : get.call(this, type, ...a); };
    });
    await page.goto(`${url}/#pilah-yuk`);
    await page.waitForFunction(() => document.querySelector("#nama-sampah")?.textContent);
    await page.waitForTimeout(900);
    await playRight(page, (bin) => button(page, bin).click());
    expect("tanpa WebGL tetap bisa dimainkan", await page.getByText("Selesai, 6 dari 6 benar").count(), 1);
    await page.screenshot({ path: `${out}/game-tanpa-webgl.png` });
  },
};
// Satu per satu, alasannya sama dengan check.mjs. Nama uji bisa diberikan sebagai argumen ketiga.
const only = process.argv[4]?.split(",");
for (const [label, run] of Object.entries(tests)) {
  if (only && !only.includes(label)) continue;
  try { await run(); } catch (e) { failed++; console.log("GAGAL", label, e.message.split("\n")[0]); }
  await Promise.all(browser.contexts().map((c) => c.close()));
}
await browser.close();
process.exit(failed ? 1 : 0);
