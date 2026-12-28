# Aset yang perlu disiapkan

Website tetap rapi tanpa file ini. Selama gambar belum ada, layar perangkat menampilkan nama proyek, dan tombol "Lihat gambar" serta "Unduh CV" tidak muncul.

## Penting: screenshot Klinik Mediva
Screenshot Klinik Mediva **hanya boleh memakai data dummy**, bukan data pasien. Periksa nama, NIK, tanggal lahir, alamat, nomor HP, dan hasil pemeriksaan di setiap gambar. Mengaburkan data asli tidak cukup. Buat akun dan data contoh, lalu ambil screenshot dari sana.

File di folder `public` bisa dibuka siapa saja, dan yang sudah di-push tetap ada di riwayat git. Jadi periksa gambarnya sebelum disimpan di sana.

## Daftar gambar
Simpan semua di `public/projects/`. Kalau foldernya belum ada, buat dulu.

| File | Ukuran (piksel) | Tampil di | Isi |
|---|---|---|---|
| `mediva-1.webp` | 1600 x 1000 | Layar laptop dan "Lihat gambar" | Klinik Mediva, data dummy |
| `mediva-2.webp` | 1600 x 1000 | "Lihat gambar" saja | Buku KIA Interaktif, data dummy |
| `benindo.webp` | 1600 x 1000 | Layar laptop dan "Lihat gambar" | BenIndo |
| `pesisirku.webp` | 1600 x 1000 | Layar laptop dan "Lihat gambar" | PesisirKu |
| `rekomendasi-jurusan.webp` | 1600 x 1000 | Layar laptop dan "Lihat gambar" | Sistem rekomendasi jurusan |
| `pilah-yuk.webp` | 1920 x 1080 | Layar mesin arcade dan "Lihat gambar" | Permainan Pilah Yuk! |
| `pengingat-tugas.webp` | 1080 x 2340 | Layar HP dan "Lihat gambar" | Aplikasi pengingat tugas |
| `ecotrack.webp` | 1080 x 2340 | Layar HP dan "Lihat gambar" | Desain EcoTrack |
| `web-imm-solo.webp` | 1600 x 1000 | Layar laptop dan "Lihat gambar" | Web IMM Solo |

- Ukurannya harus tepat. Kalau perbandingannya berbeda, gambar akan tertarik di layar 3D.
- Usahakan tiap file di bawah 300 KB supaya website tetap ringan. Untuk mengubah PNG menjadi WebP bisa memakai https://squoosh.app.
- Di gambar HP, bagian tengah atas tertutup kamera depan. Jangan taruh teks penting di sana.
- Nama file memakai huruf kecil semua. Huruf besar dan kecil dibedakan setelah website online.

## Mengisi src
1. Simpan gambar di `public/projects/`.
2. Buka `src/data/portfolio.ts`, lalu cari nama filenya, misalnya `mediva-1.webp`.
3. Ganti `src: null` di blok yang sama. Alamatnya dimulai dari `/projects/`, tanpa `public`.

Sebelum:
```ts
{
  name: "Klinik Mediva",
  src: null,
  alt: "Tampilan sistem web Klinik Mediva",
  device: "laptop",
  file: "mediva-1.webp",
},
```
Sesudah:
```ts
{
  name: "Klinik Mediva",
  src: "/projects/mediva-1.webp",
  alt: "Tampilan sistem web Klinik Mediva",
  device: "laptop",
  file: "mediva-1.webp",
},
```
Sesuaikan juga `alt` dengan isi gambarnya. Gambar boleh diisi satu per satu.

## Mengisi cvUrl
1. Simpan CV sebagai `public/cv-muhammad-ihsan-baihaqi.pdf`. Hapus dulu NIM, alamat, dan nomor HP dari versi yang ditaruh di website, karena siapa saja bisa mengunduhnya.
2. Di `src/data/portfolio.ts`, bagian `profile`, ganti:
```ts
cvUrl: null as string | null,
```
menjadi:
```ts
cvUrl: "/cv-muhammad-ihsan-baihaqi.pdf" as string | null,
```
Tombol "Unduh CV" muncul di Pembuka dan di halaman /ringkas.

## Memeriksa hasilnya
Jalankan `npm run dev`, lalu buka http://localhost:3000. Kalau layar masih menampilkan nama proyek, alamat di `src` salah atau filenya belum ada.

Untuk uji otomatis, biarkan server menyala dan jalankan di terminal lain:
```
node scripts/detail.mjs http://localhost:3000 shots/aset
```
