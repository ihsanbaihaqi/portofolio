# BRIEF

Konsep visual diganti total oleh pemilik (tahap A, branch `konsep-ai-iot`). Bagian lama tentang railbus, clay, warna, font, dan urutan tahap sudah dihapus dari file ini. Isi teks, navigasi, performa, dan kualitas tetap berlaku.

Buatkan website portofolio 3D interaktif untuk saya, dipakai melamar magang sebagai web developer (MagangHub Kemnaker). Kesan pertamanya harus "wah, ini niat banget", tetapi dalam 10 detik HRD paham siapa saya, apa yang saya bangun, dan cara menghubungi saya. Kalau folder ini sudah berisi proyek, lanjutkan dari situ dan ganti temanya.

## LANGKAH NOL
Simpan seluruh brief ini ke BRIEF.md. Buat CLAUDE.md berisi aturan git, token desain, dan tahap yang sedang berjalan, lalu perbarui setiap akhir tahap. Di sesi baru, baca keduanya dulu.

## ATURAN GIT (WAJIB)
Jangan pernah menjalankan git commit, git push, membuat PR, atau deploy ke Vercel. Semua itu saya lakukan manual. `git add` boleh (aturan diubah pemilik di awal tahap 4). Pastikan .claude/settings.json berisi:
{"permissions":{"deny":["Bash(git commit:*)","Bash(git push:*)","Bash(gh pr:*)","Bash(vercel:*)","PowerShell(git commit:*)","PowerShell(git push:*)","PowerShell(gh pr:*)","PowerShell(vercel:*)"]}}
Setiap akhir tahap, setelah semua uji lolos:
1. Jalankan `git add` hanya untuk file yang berubah di tahap itu, sebutkan satu per satu, jangan pakai `git add .`.
2. Tampilkan hasil `git status --short`.
3. Jelaskan tiap file dalam satu baris: apa yang berubah.
4. Beri perintah `git commit` yang siap disalin, lalu berhenti dan tunggu saya bilang lanjut.

## STACK
Next.js (App Router), TypeScript, Tailwind CSS, three, @react-three/fiber, @react-three/drei, dengan versi yang saling kompatibel. Halaman statis tanpa backend, siap deploy di Vercel. Semua isi disimpan di src/data/portfolio.ts. Satu file per diorama, dengan komponen bersama untuk laptop, HP, pohon, dan pulau.

## KONSEP VISUAL: TEKNOLOGI AI DAN IOT
### Referensi
Tiga gambar di folder `referensi/` (diabaikan git karena milik orang lain). Ambil suasananya saja:
- 1-visor.jpg: latar terang dengan objek gelap, visor oranye menyala, pita melingkar, kartu kecil bergaris penghubung.
- 2-robot-gelap.jpg: latar hampir hitam, robot terang, cahaya studio dramatis, tata letak lapang.
- 3-robot-putih.jpg: robot ramah, cangkang putih mengilap, detail logam, cahaya biru dan oranye.
Jangan meniru robot, logo, teks, atau komposisinya. Jangan menampilkan angka klien, testimoni, atau klaim palsu.

### Yang dipertahankan
Scroll horizontal, navigasi, hash, isi teks di portfolio.ts, /ringkas, bingkai gambar dengan src null, cadangan tanpa WebGL, reduced motion, dan semua uji. Pakai ulang kit.ts, Laptop, Cloth, dan logika pohon keputusan kalau cocok.

### Ciri khas: batas terang dan gelap
Panel berselang-seling: Pembuka terang, Klinik Mediva gelap, GAMELAB terang, Skripsi gelap, Pilah Yuk! terang, Proyek lain gelap, Kontak terang. Saat digeser, warna tidak memudar, tetapi batas tegaknya menyapu layar mengikuti scroll. Robot tetap di layar, dan cangkangnya berubah tepat di garis batas itu: grafit di sisi terang, putih di sisi gelap. Buat dengan shader yang membaca posisi batas di layar. Latar digambar dengan CSS di belakang canvas transparan.

### Robot pemandu (rancangan asli)
Kepala kapsul lebar dengan satu visor kaca hitam melengkung, dua mata tegak yang menyala oranye, satu antena sirip di samping dengan LED, badan ringkas dari beberapa cincin bertumpuk, dan dua tangan yang melayang lepas dari badan. Sambungan logam oranye. Matanya mengikuti kursor dan sesekali berkedip. Di tiap stasiun posenya berbeda dan menunjuk ke objek utama. Garap paling detail, karena ini wajah website.

### Pita data
Pita oranye melengkung menyambungkan semua stasiun, menggantikan rel. Di Pembuka dan Kontak saja, di permukaannya berjalan pelan tulisan Laravel, Flutter, Unity, MySQL, Figma. Di stasiun proyek pita polos dengan titik cahaya, supaya teknologi itu tidak dikira dipakai di proyek tersebut. Titik cahaya kecil mengalir di dalamnya. Navigasi bawah juga berbentuk garis data, dengan ikon robot kecil sebagai penanda posisi.

### Objek tiap stasiun
Satu objek utama besar per stasiun, sedikit objek pendukung, ruang kosong yang cukup. Di panel terang objek utamanya gelap, di panel gelap objek utamanya terang.
1. Pembuka: robot besar menghadap pengunjung, pita melingkari badannya.
2. Klinik Mediva: klinik mini keramik putih dengan sensor kecil dan laptop besar. Robot memegang buku KIA. Jangan menampilkan data medis palsu.
3. GAMELAB: kain batik kawung yang sebagian motifnya berubah menjadi titik cahaya, dengan dua laptop untuk BenIndo dan PesisirKu.
4. Skripsi: pohon keputusan besar dengan simpul kaca hitam, jalurnya menyala oranye bergantian sampai ke satu daun, dan satu laptop.
5. Pilah Yuk!: mesin arcade dan tiga tempat sampah pintar bersensor, dengan game mini.
6. Proyek lain: dua HP dan satu laptop mengorbit robot.
7. Kontak: robot melambaikan tangan, laptop terbuka, pita berakhir di sini.
AI dan IoT hanya gaya visual. Jangan menulis bahwa pemilik berpengalaman di bidang AI atau IoT. Machine learning hanya disebut di Skripsi.

### Kartu keterangan
Tiap proyek punya maksimal tiga kartu keterangan HTML dengan garis tipis ke bagian objek 3D. Isinya hanya fakta dari portfolio.ts, seperti peran dan teknologi, dan tidak mengulang teks di kiri. Latar kartu semi-transparan tetapi cukup pekat untuk dibaca. Di bawah 1024px, kartu menjadi baris biasa di bawah teks. Kartu tidak boleh menutupi layar perangkat atau wajah robot.

### Material dan cahaya
Keramik mengilap dengan clearcoat, kaca hitam, logam oranye, plastik matte. Cahaya studio dengan pantulan panjang dari Lightformer dan cahaya tepi biru es. Visor boleh punya sedikit pantulan pelangi. Jangan memakai transmission atau post-processing; buat pendaran dengan bidang halo. Semua bentuk dibangun di kode, tanpa mengunduh model, tekstur, atau HDR.

## ISI TIAP STASIUN (Bahasa Indonesia, kalimat singkat, memakai "saya")
1. Pembuka. Judul: Muhammad Ihsan Baihaqi. Subjudul: Web developer fullstack dan programmer Unity dari Solo. Teks: mahasiswa Teknik Informatika Universitas Muhammadiyah Surakarta tahap akhir, mencari magang web developer. Tombol "Lihat proyek", "Versi ringkas", "Unduh CV".
2. Klinik Mediva. Judul: Skrining ibu hamil di Klinik Mediva. Sistem web pemeriksaan kehamilan (ANC) dan skrining anemia untuk klinik di Ngawi. Peran: Project Manager tim lima orang, sekaligus mengerjakan modul Buku KIA Interaktif. Laravel 11. Link: https://clinicmediva.myhost.id.
3. GAMELAB by Educa. Judul: Dari toko batik sampai wisata pesisir. Magang Frontend Developer, Maret sampai Juni 2026: BenIndo (toko online UMKM batik) dan PesisirKu (situs wisata pesisir, dibangun dari nol). Bootstrap 5.
4. Skripsi. Judul: Bantu siswa memilih jurusan kuliah. Sistem rekomendasi jurusan, sedang dikerjakan. Laravel dengan layanan Python terpisah untuk Random Forest. Link: https://github.com/ihsanbaihaqi/sistem-rekomendasi-prodi.
5. Pilah Yuk!. Judul: Belajar memilah sampah sambil main. Game edukasi 2D dengan Unity untuk Game Design Competition RAKERNAS IndoCEISS 2026, tim Penghijauan. Link: https://youtu.be/-KtFWiVKLEo. Pengunjung bisa bermain: enam sampah, pilih tempatnya (organik, anorganik, B3), yang benar melompat masuk, yang salah memantul kembali, lalu muncul hasil singkat dan tombol ulang.
6. Proyek lain. Judul: Mobile, desain, dan web organisasi. Aplikasi pengingat tugas (Flutter, SQLite), EcoTrack (UI/UX Codefest 002, memimpin tim tiga orang), Web IMM Solo (situs PC IMM Kota Surakarta, dikerjakan bersama seorang senior).
7. Kontak. Judul: Mari bekerja sama. Keahlian: Laravel, MySQL, Bootstrap 5, Flutter, Unity/C#, Figma, GitHub. Organisasi: IMM Adam Malik. Email ihsanbe05@gmail.com dengan tombol salin, GitHub https://github.com/ihsanbaihaqi.

Jangan mengarang angka, hasil, testimoni, penghargaan, atau tanggal. Jangan tampilkan NIM, alamat, atau nomor HP.

## DETAIL PROYEK
Proyek di stasiun 2 sampai 5 punya tombol "Detail" yang membuka panel HTML berisi: masalah, yang saya kerjakan, keputusan teknis, dan pelajaran. Di portfolio.ts semua kolom itu diawali null, dan tombolnya tersembunyi selama kosong. Di akhir tahap 1, beri saya maksimal tiga pertanyaan per proyek, lalu isi dari jawaban saya.

## VERSI RINGKAS
Buat halaman /ringkas: satu halaman HTML biasa tanpa 3D, latar putih, rapi saat dicetak, isinya dari portfolio.ts yang sama. Ini untuk HRD yang terburu-buru dan perangkat lemah. Tautannya selalu terlihat di navigasi.

## NAVIGASI
Scroll horizontal native dengan CSS scroll-snap, satu panel penuh per stasiun. Canvas diam di belakang dan posisi scroll menggerakkan kamera serta robot. Bisa dengan swipe, trackpad, roda mouse, panah keyboard, dan tombol sebelumnya/berikutnya. Navigasi bawah berbentuk garis data dengan nama stasiun, dan posisi saat ini ditandai robot kecil. Tiap stasiun punya hash URL sendiri, misalnya #klinik-mediva.
Kalau teks lebih tinggi dari layar, panel tetap bisa di-scroll ke bawah. Karena canvas ada di belakang teks, hubungkan event 3D lewat eventSource milik fiber supaya objek bisa diklik tanpa mengganggu swipe.

## WARNA
- Terang: latar #F4F6FA, teks #0B1020, aksen teks #C93A00
- Gelap: latar #0A0E1A, teks #F5F7FB, aksen teks #FF7A45
- Oranye utama #FF5A1F, biru es #9CC9FF hanya untuk cahaya tepi dan LED
- Tombol utama #FF5A1F dengan teks #0B1020
Satu frasa di judul boleh memakai warna aksen. Tanpa gradient ungu dan tanpa garis sirkuit di latar.

## TIPOGRAFI DAN TATA LETAK
Satu keluarga font: Plus Jakarta Sans lewat next/font, termasuk teks di canvas. Judul bobot 700, clamp(34px, 4.8vw, 68px), line-height 1.05, letter-spacing -0.03em, maksimal empat baris, tanpa kata terpotong. Subjudul 20 sampai 24px bobot 600. Isi 17px bobot 400, line-height 1.6, maksimal 55 karakter per baris. Tidak ada teks di bawah 14px.
Grid 12 kolom, lebar isi maksimal 1320px, jarak kelipatan 8px. Mulai 1024px, teks di 5 kolom kiri dan diorama di 7 kolom kanan. Di bawah 1024px, diorama di 45% atas dan teks di bawahnya. Posisi judul sama di semua panel, dan objek 3D tidak boleh menutupi teks.
Semua teks penting berupa HTML. Jangan pakai emoji, progress bar skill, atau efek mengetik.

## GERAKAN
Kamera halus dan tidak memusingkan. Saat pertama dibuka, robot pembuka tersusun dalam waktu maksimal 1,5 detik, sementara teks sudah terbaca sejak awal. Saat sebuah stasiun aktif, objek utamanya muncul dengan sedikit pantulan, sekali saja. Kalau prefers-reduced-motion aktif, matikan gerakan dan pindah panel secara langsung.

## TEMPLATE GAMBAR
Semua gambar menyusul, jadi jangan menunggu file dari saya. Layar perangkat 3D adalah bingkainya: laptop 16:10, HP 9:19.5, arcade 16:9. Tiap gambar punya src, alt, dan device, dan semua src diawali null. Selama null, layar menampilkan nama proyek dengan desain rapi; ukuran file yang dibutuhkan hanya muncul di mode development. Kalau diisi, gambar tampil di layar 3D dan tombol "Lihat gambar" membukanya dalam ukuran besar.
File yang akan saya siapkan di public/projects/:
- mediva-1.webp, mediva-2.webp, benindo.webp, pesisirku.webp, rekomendasi-jurusan.webp, web-imm-solo.webp: 1600x1000
- pilah-yuk.webp: 1920x1080
- pengingat-tugas.webp, ecotrack.webp: 1080x2340

Selama cvUrl null, sembunyikan tombol "Unduh CV". Buat ASET.md berisi daftar file, ukuran, dan cara mengisi src. Tulis di sana bahwa screenshot Klinik Mediva hanya boleh memakai data dummy, bukan data pasien.

## PERFORMA DAN KUALITAS
Teks tampil lebih dulu, 3D dimuat belakangan tanpa layar loading. Batasi dpr maksimal 1.5, pakai instancing untuk objek berulang, render hanya diorama aktif beserta tetangganya, dan hentikan render saat tab tidak terlihat. Tiap stasiun di laptop maksimal 140 ribu segitiga, saat melaju 150 ribu, HP 75 ribu. Draw call maksimal 150 dan 75. Di HP, pakai material yang lebih ringan dan tanpa bayangan real-time. Target 60 fps di laptop dan minimal 30 fps di HP kelas menengah. Kalau WebGL tidak tersedia, tampilkan bingkai gambar 2D.
Kontras WCAG AA, fokus keyboard terlihat, dan game Pilah Yuk! bisa dimainkan dengan keyboard. Metadata, favicon, dan gambar Open Graph lengkap. Target Lighthouse: performa minimal 80, lainnya minimal 90. npm run lint dan npm run build harus lolos.

## PEMERIKSAAN TIAP TAHAP
Ambil screenshot jarak dekat, tiga ukuran layar (360, 768, 1440px), dan satu saat batas warna tepat melewati robot. Bandingkan dengan suasana referensi, sebutkan tiga kelemahan visual terbesar, perbaiki, lalu ambil ulang. Periksa juga teks tertutup atau terpotong dan posisi judul. Jalankan lint, build, dan uji navigasi setelah perubahan terakhir. Laporkan juga hal yang belum bisa dipastikan, misalnya fps di HP asli.

## URUTAN KERJA
Tahap A: BRIEF.md dan CLAUDE.md, token, font, batas terang-gelap, pita, robot, Pembuka, dan Klinik Mediva sampai final. Stasiun lain sementara cukup laptop dan robot.
Tahap B: GAMELAB dan Skripsi.
Tahap C: Pilah Yuk! dan gamenya, Proyek lain, Kontak. Hapus sisa kode railbus dan clay.
Tahap D: /ringkas, panel detail, dan ASET.md.
Tahap E: versi HP, performa, aksesibilitas, SEO, dan cek build. Tutup dengan langkah menghubungkan repo GitHub ke Vercel untuk dikerjakan pemilik.
Berhenti di akhir tiap tahap dan tunggu persetujuan.
