export const GUIDE_UPDATED = "Desember 2026";

export const guideSections = [
  {
    id: "safety",
    number: "01",
    label: "Keselamatan",
    title: "Aman sebelum menyalakan api",
    intro:
      "Api, uap, dan gas selalu ada selama sesi berjalan. Baca bab ini sebelum menyalakan burner pertama kali.",
  },
  {
    id: "network",
    number: "02",
    label: "Jaringan",
    title: "Pastikan alat terhubung",
    intro:
      "Dashboard hanya bisa memantau saat alat mengirim kabar. Bab ini menjelaskan arti badge koneksi dan cara memulihkannya.",
  },
  {
    id: "operation",
    number: "03",
    label: "Pengoperasian",
    title: "Jalankan satu sesi",
    intro:
      "Urutan yang sama setiap sesi. Periksa semua parameter sebelum menekan Mulai, karena input terkunci setelah sesi berjalan.",
  },
  {
    id: "troubleshooting",
    number: "04",
    label: "Troubleshooting",
    title: "Atasi masalah umum",
    intro:
      "Mulai dari gejala yang terlihat di dashboard. Untuk bau gas, asap, atau air di panel, langsung ikuti Bab 01 — Keselamatan.",
  },
  {
    id: "maintenance",
    number: "05",
    label: "Maintenance",
    title: "Rawat alat setelah dipakai",
    intro:
      "Pemeriksaan fisik dilakukan di alat. Dashboard hanya mencatat data yang dikirim sensor.",
  },
] as const;

export type GuideSectionId = (typeof guideSections)[number]["id"];

export interface GuideStep {
  title: string;
  body?: string;
  note?: string;
  bullets?: string[];
}

export const safetySteps: GuideStep[] = [
  {
    title: "Jangan tinggalkan alat saat burner menyala",
    body: "Tetap berada di area kerja sampai sesi dijeda atau selesai.",
  },
  {
    title: "Pakai pelindung panas sebelum membuka penutup",
    body: "Tunggu uap mereda, buka perlahan, dan jauhkan wajah dari bukaan. Penutup dan pipa tetap panas setelah api mati.",
  },
  {
    title: "Jauhkan bahan mudah terbakar dari burner",
    body: "Kain, kertas, dan tabung gas tidak boleh berada di bawah atau dekat jalur api.",
  },
  {
    title: "Berhenti jika tercium bau gas",
    body: "Tutup katup gas, jangan menyalakan api atau sakelar, lalu buka ventilasi ruangan.",
  },
  {
    title: "Jaga panel listrik tetap kering",
    body: "Bersihkan panel dengan kain kering dan jauhkan kabel serta stopkontak dari percikan air. APAR hanya untuk api kecil dan bila terlatih.",
  },
];

export const emergencySteps: GuideStep[] = [
  {
    title: "Hentikan proses",
    body: "Tekan Stop/Reset di dashboard. Bila tidak merespons, hentikan dari panel alat.",
  },
  {
    title: "Tutup gas",
    body: "Tutup katup manual di tabung atau regulator.",
  },
  {
    title: "Menjauh dari uap",
    body: "Jangan buka penutup. Jauhkan orang dari sisi bukaan sampai uap mereda.",
  },
  {
    title: "Evakuasi bila perlu",
    body: "Ada api, asap, atau bau gas yang kuat? Tinggalkan area dan hubungi petugas.",
  },
];

export type NetworkStatusTone = "waiting" | "online" | "offline";

export interface NetworkStatus {
  label: string;
  tone: NetworkStatusTone;
  body: string;
}

export const networkStatuses: NetworkStatus[] = [
  {
    label: "Menunggu",
    tone: "waiting",
    body: "Alat belum mengirim kabar ke browser ini. Tunggu sampai 25 detik; bila tetap, periksa daya dan Wi-Fi alat.",
  },
  {
    label: "Terhubung",
    tone: "online",
    body: "Kabar alat masuk dalam 25 detik terakhir. Tombol kontrol aktif bila parameter valid.",
  },
  {
    label: "Terputus",
    tone: "offline",
    body: "Tidak ada kabar lebih dari 25 detik. Bukaan gas tampil 0%, kontrol nonaktif, data terakhir tetap terlihat.",
  },
];

export const networkRecoverySteps: GuideStep[] = [
  {
    title: "Periksa router",
    body: "Router menyala dan perangkat lain bisa terhubung ke internet.",
  },
  {
    title: "Dekatkan alat ke router",
    body: "Sinyal lemah membuat kabar putus-putus. Jangan membuka panel alat.",
  },
  {
    title: "Restart alat",
    body: "Matikan alat selama 10 detik, lalu nyalakan lagi. Jangan lakukan ini saat sesi berjalan.",
  },
  {
    title: "Tunggu badge Terhubung",
    body: "Buka dashboard dan tunggu sampai 25 detik.",
  },
];

export const operationSteps: GuideStep[] = [
  {
    title: "Periksa sebelum mulai",
    bullets: [
      "Air cukup — periksa levelnya secara visual. Dashboard tidak menampilkan level air.",
      "Gas dan ventilasi — katup terbuka, selang tidak bocor, dan ruangan berventilasi.",
      "Alat terhubung — badge Terhubung tampil di dashboard.",
    ],
  },
  {
    title: "Pilih bahan",
    body: "Kain otomatis menargetkan 100°C, kulit 60°C. Target tidak diisi manual.",
  },
  {
    title: "Atur durasi",
    body: "Isi 30–240 menit dengan langkah 5 menit. Setelah sesi berjalan, durasi tidak bisa diubah.",
  },
  {
    title: "Tekan Mulai",
    body: "Periksa bahan, target, dan durasi pada dialog konfirmasi, lalu pilih Lanjut Mulai.",
  },
  {
    title: "Pantik api",
    body: "Kedua burner harus menyala dalam 10 detik. Bila gagal, alat mengunci diri (LOCKOUT) dan gas ditutup.",
    note: "Maks. 10 detik",
  },
  {
    title: "Pantau suhu",
    body: "Suhu aktual harus mengejar target dan stabil dalam ±2°C. Selama berada di zona ini, timer pengukusan berjalan.",
    bullets: [
      "Jeda — menutup gas dan menghentikan hitungan.",
      "Lanjut — meneruskan sesi dari sisa waktu; hanya aktif saat alat terhubung.",
    ],
  },
  {
    title: "Selesaikan sesi",
    body: "Sesi selesai saat timer habis, atau tekan Stop/Reset untuk mengakhiri lebih awal dan kembali ke status Siap.",
    note: "Tercatat di Riwayat",
  },
];

export interface TroubleshootingItem {
  symptom: string;
  cause: string;
  action: string;
}

export const troubleshootingItems: TroubleshootingItem[] = [
  {
    symptom: "Badge Menunggu, data kosong",
    cause: "Browser baru dibuka atau alat belum mengirim kabar.",
    action:
      "Tunggu 25 detik, lalu muat ulang sekali. Bila tetap, periksa daya dan Wi-Fi alat.",
  },
  {
    symptom: "Badge Terputus",
    cause: "Tidak ada kabar lebih dari 25 detik.",
    action:
      "Periksa router, daya, dan jarak alat ke router. Jangan mulai sesi sampai badge Terhubung.",
  },
  {
    symptom: "Tombol Mulai tidak aktif",
    cause: "Alat offline, sesi masih berjalan, atau durasi di luar 30–240 menit.",
    action: "Periksa badge dan durasi. Akhiri sesi lama dengan Stop/Reset bila perlu.",
  },
  {
    symptom: "Api gagal menyala",
    cause: "Gas tertutup atau habis, atau pemantik gagal.",
    action:
      "Alat masuk LOCKOUT dan gas ditutup. Periksa gas dan pemantik; lanjutkan hanya bila aman, jika tidak tekan Stop/Reset.",
  },
  {
    symptom: "Api padam saat proses",
    cause: "Pasokan gas terganggu atau api tertiup.",
    action:
      "Gas ditutup otomatis. Periksa kompor dan ventilasi; lanjutkan setelah aman, hentikan bila berulang.",
  },
  {
    symptom: "LOCKOUT tidak kembali ke Siap",
    cause: "Penyebab pengaman belum diperiksa.",
    action:
      "Periksa gas, api, dan area kerja. Tekan Stop/Reset setelah aman; bila tetap, matikan alat dan hubungi teknisi.",
  },
  {
    symptom: "Suhu tidak naik atau naik tanpa kendali",
    cause: "Penutup terbuka, uap bocor, air kurang, gas lemah, atau sensor bermasalah.",
    action:
      "Hentikan sesi, lalu periksa penutup, air, dan gas. Jangan lanjutkan bila suhu tidak masuk akal.",
  },
  {
    symptom: "Bacaan dua sensor suhu jauh berbeda",
    cause: "Sensor, kabel, atau konektor PT100 bermasalah.",
    action:
      "Hentikan sesi dan jangan kalibrasi sendiri. Catat selisihnya, lalu hubungi teknisi.",
  },
  {
    symptom: "Riwayat sesi kosong",
    cause: "Belum ada sesi yang selesai, atau data gagal tersimpan.",
    action:
      "Selesaikan sesi dengan Stop/Reset. Bila tetap kosong, catat waktunya dan hubungi admin.",
  },
];

export const stopConditions = [
  "Bau gas tidak hilang setelah ventilasi dibuka.",
  "Asap atau api di luar ruang bakar.",
  "Air berada di dekat panel, kabel, atau stopkontak.",
  "Suhu terus naik meski burner sudah mati.",
];

export const maintenanceSteps: GuideStep[] = [
  {
    title: "Setiap sesi",
    bullets: [
      "Buang kondensat dan keringkan area sekitar alat.",
      "Bersihkan tumpahan sebelum meninggalkan alat.",
      "Pastikan status kembali Siap.",
    ],
  },
  {
    title: "Harian",
    bullets: [
      "Periksa air bersih dan cukup.",
      "Periksa selang, regulator, dan bau gas.",
      "Ventilasi terbuka; burner bersih; panel dan kabel kering.",
      "Badge menunjukkan Terhubung.",
    ],
  },
  {
    title: "Mingguan",
    bullets: [
      "Bersihkan penutup dan ruang uap sesuai SOP.",
      "Periksa kabel dan konektor sensor (PT100).",
      "Uji Stop/Reset dari panel alat.",
    ],
  },
  {
    title: "Bulanan",
    bullets: [
      "Bersihkan endapan air mengikuti kualitas air setempat.",
      "Periksa jalur gas dan grounding oleh teknisi.",
    ],
  },
  {
    title: "Oleh teknisi",
    bullets: [
      "Kalibrasi sensor suhu (PT100) dengan alat pembanding.",
      "Update firmware hanya saat alat idle; jangan putus daya selama update, dan catat versi serta tanggalnya.",
    ],
  },
];
