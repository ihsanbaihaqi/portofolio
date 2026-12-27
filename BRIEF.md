# BRIEF

Buatkan website portofolio 3D interaktif untuk saya, dipakai melamar magang sebagai web developer (MagangHub Kemnaker). Kesan pertamanya harus "wah, ini niat banget", tetapi dalam 10 detik HRD paham siapa saya, apa yang saya bangun, dan cara menghubungi saya. Kalau folder ini sudah berisi proyek, lanjutkan dari situ dan ganti temanya.

## LANGKAH NOL
Simpan seluruh brief ini ke BRIEF.md. Buat CLAUDE.md berisi aturan git, token desain, dan tahap yang sedang berjalan, lalu perbarui setiap akhir tahap. Di sesi baru, baca keduanya dulu.

## ATURAN GIT (WAJIB)
Jangan pernah menjalankan git add, git commit, git push, membuat PR, atau deploy ke Vercel. Semua itu saya lakukan manual. Pastikan .claude/settings.json berisi:
{"permissions":{"deny":["Bash(git add:*)","Bash(git commit:*)","Bash(git push:*)","Bash(gh pr:*)","Bash(vercel:*)"]}}
Setiap selesai satu tahap, berhenti, jelaskan singkat file yang berubah, beri saran pesan commit, lalu tunggu saya bilang lanjut.

## STACK
Next.js (App Router), TypeScript, Tailwind CSS, three, @react-three/fiber, @react-three/drei, dengan versi yang saling kompatibel. Halaman statis tanpa backend, siap deploy di Vercel. Semua isi disimpan di src/data/portfolio.ts. Satu file per diorama, dengan komponen bersama untuk laptop, HP, pohon, dan pulau.

## KONSEP: PERJALANAN DENGAN RAILBUS
Satu dunia 3D memanjang ke kanan. Tiap proyek adalah stasiun di atas pulau melayang, dan semua pulau tersambung satu rel. Railbus mungil, terinspirasi kereta yang lewat di tengah kota Solo, berjalan mengikuti scroll dan berhenti di tiap stasiun. Jangan pakai logo atau livery asli. Railbus ini ciri khas website, jadi garap paling detail: roda berputar, badan sedikit miring saat melaju, lampu menyala di panel gelap.
Waktu ikut berjalan dari pagi di pembuka sampai malam di kontak, lewat arah dan warna cahaya.

## GAYA 3D
Seperti mainan clay: sudut membulat, warna solid, material matte, cahaya studio lembut. Bangun semuanya dari geometri di kode (RoundedBox, Lathe, Extrude dengan bevel, Tube). Jangan mengunduh model, tekstur, atau HDR, termasuk preset Environment dari drei; pakai Lightformer.
Tiap diorama punya satu objek utama yang besar, dua sampai tiga objek pendukung, dan beberapa detail kecil yang membuat orang ingin melihat lebih dekat. Skala, arah cahaya, dan tingkat kebulatan sama di semua pulau. Kalau sebuah objek masih terlihat seperti kubus atau silinder polos, berarti belum selesai.

## ISI TIAP STASIUN (Bahasa Indonesia, kalimat singkat, memakai "saya")
1. Pembuka. Judul: Muhammad Ihsan Baihaqi. Subjudul: Web developer fullstack dan programmer Unity dari Solo. Teks: mahasiswa Teknik Informatika Universitas Muhammadiyah Surakarta tahap akhir, mencari magang web developer. Tombol "Lihat proyek", "Versi ringkas", "Unduh CV". Diorama: meja kerja dengan laptop, kopi, tanaman, gamepad, dan railbus yang siap berangkat. Benda bereaksi halus pada kursor.
2. Klinik Mediva. Judul: Skrining ibu hamil di Klinik Mediva. Sistem web pemeriksaan kehamilan (ANC) dan skrining anemia untuk klinik di Ngawi. Peran: Project Manager tim lima orang, sekaligus mengerjakan modul Buku KIA Interaktif. Laravel 11. Link: https://clinicmediva.myhost.id. Diorama: gedung klinik mini yang interiornya terlihat, dengan laptop besar di depan. Ini proyek yang paling menonjol.
3. GAMELAB by Educa. Judul: Dari toko batik sampai wisata pesisir. Magang Frontend Developer, Maret sampai Juni 2026: BenIndo (toko online UMKM batik) dan PesisirKu (situs wisata pesisir, dibangun dari nol). Bootstrap 5. Diorama: toko batik di tepi pantai, kain bermotif kawung yang digambar di kode dan bergoyang pelan, dua laptop.
4. Skripsi. Judul: Bantu siswa memilih jurusan kuliah. Sistem rekomendasi jurusan, sedang dikerjakan. Laravel dengan layanan Python terpisah untuk Random Forest. Link: https://github.com/ihsanbaihaqi/sistem-rekomendasi-prodi. Diorama: papan penunjuk arah jurusan, satu laptop, dan hutan kecil berisi pohon keputusan yang cabangnya menyala bergantian sampai ke satu daun.
5. Pilah Yuk!. Judul: Belajar memilah sampah sambil main. Game edukasi 2D dengan Unity untuk Game Design Competition RAKERNAS IndoCEISS 2026, tim Penghijauan. Link: https://youtu.be/-KtFWiVKLEo. Diorama: mesin arcade dan tiga tempat sampah (organik, anorganik, B3). Pengunjung bisa bermain: enam sampah, pilih tempatnya, yang benar melompat masuk, yang salah memantul kembali, lalu muncul hasil singkat dan tombol ulang.
6. Proyek lain. Judul: Mobile, desain, dan web organisasi. Aplikasi pengingat tugas (Flutter, SQLite), EcoTrack (UI/UX Codefest 002, memimpin tim tiga orang), Web IMM Solo (situs PC IMM Kota Surakarta, dikerjakan bersama seorang senior). Diorama: dua HP dan satu laptop.
7. Kontak. Judul: Mari bekerja sama. Keahlian: Laravel, MySQL, Bootstrap 5, Flutter, Unity/C#, Figma, GitHub. Organisasi: IMM Adam Malik. Email ihsanbe05@gmail.com dengan tombol salin, GitHub https://github.com/ihsanbaihaqi. Diorama: meja kerja yang sama saat malam, lampu menyala, railbus sudah terparkir.

Jangan mengarang angka, hasil, testimoni, penghargaan, atau tanggal. Jangan tampilkan NIM, alamat, atau nomor HP.

## DETAIL PROYEK
Proyek di stasiun 2 sampai 5 punya tombol "Detail" yang membuka panel HTML berisi: masalah, yang saya kerjakan, keputusan teknis, dan pelajaran. Di portfolio.ts semua kolom itu diawali null, dan tombolnya tersembunyi selama kosong. Di akhir tahap 1, beri saya maksimal tiga pertanyaan per proyek, lalu isi dari jawaban saya.

## VERSI RINGKAS
Buat halaman /ringkas: satu halaman HTML biasa tanpa 3D, latar putih, rapi saat dicetak, isinya dari portfolio.ts yang sama. Ini untuk HRD yang terburu-buru dan perangkat lemah. Tautannya selalu terlihat di navigasi.

## NAVIGASI
Scroll horizontal native dengan CSS scroll-snap, satu panel penuh per stasiun. Canvas diam di belakang dan posisi scroll menggerakkan kamera serta railbus. Bisa dengan swipe, trackpad, roda mouse, panah keyboard, dan tombol sebelumnya/berikutnya. Navigasi bawah berbentuk jalur rel dengan nama stasiun, dan posisi saat ini ditandai railbus kecil. Tiap stasiun punya hash URL sendiri, misalnya #klinik-mediva.
Kalau teks lebih tinggi dari layar, panel tetap bisa di-scroll ke bawah. Karena canvas ada di belakang teks, hubungkan event 3D lewat eventSource milik fiber supaya objek bisa diklik tanpa mengganggu swipe.

## WARNA
Tiap panel satu warna latar solid, berpindah halus mengikuti scroll. Latar dibuat dengan CSS dan canvas transparan, supaya warnanya tepat.
- Pembuka #1E3BFF, teks putih
- Klinik Mediva #00564F, teks putih
- GAMELAB #7A1F2B, teks putih
- Skripsi #15182B, teks putih
- Pilah Yuk! #FF8A1F, teks #111111
- Proyek lain #D9CCFF, teks #111111
- Kontak #0E1B52, teks putih

Tombol utama putih dengan teks #111111. Warna objek 3D diambil dari palet ini ditambah krem #FFF1DC dan kuning #FFC93C. Tidak ada gradient neon atau glassmorphism.

## TIPOGRAFI DAN TATA LETAK
Satu keluarga font: Archivo variabel lewat next/font dengan axis wdth. Judul bobot 800, lebar 125, ukuran clamp(32px, 4.2vw, 60px), line-height 1.05, maksimal empat baris, tanpa kata terpotong. Subjudul 20 sampai 24px bobot 600. Isi 17px bobot 400, line-height 1.6, maksimal 55 karakter per baris. Tidak ada teks di bawah 14px.
Grid 12 kolom, lebar isi maksimal 1320px, jarak kelipatan 8px. Mulai 1024px, teks di 5 kolom kiri dan diorama di 7 kolom kanan. Di bawah 1024px, diorama di 45% atas dan teks di bawahnya. Posisi judul sama di semua panel, dan objek 3D tidak boleh menutupi teks.
Semua teks penting berupa HTML. Jangan pakai emoji, progress bar skill, atau efek mengetik.

## GERAKAN
Kamera halus dan tidak memusingkan. Saat pertama dibuka, diorama pembuka tersusun dalam waktu maksimal 1,5 detik, sementara teks sudah terbaca sejak awal. Saat sebuah stasiun aktif, objek utamanya muncul dengan sedikit pantulan, sekali saja. Kalau prefers-reduced-motion aktif, matikan gerakan dan pindah panel secara langsung.

## TEMPLATE GAMBAR
Semua gambar menyusul, jadi jangan menunggu file dari saya. Layar perangkat 3D adalah bingkainya: laptop 16:10, HP 9:19.5, arcade 16:9. Tiap gambar punya src, alt, dan device, dan semua src diawali null. Selama null, layar menampilkan nama proyek dengan desain rapi; ukuran file yang dibutuhkan hanya muncul di mode development. Kalau diisi, gambar tampil di layar 3D dan tombol "Lihat gambar" membukanya dalam ukuran besar.
File yang akan saya siapkan di public/projects/:
- mediva-1.webp, mediva-2.webp, benindo.webp, pesisirku.webp, rekomendasi-jurusan.webp, web-imm-solo.webp: 1600x1000
- pilah-yuk.webp: 1920x1080
- pengingat-tugas.webp, ecotrack.webp: 1080x2340

Selama cvUrl null, sembunyikan tombol "Unduh CV". Buat ASET.md berisi daftar file, ukuran, dan cara mengisi src. Tulis di sana bahwa screenshot Klinik Mediva hanya boleh memakai data dummy, bukan data pasien.

## PERFORMA DAN KUALITAS
Teks tampil lebih dulu, 3D dimuat belakangan tanpa layar loading. Batasi dpr maksimal 1.5, pakai instancing untuk objek berulang, render hanya diorama aktif beserta tetangganya, dan hentikan render saat tab tidak terlihat. Batas per tampilan: 150 draw call dan 150 ribu segitiga di laptop, separuhnya di HP. Di HP, matikan bayangan real-time. Target 60 fps di laptop dan minimal 30 fps di HP kelas menengah. Kalau WebGL tidak tersedia, tampilkan bingkai gambar 2D.
Kontras WCAG AA, fokus keyboard terlihat, dan game Pilah Yuk! bisa dimainkan dengan keyboard. Metadata, favicon, dan gambar Open Graph lengkap. Target Lighthouse: performa minimal 80, lainnya minimal 90. npm run lint dan npm run build harus lolos.

## PEMERIKSAAN TIAP TAHAP
Ambil screenshot dengan Playwright di lebar 360, 768, dan 1440px, lihat hasilnya, lalu perbaiki sebelum melapor. Periksa: ada teks tertutup atau terpotong? Ada objek yang masih polos? Cahaya datar? Komposisi kosong atau terlalu ramai? Judul sejajar di semua panel? Laporkan juga hal yang belum bisa kamu pastikan, misalnya fps di HP asli.

## URUTAN KERJA
Tahap 1: langkah nol, setup, token, file data, scroll horizontal, rel, serta kamera dan railbus yang mengikuti scroll dengan objek sementara. Akhiri dengan pertanyaan detail proyek.
Tahap 2: railbus, diorama pembuka, dan Klinik Mediva sampai final sebagai acuan gaya, lalu tunggu persetujuan saya.
Tahap 3: GAMELAB dan Skripsi.
Tahap 4: Pilah Yuk! beserta gamenya, Proyek lain, dan Kontak.
Tahap 5: halaman /ringkas, panel detail, dan ASET.md.
Tahap 6: versi HP, performa, aksesibilitas, SEO, dan cek build. Tutup dengan langkah menghubungkan repo GitHub ke Vercel untuk saya kerjakan sendiri.

Mulai dari tahap 1.
