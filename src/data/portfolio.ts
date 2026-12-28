/**
 * Satu-satunya sumber isi website. Halaman 3D dan /ringkas membaca file ini.
 * Kolom bernilai null berarti belum diisi, dan bagian terkait disembunyikan.
 */

export type Device = "laptop" | "phone" | "arcade";

export type ProjectImage = {
  /** Nama yang tampil di layar perangkat selama src masih null. */
  name: string;
  /** Contoh: "/projects/mediva-1.webp" */
  src: string | null;
  alt: string;
  device: Device;
  /** File yang perlu disiapkan di public/projects/. */
  file: string;
};

export type ProjectDetail = {
  problem: string | null;
  work: string | null;
  decisions: string | null;
  lessons: string | null;
};

export type ProjectItem = {
  name: string;
  description: string;
  /** Ditulis di /ringkas kalau terisi. */
  role?: string;
  tech?: string[];
};

export type Fact = { label: string; value: string };

export type StationLink = { label: string; href: string };

export type StationId =
  | "pembuka"
  | "klinik-mediva"
  | "gamelab"
  | "skripsi"
  | "pilah-yuk"
  | "proyek-lain"
  | "kontak";

export type Station = {
  /** Dipakai sebagai hash URL. */
  id: StationId;
  /** Nama di navigasi garis data. */
  nav: string;
  /** Label kecil di atas judul. */
  plate: string;
  title: string;
  subtitle: string;
  /** Peran di proyek, untuk /ringkas. */
  role?: string;
  body: string | null;
  items: ProjectItem[];
  tech: string[];
  links: StationLink[];
  images: ProjectImage[];
  /** null untuk stasiun yang memang tidak punya panel detail. */
  detail: ProjectDetail | null;
  tone: Tone;
  /** Bagian judul yang memakai warna aksen. */
  accent: string;
  /** Kartu keterangan di sekitar objek 3D, maksimal tiga. Di bawah 1024px menjadi baris biasa. */
  cards: Fact[];
  /** Isi `body` dan `items` sudah ada di kartu, jadi tidak ditulis dua kali di halaman 3D. */
  textInCards?: boolean;
};

/** Dua sisi website. Panel berselang-seling di antara keduanya. */
export const tones = {
  light: { bg: "#F4F6FA", fg: "#0B1020", accent: "#C93A00" },
  dark: { bg: "#0A0E1A", fg: "#F5F7FB", accent: "#FF7A45" },
} as const;
export type Tone = keyof typeof tones;

const emptyDetail = (): ProjectDetail => ({
  problem: null,
  work: null,
  decisions: null,
  lessons: null,
});

export const imageSize: Record<Device, { width: number; height: number }> = {
  laptop: { width: 1600, height: 1000 },
  phone: { width: 1080, height: 2340 },
  arcade: { width: 1920, height: 1080 },
};

export const profile = {
  name: "Muhammad Ihsan Baihaqi",
  shortName: "Ihsan Baihaqi",
  role: "Web developer fullstack dan programmer Unity dari Solo",
  summary:
    "Saya mahasiswa Teknik Informatika Universitas Muhammadiyah Surakarta tahap akhir. Saya sedang mencari magang web developer.",
  email: "ihsanbe05@gmail.com",
  github: "https://github.com/ihsanbaihaqi",
  skills: ["Laravel", "MySQL", "Bootstrap 5", "Flutter", "Unity/C#", "Figma", "GitHub"],
  organization: "IMM Adam Malik",
  /** Contoh: "/cv-muhammad-ihsan-baihaqi.pdf" */
  cvUrl: null as string | null,
};

export const stations: Station[] = [
  {
    id: "pembuka",
    nav: "Pembuka",
    plate: "Mencari magang web developer",
    title: profile.name,
    subtitle: profile.role,
    body: profile.summary,
    items: [],
    tech: [],
    links: [],
    images: [],
    detail: null,
    tone: "light",
    accent: "Baihaqi",
    cards: [],
  },
  {
    id: "klinik-mediva",
    nav: "Klinik Mediva",
    plate: "Klinik Mediva",
    title: "Skrining ibu hamil di Klinik Mediva",
    subtitle:
      "Sistem web pemeriksaan kehamilan (ANC) dan skrining anemia untuk klinik di Ngawi.",
    role: "Project Manager tim lima orang, sekaligus mengerjakan modul Buku KIA Interaktif",
    body: null,
    items: [],
    tech: ["Laravel 11"],
    links: [{ label: "Buka situs", href: "https://clinicmediva.myhost.id" }],
    images: [
      {
        name: "Klinik Mediva",
        src: null,
        alt: "Tampilan sistem web Klinik Mediva",
        device: "laptop",
        file: "mediva-1.webp",
      },
      {
        name: "Buku KIA Interaktif",
        src: null,
        alt: "Tampilan modul Buku KIA Interaktif di sistem Klinik Mediva",
        device: "laptop",
        file: "mediva-2.webp",
      },
    ],
    detail: emptyDetail(),
    tone: "dark",
    accent: "Klinik Mediva",
    cards: [
      { label: "Peran", value: "Project Manager, tim lima orang" },
      { label: "Modul saya", value: "Buku KIA Interaktif" },
      { label: "Teknologi", value: "Laravel 11" },
    ],
  },
  {
    id: "gamelab",
    nav: "GAMELAB",
    plate: "GAMELAB by Educa",
    title: "Dari toko batik sampai wisata pesisir",
    subtitle: "Saya magang sebagai Frontend Developer, Maret sampai Juni 2026.",
    role: "Frontend Developer",
    body: null,
    items: [
      { name: "BenIndo", description: "Toko online UMKM batik." },
      {
        name: "PesisirKu",
        description: "Situs wisata pesisir, saya bangun dari nol.",
      },
    ],
    tech: ["Bootstrap 5"],
    links: [],
    images: [
      {
        name: "BenIndo",
        src: null,
        alt: "Tampilan toko online batik BenIndo",
        device: "laptop",
        file: "benindo.webp",
      },
      {
        name: "PesisirKu",
        src: null,
        alt: "Tampilan situs wisata pesisir PesisirKu",
        device: "laptop",
        file: "pesisirku.webp",
      },
    ],
    detail: emptyDetail(),
    tone: "light",
    accent: "wisata pesisir",
    cards: [
      { label: "BenIndo", value: "Toko online UMKM batik" },
      { label: "PesisirKu", value: "Situs wisata pesisir, saya bangun dari nol" },
      { label: "Teknologi", value: "Bootstrap 5" },
    ],
    textInCards: true,
  },
  {
    id: "skripsi",
    nav: "Skripsi",
    plate: "Skripsi",
    title: "Bantu siswa memilih jurusan kuliah",
    subtitle: "Sistem rekomendasi jurusan, sedang saya kerjakan.",
    role: "Merancang sistem, menyusun survei mahasiswa, dan membangun aplikasi webnya",
    body: "Aplikasi webnya memakai Laravel. Perhitungan Random Forest berjalan di layanan Python yang terpisah.",
    items: [],
    tech: ["Laravel", "Python", "Random Forest"],
    links: [
      {
        label: "Lihat kode di GitHub",
        href: "https://github.com/ihsanbaihaqi/sistem-rekomendasi-prodi",
      },
    ],
    images: [
      {
        name: "Rekomendasi Jurusan",
        src: null,
        alt: "Tampilan sistem rekomendasi jurusan kuliah",
        device: "laptop",
        file: "rekomendasi-jurusan.webp",
      },
    ],
    detail: {
      problem: "Banyak siswa SMA bingung memilih jurusan kuliah yang cocok dengan minat dan kemampuannya.",
      work: "Saya merancang sistemnya, menyusun survei mahasiswa untuk data latih, dan membangun aplikasi webnya.",
      decisions:
        "Saya memilih Random Forest karena bisa mengolah nilai dan minat sekaligus, serta menunjukkan faktor yang paling berpengaruh.",
      lessons: null,
    },
    tone: "dark",
    accent: "jurusan kuliah",
    cards: [
      { label: "Aplikasi web", value: "Laravel" },
      { label: "Machine learning", value: "Random Forest, layanan Python" },
    ],
    textInCards: true,
  },
  {
    id: "pilah-yuk",
    nav: "Pilah Yuk!",
    plate: "Pilah Yuk!",
    title: "Belajar memilah sampah sambil main",
    subtitle: "Game edukasi 2D yang saya buat dengan Unity bersama tim Penghijauan.",
    role: "Membuat game bersama tim Penghijauan",
    body: "Kami membuatnya untuk Game Design Competition RAKERNAS IndoCEISS 2026.",
    items: [],
    tech: ["Unity", "C#"],
    links: [{ label: "Tonton video", href: "https://youtu.be/-KtFWiVKLEo" }],
    images: [
      {
        name: "Pilah Yuk!",
        src: null,
        alt: "Tampilan permainan Pilah Yuk!",
        device: "arcade",
        file: "pilah-yuk.webp",
      },
    ],
    detail: emptyDetail(),
    tone: "light",
    accent: "sambil main",
    cards: [{ label: "Teknologi", value: "Unity, C#" }],
  },
  {
    id: "proyek-lain",
    nav: "Proyek lain",
    plate: "Proyek lain",
    title: "Mobile, desain, dan web organisasi",
    subtitle: "Tiga proyek lain yang pernah saya kerjakan.",
    body: null,
    items: [
      {
        name: "Aplikasi pengingat tugas",
        description: "Aplikasi mobile.",
        tech: ["Flutter", "SQLite"],
      },
      {
        name: "EcoTrack",
        description: "UI/UX untuk Codefest 002.",
        role: "Memimpin tim tiga orang",
      },
      {
        name: "Web IMM Solo",
        description: "Situs PC IMM Kota Surakarta.",
        role: "Mengerjakan situsnya bersama seorang senior",
      },
    ],
    tech: [],
    links: [],
    images: [
      {
        name: "Pengingat Tugas",
        src: null,
        alt: "Tampilan aplikasi pengingat tugas",
        device: "phone",
        file: "pengingat-tugas.webp",
      },
      {
        name: "EcoTrack",
        src: null,
        alt: "Tampilan desain aplikasi EcoTrack",
        device: "phone",
        file: "ecotrack.webp",
      },
      {
        name: "Web IMM Solo",
        src: null,
        alt: "Tampilan situs PC IMM Kota Surakarta",
        device: "laptop",
        file: "web-imm-solo.webp",
      },
    ],
    detail: null,
    tone: "dark",
    accent: "web organisasi",
    cards: [
      { label: "Pengingat Tugas", value: "Aplikasi mobile dengan Flutter dan SQLite" },
      { label: "EcoTrack", value: "UI/UX untuk Codefest 002, saya memimpin tim tiga orang" },
      { label: "Web IMM Solo", value: "Situs PC IMM Kota Surakarta, saya kerjakan bersama seorang senior" },
    ],
    textInCards: true,
  },
  {
    id: "kontak",
    nav: "Kontak",
    plate: "Kontak",
    title: "Mari bekerja sama",
    subtitle: "Saya siap magang sebagai web developer.",
    body: null,
    items: [
      { name: "Keahlian", description: profile.skills.join(", ") },
      { name: "Organisasi", description: profile.organization },
    ],
    tech: [],
    links: [],
    images: [],
    detail: null,
    tone: "light",
    accent: "bekerja sama",
    cards: [],
  },
];

/* ---------- Game mini Pilah Yuk! ---------- */

export type BinId = "organik" | "anorganik" | "b3";
export type TrashId = "daun" | "pisang" | "botol" | "kaleng" | "baterai" | "lampu";
export type Trash = { id: TrashId; name: string; bin: BinId; /** Muncul kalau jawaban salah. */ hint: string };

export const sorting: { note: string; intro: string; bins: { id: BinId; name: string }[]; trash: Trash[] } = {
  note: "Versi mini untuk website ini",
  intro: "Pilih tempat sampahnya. B3 adalah bahan berbahaya dan beracun.",
  bins: [
    { id: "organik", name: "Organik" },
    { id: "anorganik", name: "Anorganik" },
    { id: "b3", name: "B3" },
  ],
  trash: [
    { id: "daun", name: "Daun kering", bin: "organik", hint: "Daun kering berasal dari tumbuhan dan mudah membusuk." },
    { id: "pisang", name: "Kulit pisang", bin: "organik", hint: "Kulit pisang adalah sisa makanan yang bisa menjadi kompos." },
    { id: "botol", name: "Botol plastik", bin: "anorganik", hint: "Botol plastik sulit membusuk, tetapi bisa didaur ulang." },
    { id: "kaleng", name: "Kaleng", bin: "anorganik", hint: "Kaleng terbuat dari logam yang bisa dilebur lagi." },
    { id: "baterai", name: "Baterai", bin: "b3", hint: "Baterai mengandung bahan kimia yang berbahaya." },
    { id: "lampu", name: "Lampu bekas", bin: "b3", hint: "Lampu bekas mudah pecah dan bisa mengandung merkuri." },
  ],
};

export const LAST_STATION = stations.length - 1;

/** Isi panel detail yang sudah terisi, sesuai urutan bacanya. */
export function detailRows({ detail }: Station): Fact[] {
  const rows: [string, string | null | undefined][] = [
    ["Masalah", detail?.problem],
    ["Yang saya kerjakan", detail?.work],
    ["Keputusan teknis", detail?.decisions],
    ["Pelajaran", detail?.lessons],
  ];
  return rows.flatMap(([label, value]) => (value ? [{ label, value }] : []));
}

/** Gambar yang src-nya sudah terisi. */
export const filledImages = ({ images }: Station) => images.flatMap((image) => (image.src ? [{ ...image, src: image.src }] : []));
