# Portofolio 3D Muhammad Ihsan Baihaqi

Di awal sesi, baca BRIEF.md (permintaan lengkap) dan file ini. Baca juga @AGENTS.md: versi Next.js di sini lebih baru dari yang biasa dikenal, dokumentasinya ada di `node_modules/next/dist/docs/`.

## Aturan git (wajib)
- Jangan pernah menjalankan git add, git commit, git push, membuat PR, atau deploy ke Vercel. Semua dilakukan manual oleh pemilik.
- Selesai satu tahap: berhenti, jelaskan file yang berubah, beri saran pesan commit, tunggu "lanjut".

## Tahap
- [x] 1. Setup, token, data, scroll, rel, kamera dan railbus dengan objek sementara
- [x] 2. Railbus, diorama pembuka, Klinik Mediva (gaya disetujui sebagai acuan)
- [x] 3. GAMELAB dan Skripsi, menunggu persetujuan
- [ ] 4. Pilah Yuk! dan gamenya, Proyek lain, Kontak
- [ ] 5. /ringkas final, panel detail, tombol "Lihat gambar", ASET.md
- [ ] 6. Versi HP, performa, aksesibilitas, SEO, cek build, langkah Vercel

Posisi sekarang: tahap 3 selesai, menunggu persetujuan sebelum tahap 4. Jawaban detail proyek (stasiun 2 sampai 5) menyusul sebelum tahap 5 untuk mengisi `detail` di portfolio.ts. Jangan mengarang isinya.

Catatan untuk tahap berikutnya:
- `dioramas/Sementara.tsx` masih dipakai stasiun 5 sampai 7.
- Kontak memakai ulang `shared/Desk.tsx` (versi malam, lampu menyala).
- Di bawah 1024px tombol diletakkan tepat setelah subjudul supaya terlihat tanpa menggulir.
- /ringkas baru kerangka.

## Token desain
- Warna panel ada di `theme` tiap stasiun: #1E3BFF, #00564F, #7A1F2B, #15182B, #FF8A1F (teks #111111), #D9CCFF (teks #111111), #0E1B52. Selebihnya teks putih. Tambahan objek 3D: krem #FFF1DC, kuning #FFC93C. Hijau daun #1F8A6D adalah turunan terang dari hijau panel.
- Font Archivo (wght, wdth). Judul `text-title`: 800, lebar 125%, clamp(32px, 4.2vw, 60px), lh 1.05, maksimal 4 baris. `text-subtitle`: 20 sampai 24px, 600. Isi 17px, lh 1.6, maksimal 55ch. Minimal 14px.
- Lebar isi 1320px, 12 kolom, jarak kelipatan 8px. Mulai 1024px teks 5 kolom kiri; di bawahnya diorama 45svh di atas. Ukuran bingkai ada di variabel CSS `--header-h`, `--nav-h`, `--stage-h`, `--title-top`.
- Tombol radius 12px, utama putih dengan teks #111111. Tanpa emoji, gradient neon, glassmorphism.

## Cara kerja
- `src/data/portfolio.ts`: satu-satunya sumber isi.
- `src/lib/travel.ts`: posisi perjalanan (0 sampai 6) di luar state React. `Journey.tsx` mengisinya dari scroll dan menulis `--p`, `--bg`, `--fg`, `--open`; canvas membacanya di useFrame.
- `--open` membuka tirai kiri canvas saat melaju. Saat berhenti kolom teks selalu bersih dari objek 3D.
- `src/three/railPath.ts`: bentuk rel dan jarak stasiun. `Stage.tsx`: kamera dan cahaya per jam. Satu file per diorama di `dioramas/`, didaftarkan di `World.tsx`.
- `shared/kit.ts`: semua bentuk clay dibuat lewat `Kit` / `model()`, yang menggabungkannya menjadi satu geometri berwarna per-vertex (satu kit = satu draw call). `LOW` = versi ringan untuk HP dan layar di bawah 1024px. Benda baru wajib lewat sini.
- `shared/`: Clay dan Contact (bayangan kontak, wajib untuk tiap benda di tanah atau meja), Pop, Reactive (reaksi kursor), Island, Laptop, Desk, Sign, nature, screen.
- Teks di canvas 3D selalu lewat `useCanvasTexture`, yang menunggu `fontReady()`.
- Bayangan menggambar geometri dua kali. Untuk objek rumit pakai bentuk pengganti (lihat `shadowBody` di Railbus) dan matikan castShadow pada hiasan tanah.
- Tiap pulau punya siluet sendiri lewat prop `shape` di `Island` (lihat Gamelab dan Skripsi). Pilah Yuk!, Proyek lain, dan Kontak juga harus berbeda.
- Gerak kecil (kain, ombak, perahu, jalur pohon, kunang-kunang) selalu memeriksa `travel.reduced` dan berhenti saat stasiunnya jauh.
- Fiber menyalin nilai `uniforms` dan `instanceMatrix` yang diberikan sebagai prop. Untuk nilai yang dipakai bersama, buat material utuh atau pasang lewat ref.
- Batas segitiga: tiap stasiun 140 ribu di laptop, puncak saat melaju 150 ribu, HP 75 ribu. Batas draw call: 150 di laptop, 75 di HP. Bayangan hanya di desktop.

## Pemeriksaan
Dengan `npm run dev` menyala:
- `node scripts/shot.mjs <folder>`: screenshot 360, 768, 1440 dan angka render (angka hanya ada di mode development)
- `node scripts/close.mjs <folder>`: screenshot jarak dekat objek 3D
- `node scripts/check.mjs <url> <folder>`: uji navigasi, reduced motion, tanpa WebGL
Lalu `npm run lint` dan `npm run build`.
