/**
 * Uji dialog "Detail" dan "Lihat gambar", lalu halaman /ringkas dan hasil cetaknya.
 * Harapannya dibaca dari portfolio.ts, jadi tetap berlaku setelah isi atau gambar ditambah.
 * Jalankan server dulu, lalu: node scripts/detail.mjs [url] [folder screenshot dan PDF]
 */
import { mkdirSync } from "node:fs";
import { chromium } from "playwright";
import { detailRows, filledImages, profile, stations } from "../src/data/portfolio.ts";

const [url = "http://localhost:3000", out = "shots"] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ["--enable-gpu", "--ignore-gpu-blocklist"] });
let failed = 0;
const expect = (name, got, want) => {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  if (!ok) failed++;
  console.log(ok ? "OK   " : "GAGAL", name, ok ? "" : `dapat ${JSON.stringify(got)}, harusnya ${JSON.stringify(want)}`);
};
const watch = (page) => page.on("pageerror", (e) => { failed++; console.log("GAGAL pageerror", e.message); });
const PHONE = { viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 };
const open = async (id, options = {}) => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, ...options });
  watch(page);
  await page.goto(`${url}/#${id}`);
  await page.waitForSelector(".journey[data-ready]");
  await page.waitForTimeout(1500);
  return page;
};
const place = (page) => page.evaluate(() => { const m = document.querySelector("main"); return Math.round((m.scrollLeft / m.clientWidth) * 100) / 100; });
const button = (page, id, label) => page.locator(`#${id} button[aria-haspopup=dialog]`, { hasText: label });
const isOpen = (page) => page.locator("dialog[open]").count().then((n) => n === 1);
const focused = (page, target) => target.evaluate((el) => el === document.activeElement);
const byDetail = stations.filter((s) => detailRows(s).length > 0);
const byImage = stations.filter((s) => filledImages(s).length > 0);

const tests = {
  async tombolMuncul() {
    const page = await open("pembuka");
    const found = (label) => page.evaluate((l) => [...document.querySelectorAll(".panel")].filter((p) => [...p.querySelectorAll("button[aria-haspopup=dialog]")].some((b) => b.textContent.startsWith(l))).map((p) => p.id), label);
    expect("Detail hanya di stasiun yang isinya ada", await found("Detail"), byDetail.map((s) => s.id));
    expect("Lihat gambar hanya di stasiun yang src-nya ada", await found("Lihat gambar"), byImage.map((s) => s.id));
  },
  async isiDetail() {
    for (const s of byDetail) {
      const page = await open(s.id);
      await button(page, s.id, "Detail").click();
      const rows = await page.locator("dialog[open] dl > div").evaluateAll((els) => els.map((el) => ({ label: el.querySelector("dt").textContent, value: el.querySelector("dd").textContent })));
      expect(`isi detail ${s.id}, kolom null tidak ada`, rows, detailRows(s));
      await page.waitForTimeout(300);
      await page.screenshot({ path: `${out}/detail-${s.id}-1440.png` });
      await page.close();
    }
  },
  async tutupDialog() {
    const id = byDetail[0].id;
    const at = stations.findIndex((s) => s.id === id);
    const page = await open(id);
    const opener = button(page, id, "Detail");
    const ways = {
      Esc: () => page.keyboard.press("Escape"),
      "tombol Tutup": () => page.locator("dialog[open]").getByRole("button", { name: "Tutup" }).click(),
      "klik di luar": () => page.mouse.click(40, 450),
    };
    for (const [way, close] of Object.entries(ways)) {
      await opener.click();
      expect(`terbuka sebelum ${way}`, await isOpen(page), true);
      await close();
      await page.waitForTimeout(150);
      expect(`${way} menutup`, await isOpen(page), false);
      expect(`${way}: fokus kembali ke tombol`, await focused(page, opener), true);
    }
    // Dibuka dengan keyboard, fokus tetap di dalam dialog.
    await page.keyboard.press("Enter");
    expect("Enter membuka", await isOpen(page), true);
    expect("fokus pindah ke dalam dialog", await page.evaluate(() => !!document.activeElement.closest("dialog")), true);
    // Klik di teks memindahkan fokus ke body; panah tetap tidak boleh memindahkan stasiun.
    for (const spot of ["tombol", "teks"]) {
      if (spot === "teks") await page.locator("dialog[open] dd").first().click();
      for (const key of ["ArrowRight", "ArrowDown", "ArrowLeft", "PageDown", "End"]) await page.keyboard.press(key);
      await page.waitForTimeout(900);
      expect(`panah saat fokus di ${spot}: stasiun tetap`, await place(page), at);
    }
    await page.mouse.move(720, 450);
    await page.mouse.wheel(0, 300);
    await page.waitForTimeout(900);
    expect("roda mouse di dialog: stasiun tetap", await place(page), at);
    // Menyeret dari dalam ke luar, misalnya saat memilih teks, bukan klik di luar.
    await page.mouse.move(720, 450);
    await page.mouse.down();
    await page.mouse.move(40, 450, { steps: 4 });
    await page.mouse.up();
    expect("menyeret ke luar tidak menutup", await isOpen(page), true);
    await page.keyboard.press("Escape");
    await page.keyboard.press("ArrowRight");
    await page.waitForTimeout(1500);
    expect("setelah ditutup, panah berfungsi lagi", await place(page), at + 1);
  },
  async detailDiHP() {
    const id = byDetail[0].id;
    const page = await open(id, PHONE);
    await button(page, id, "Detail").tap();
    await page.waitForTimeout(300);
    const box = await page.locator("dialog[open]").evaluate((el) => { const r = el.getBoundingClientRect(); return { inside: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight, overflow: el.scrollWidth - el.clientWidth }; });
    expect("dialog muat di 360x740", box, { inside: true, overflow: 0 });
    await page.screenshot({ path: `${out}/detail-${id}-360.png` });
    await page.touchscreen.tap(180, 8);
    await page.waitForTimeout(150);
    expect("sentuh di luar menutup", await isOpen(page), false);
  },
  async lihatGambar() {
    if (byImage.length === 0) return console.log("info  semua src null, dialog gambar tidak diuji");
    for (const s of byImage) {
      for (const [size, options] of [["1440", {}], ["360", PHONE]]) {
        const page = await open(s.id, options);
        await page.waitForTimeout(1200);
        await page.screenshot({ path: `${out}/layar-${s.id}-${size}.png` });
        await button(page, s.id, "Lihat gambar").click();
        for (const image of filledImages(s)) {
          if (filledImages(s).length > 1) await page.locator("dialog[open]").getByRole("button", { name: image.name, exact: true }).click();
          const img = page.locator("dialog[open] img");
          await img.evaluate((el) => el.decode());
          await page.waitForTimeout(200);
          const got = await img.evaluate((el) => { const r = el.getBoundingClientRect(); return { src: el.getAttribute("src"), alt: el.alt, ratio: Math.abs(r.width / r.height - el.naturalWidth / el.naturalHeight) < 0.02, fits: r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight }; });
          expect(`${size} gambar ${image.file}`, got, { src: image.src, alt: image.alt, ratio: true, fits: true });
          await page.screenshot({ path: `${out}/gambar-${image.file.replace(".webp", "")}-${size}.png` });
        }
        await page.keyboard.press("Escape");
        expect(`${size} ${s.id}: Esc menutup gambar`, [await isOpen(page), await focused(page, button(page, s.id, "Lihat gambar"))], [false, true]);
        await page.close();
      }
    }
  },
  async ringkas() {
    const page = await browser.newPage({ viewport: { width: 360, height: 740 } });
    watch(page);
    await page.goto(`${url}/ringkas`, { waitUntil: "networkidle" });
    const projects = stations.filter((s) => s.id !== "pembuka" && s.id !== "kontak");
    expect("urutan judul", await page.locator("h1, h2").allTextContents(), [profile.name, ...projects.map((s) => s.plate), "Keahlian", "Organisasi"]);
    expect("tanpa canvas", await page.locator("canvas").count(), 0);
    expect("latar putih", await page.evaluate(() => [document.body, document.querySelector("main")].map((el) => getComputedStyle(el).backgroundColor)), Array(2).fill("rgb(255, 255, 255)"));
    const text = await page.locator("main").innerText();
    const need = projects.flatMap((s) => [s.role, s.body, s.tech.join(", "), ...s.links.map((l) => l.label), ...s.items.flatMap((i) => [i.name, i.description, i.role, i.tech?.join(", ")])]).concat(profile.role, profile.skills.join(", "), profile.organization).filter(Boolean);
    expect("semua isi tertulis", need.filter((t) => !text.includes(t)), []);
    expect("tautan", await page.locator("section a").evaluateAll((els) => els.map((a) => a.getAttribute("href"))), projects.flatMap((s) => s.links.map((l) => l.href)));
    expect("tidak ada kata null atau undefined", /null|undefined/.test(text), false);
    const firstButton = await page.locator("a.btn").first().boundingBox();
    expect("tombol email terlihat tanpa menggulir di 360x740", firstButton.y + firstButton.height < 740, true);
    for (const width of [360, 768, 1440]) {
      await page.setViewportSize({ width, height: width === 360 ? 740 : 900 });
      expect(`tidak melebar di ${width}`, await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0);
      expect(`teks minimal 14px di ${width}`, await smallest(page) >= 14, true);
      await page.screenshot({ path: `${out}/ringkas-${width}.png`, fullPage: true });
    }
  },
  async cetak() {
    const page = await browser.newPage({ viewport: { width: 794, height: 1123 } });
    watch(page);
    await page.goto(`${url}/ringkas`, { waitUntil: "networkidle" });
    await page.emulateMedia({ media: "print" });
    expect("cetak: teks minimal 11pt", (await smallest(page)) * 0.75 >= 10.99, true);
    expect("cetak: tombol tersembunyi", await page.locator(".btn:visible, button:visible").count(), 0);
    const text = await page.locator("main").innerText();
    const urls = [profile.email, profile.github, ...stations.flatMap((s) => s.links.map((l) => l.href))];
    expect("cetak: semua alamat tertulis", urls.filter((u) => !text.includes(u)), []);
    const pdf = await page.pdf({ path: `${out}/ringkas.pdf`, preferCSSPageSize: true });
    const raw = pdf.toString("latin1");
    const pages = (raw.match(/\/Type\s*\/Page\b/g) ?? []).length;
    console.log("info  jumlah halaman PDF:", pages, "ukuran", raw.match(/\/MediaBox\s*\[[^\]]+\]/)?.[0]);
    expect("cetak: maksimal dua halaman A4", pages > 0 && pages <= 2, true);
  },
};

/** Ukuran huruf terkecil dari teks yang terlihat, dalam piksel. */
const smallest = (page) => page.evaluate(() => {
  const walk = document.createTreeWalker(document.querySelector("main"), NodeFilter.SHOW_TEXT);
  let min = Infinity;
  while (walk.nextNode()) {
    const el = walk.currentNode.parentElement;
    if (walk.currentNode.textContent.trim() && el.checkVisibility()) min = Math.min(min, parseFloat(getComputedStyle(el).fontSize));
  }
  return min;
});

const only = process.argv[4]?.split(",");
for (const [name, run] of Object.entries(tests)) {
  if (only && !only.includes(name)) continue;
  try { await run(); } catch (e) { failed++; console.log("GAGAL", name, e.message.split("\n")[0]); }
  await Promise.all(browser.contexts().map((c) => c.close()));
}
await browser.close();
process.exit(failed ? 1 : 0);
