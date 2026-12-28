# Portofolio 3D Muhammad Ihsan Baihaqi

Di awal sesi, baca BRIEF.md (permintaan lengkap) dan file ini. Baca juga @AGENTS.md: versi Next.js di sini lebih baru dari yang biasa dikenal, dokumentasinya ada di `node_modules/next/dist/docs/`.

## Aturan git (wajib)
Jangan pernah menjalankan git commit, git push, membuat PR, atau deploy ke Vercel. Semua dilakukan manual oleh pemilik. `git add` boleh, dengan aturan ini.

Setiap akhir tahap, setelah semua uji lolos:
1. Jalankan `git add` hanya untuk file yang berubah di tahap itu, sebutkan satu per satu, jangan pakai `git add .`.
2. Tampilkan hasil `git status --short`.
3. Jelaskan tiap file dalam satu baris: apa yang berubah.
4. Beri perintah `git commit` yang siap disalin, lalu berhenti dan tunggu "lanjut".

## Tahap
Konsep railbus dan clay (tahap 1 sampai 4 lama) diganti total oleh konsep AI dan IoT di branch `konsep-ai-iot`.
- [x] A. Token, font, batas terang-gelap, pita, robot, Pembuka, Klinik Mediva, disetujui sebagai acuan gaya
- [x] B. GAMELAB dan Skripsi
- [x] C. Pilah Yuk! dan gamenya, Proyek lain, Kontak. Sisa kode railbus dan clay sudah dihapus
- [x] D. /ringkas, panel detail, ASET.md, menunggu persetujuan
- [ ] E. Versi HP, performa, aksesibilitas, SEO, cek build

Posisi sekarang: tahap D selesai, menunggu persetujuan untuk tahap E. `detail` baru terisi untuk Skripsi (`lessons` masih null). Detail proyek lain menunggu kiriman pemilik. Jangan mengarang isinya.

AI dan IoT hanya gaya visual. Jangan menulis bahwa pemilik berpengalaman di bidang itu. Machine learning hanya disebut di Skripsi.

## Token desain
- Panel berselang-seling lewat `tone` di portfolio.ts: terang #F4F6FA, teks #0B1020, aksen #C93A00; gelap #0A0E1A, teks #F5F7FB, aksen #FF7A45. Oranye #FF5A1F, biru es #9CC9FF hanya untuk cahaya tepi dan LED.
- Font Plus Jakarta Sans. Judul `text-title`: 700, clamp(34px, 4.8vw, 68px), lh 1.05, -0.03em, maksimal 4 baris, satu frasa (`accent`) berwarna aksen. `text-subtitle`: 20 sampai 24px, 600. Isi 17px, lh 1.6, maksimal 55ch. Minimal 14px.
- Lebar isi 1320px, 12 kolom, jarak kelipatan 8px. Mulai 1024px teks 5 kolom kiri; di bawahnya diorama 45svh di atas. Ukuran bingkai ada di variabel CSS `--header-h`, `--nav-h`, `--stage-h`, `--title-top`.
- Tombol utama #FF5A1F dengan teks #0B1020, radius 12px. Tanpa emoji, gradient ungu, garis sirkuit, transmission, atau post-processing.

## Cara kerja
- `src/data/portfolio.ts`: satu-satunya sumber isi, termasuk `cards` (maksimal tiga kartu keterangan). `textInCards` berarti `body` dan `items` tidak ditulis lagi di kiri karena isinya sudah ada di kartu.
- `role` di stasiun dan di `items` hanya ditulis di /ringkas. `detailRows()` dan `filledImages()` menentukan kapan tombol "Detail" dan "Lihat gambar" muncul. Cara mengisi gambar dan CV ada di ASET.md.
- `PanelDialog.tsx`: tombol beserta dialognya, lewat portal ke `body` supaya roda mouse, swipe, dan klik tidak sampai ke perjalanan atau objek 3D. `Journey.tsx` mengabaikan tombol panah selama ada `dialog[open]`.
- `/ringkas`: gaya layar dan cetaknya di `.brief` di globals.css. Cetak A4 maksimal dua halaman, teks minimal 11pt.
- `src/lib/travel.ts`: `target` = posisi scroll asli, `current` = yang dihaluskan untuk kamera dan robot. `boundary()` memakai `target`, jadi batas warna selalu tepat di tepi panel.
- Batas warna: `Journey.tsx` menulis `--cut`, `--fg-l`, `--fg-r`, dan memotong `.tone-light`. Elemen yang diam di layar (header, navigasi) memakai kelas `.wipe`. Di 3D, `updateTone()` mengisi `uCut` untuk semua shader.
- `shared/surface.tsx`: semua material. Bentuk memakai nama material, bukan warna (`shell` grafit di terang dan putih di gelap; `shell2`, `shell3`, `stage` juga berbalik; sisanya tetap). LED tidak menerima cahaya. Tampilkan dengan `<Solid>`. `litMaterial()` menambah cahaya yang mengalir di material `groove` menurut atribut `tag` (jalur pohon keputusan).
- `shared/kit.ts`: `solid()` untuk semua objek. Lingkaran besar memakai `roundness(radius)` supaya tidak bersegi.
- `robot/shape.ts` (permukaan kepala, visor, mata), `robot/parts.ts` (kepala, badan, tangan), `robot/poses.ts` (pose tiap stasiun), `robot/Robot.tsx` (gerak). Robot hanya satu dan berpindah antar stasiun. Bayangannya memakai bola pengganti supaya hemat segitiga.
- `shared/Batik.tsx`: kain kawung dan titik cahayanya. Keduanya memakai fungsi gelombang yang sama di shader. `EDGE` = letak batas urai.
- `Warmup` di `World.tsx` menggambar tiap stasiun sekali di luar layar saat diam, supaya kunjungan pertama tidak tersendat.
- `Ribbon.tsx`: pita data. Titik kendali tiap stasiun ada di `PATHS`. Tulisan teknologi hanya di Pembuka dan Kontak (`wordsAt`); di stasiun proyek pita polos dengan titik cahaya, supaya teknologinya tidak dikira dipakai di proyek itu.
- `Callouts.tsx` menggambar garis kartu ke objek (`TARGETS`), letak kartunya di `SPOTS` di `FactCards.tsx`. Kartu tidak boleh menutupi layar perangkat atau wajah robot.
- `Stage.tsx`: sudut kamera tiap stasiun (`VIEWS`) dan cahaya studio. `below` menyisakan ruang di bawah untuk kartu di laptop (Pilah Yuk! dan Proyek lain): objeknya naik, dan mengecil kalau layarnya pendek.
- `--open` membuka tirai kiri canvas saat melaju. Saat berhenti kolom teks bersih dari objek 3D.
- Teks di canvas 3D selalu lewat `useCanvasTexture`, yang menunggu `fontReady()`.
- Game Pilah Yuk!: keadaan ada di `src/lib/game.ts`, tombolnya di `SortGame.tsx`, bagian 3D-nya di `dioramas/Pilah.tsx`. Sampah melayang di `TRASH_HOME` (`poses.ts`), tepat di atas telapak tangan robot. Robot mengangguk atau menggeleng lewat `reaction()` di `Robot.tsx`. Klik 3D diabaikan kalau digeser, mengenai tombol atau kartu HTML, atau stasiunnya belum berhenti.
- Gerak kecil selalu memeriksa `travel.reduced`. Fiber menyalin nilai `uniforms` yang diberikan sebagai prop, jadi buat material utuh.
- `shared/Float.tsx`: benda melayang yang mengayun di tempat, tidak pernah berputar mengelilingi robot. Ujung pita di Kontak dijepit `clasp` (`Ribbon.tsx`) dan jatuh di telapak tangan robot; ubah keduanya bersamaan.
- Batas segitiga: tiap stasiun 140 ribu di laptop, puncak saat melaju 150 ribu, HP 75 ribu. Batas draw call: 150 di laptop, 75 di HP. Bayangan hanya di desktop.

## Pemeriksaan
Tiap tahap: screenshot jarak dekat, tiga ukuran layar, dan satu saat batas warna melewati robot. Bandingkan dengan suasana referensi (folder `referensi/`, tidak masuk git), sebutkan tiga kelemahan terbesar, perbaiki, ambil ulang.

Dengan `npm run dev` menyala:
- `node scripts/shot.mjs <folder>`: screenshot 360, 768, 1440 dan angka render (angka hanya ada di mode development)
- `node scripts/close.mjs <folder> [url] [id,id]`: screenshot jarak dekat objek 3D
- `node scripts/check.mjs <url> <folder>`: uji navigasi, batas warna, reduced motion, tanpa WebGL
- `node scripts/game.mjs <url> <folder> [nama uji]`: uji game (benar, salah, main lagi, keyboard, 3D, sentuh, swipe). Posisi tempat sampah di layar ditulis di `SPOT`; ubah kalau kamera atau letaknya berubah.
- `node scripts/detail.mjs <url> <folder> [nama uji]`: uji dialog dan /ringkas, termasuk PDF hasil cetaknya. Harapannya dibaca dari portfolio.ts, jadi tetap berlaku setelah isi atau gambar ditambah.
- Jalankan check, game, dan detail bergantian, bukan bersamaan, karena berebut GPU
Lalu `npm run lint` dan `npm run build`.
