export const GUIDE_UPDATED = "Desember 2026";

export const guideSections = [
  {
    id: "safety",
    number: "01",
    label: "Keselamatan",
    title: "Aman sebelum menyalakan api",
    intro:
      "Sistem ini melibatkan api pembakaran gas LPG, uap air bertekanan panas, dan tegangan listrik 24V. Pastikan seluruh poin keselamatan terpenuhi sebelum memulai sesi.",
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
    title: "Jalankan satu sesi pengukusan",
    intro:
      "Ikuti urutan langkah berikut setiap kali memulai produksi. Pilih salah satu metode pengaturan (melalui Web Dashboard atau Panel Kontrol Fisik) agar perintah tidak berbenturan.",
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
    title: "Perawatan berkala perangkat keras",
    intro:
      "Lakukan pemeriksaan dan pembersihan fisik secara rutin agar pembacaan sensor tetap akurat, pergerakan katup gas lancar, dan komponen panel terlindung dari panas maupun uap air.",
  },
] as const;

export type GuideSectionId = (typeof guideSections)[number]["id"];

export interface GuidePoint {
  label: string;
  detail: string;
}

export interface GuideStep {
  title: string;
  body?: string;
  note?: string;
  bullets?: string[];
  points?: GuidePoint[];
}

export const safetySteps: GuideStep[] = [
  {
    title: "Pastikan air kukusan terisi sebelum menyalakan alat",
    body: "Periksa ketinggian air di dasar chamber secara visual sebelum menutup penutup. Alat belum dilengkapi sensor level air otomatis, sehingga air yang habis saat proses berjalan dapat merusak chamber dan sensor suhu.",
  },
  {
    title: "Jauhkan bahan mudah terbakar dari area burner",
    body: "Pastikan kain, kertas pola, plastik, maupun selang gas cadangan tidak berada di bawah rangka atau dekat dengan dua tungku burner di bagian bawah alat.",
  },
  {
    title: "Jangan tinggalkan alat tanpa pengawasan saat burner menyala",
    body: "Tetap berada di area kerja selama proses pre-heating maupun steaming berlangsung hingga sesi selesai atau dijeda dengan aman.",
  },
  {
    title: "Gunakan sarung tangan tahan panas saat membuka tutup chamber",
    body: "Saat notifikasi pembalikan gulungan berbunyi atau sesi selesai, buka penutup secara perlahan dari arah berlawanan dengan wajah karena uap panas dan pipa tetap bertemperatur tinggi.",
  },
  {
    title: "Hentikan operasi jika tercium bau gas atau tekanan tidak wajar",
    body: "Periksa pembacaan pressure gauge (rentang kerja normal 0–60 mbar). Jika tercium bau gas LPG, segera tutup katup tabung gas manual, jangan menyalakan sakelar listrik apa pun, dan buka ventilasi ruangan.",
  },
  {
    title: "Jaga kotak panel kontrol dan adaptor tetap kering",
    body: "Hindari cipratan air langsung ke kotak panel di sisi kanan alat maupun ke stopkontak adaptor 24 VDC.",
  },
];

export const emergencySteps: GuideStep[] = [
  {
    title: "Tekan tombol STOP fisik atau cabut adaptor 24V",
    body: "Jangan menunggu respons dari layar web. Menekan tombol fisik STOP atau mencabut kabel adaptor 24 VDC akan langsung memutus arus ke relay 12V sehingga motorized ball valve menutup jalur gas utama secara otomatis.",
  },
  {
    title: "Tutup katup manual tabung LPG",
    body: "Putar katup pengaman pada regulator tabung gas LPG ke posisi tertutup penuh sebagai pengamanan ganda.",
  },
  {
    title: "Menjauh dari uap dan api",
    body: "Jangan membuka penutup chamber secara paksa saat suhu masih tinggi dan jauhkan orang di sekitar area kerja hingga uap mereda.",
  },
  {
    title: "Amankan area dan hubungi petugas",
    body: "Jika api membesar atau kebocoran gas terus berlangsung, segera tinggalkan ruangan dan hubungi pihak berwenang.",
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

export const operationSyncRules: GuideStep[] = [
  {
    title: "Kunci Sesi Tunggal (First-Trigger Lock)",
    body: "Sesi hanya dapat dimulai dari salah satu antarmuka (Panel Fisik atau Web Dashboard) saat status alat READY. Begitu tombol Mulai / START ditekan dari salah satu sisi, input parameter di kedua sisi otomatis terkunci hingga sesi selesai atau dihentikan.",
  },
  {
    title: "Prioritas Kendali Fisik (Local Hardware Override)",
    body: "Tombol fisik pada panel kontrol selalu memiliki prioritas tertinggi dibandingkan perintah web. Jika tombol fisik STOP / RESET ditekan atau adaptor 24 VDC dicabut, proses langsung berhenti seketika dan status pada web dashboard otomatis mengikuti kondisi alat.",
  },
  {
    title: "Konfirmasi Jarak Dekat untuk Lanjut (Safe Resume)",
    body: "Saat jeda pembalikan gulungan, operator disarankan menekan tombol RESUME langsung dari panel fisik setelah memastikan tutup chamber sudah tertutup rapat guna mencegah pemanasan menyala kembali saat operator masih berada di dekat uap panas.",
  },
];

export const operationSteps: GuideStep[] = [
  {
    title: "Persiapan fisik dan pemeriksaan pra-operasi",
    body: "Pastikan seluruh kesiapan fisik alat terpenuhi sebelum menyalakan sesi.",
    points: [
      {
        label: "Air kukusan",
        detail:
          "Isi air bersih ke dalam chamber secukupnya dan periksa ketinggiannya secara visual.",
      },
      {
        label: "Bahan ecoprint",
        detail:
          "Susun gulungan kain atau kulit di atas rak kukusan, lalu tutup rapat penutup chamber.",
      },
      {
        label: "Gas dan kelistrikan",
        detail:
          "Buka katup manual tabung LPG, pastikan jarum pressure gauge stabil, lalu colokkan adaptor 24 VDC hingga layar LCD panel menampilkan status READY dan web menampilkan indikator ESP32 Terhubung.",
      },
    ],
  },
  {
    title: "Atur parameter sesi (Pilih salah satu: Web atau Panel Fisik)",
    body: "Setelah salah satu tombol Mulai / START ditekan, input pada antarmuka lainnya otomatis terkunci ke mode pemantauan hingga sesi berakhir.",
    points: [
      {
        label: "Opsi A — Melalui Web Dashboard (Disarankan jika Wi-Fi aktif)",
        detail:
          "Pilih jenis bahan (Kain otomatis menargetkan 100°C atau Kulit 60°C), tentukan Durasi pengukusan (30–240 menit), lalu klik Mulai dan konfirmasi dialog.",
      },
      {
        label:
          "Opsi B — Melalui Panel Kontrol Fisik (Tetap berjalan tanpa Wi-Fi)",
        detail:
          "Masukkan nilai target suhu, total waktu pengukusan, dan interval pembalikan gulungan menggunakan keypad 4x4 sesuai panduan di layar LCD, lalu tekan tombol fisik START.",
      },
    ],
  },
  {
    title: "Pemeriksaan keselamatan otomatis dan penyalaan burner",
    body: "Sistem memeriksa kesiapan kedua sensor suhu PT100, sensor api, dan aktuator, lalu membuka motorized ball valve serta memantik api pada kedua tungku burner. Jika api gagal menyala dalam 10 detik, sistem otomatis menutup katup gas dan membunyikan alarm peringatan.",
    note: "Maks. 10 detik",
  },
  {
    title: "Fase pemanasan awal (Pre-heating) dan kestabilan suhu (Steaming)",
    body: "Motor stepper NEMA 17 memutar needle valve secara otomatis untuk memperbesar api hingga mencapai suhu target, lalu mengecilkannya secara presisi guna menjaga suhu tetap stabil di zona target (±2°C). Hitung mundur waktu pengukusan berjalan otomatis setelah suhu target tercapai.",
  },
  {
    title: "Jeda pembalikan gulungan (Balik Gulungan)",
    body: "Ketika waktu hitung mundur mencapai interval pembalikan gulungan, alarm suara panel dan notifikasi web akan aktif dengan status Jeda / Pause.",
    points: [
      {
        label: "Pembalikan gulungan",
        detail:
          "Pakai sarung tangan tahan panas, buka tutup chamber perlahan, balik posisi gulungan kain atau kulit agar penyerapan pigmen merata, lalu tutup kembali chamber dengan rapat.",
      },
      {
        label: "Lanjutkan sesi",
        detail:
          "Tekan tombol fisik RESUME pada panel alat (atau tombol Lanjut di dashboard jika alat terhubung) untuk melanjutkan sisa waktu pengukusan.",
      },
    ],
  },
  {
    title: "Penyelesaian sesi dan pencatatan riwayat",
    body: "Saat sisa waktu mencapai 00:00:00 (atau jika tombol Stop / Reset ditekan lebih awal), motorized ball valve dan needle valve langsung menutup aliran gas, pemanas mati, dan notifikasi 'Steaming Complete' berbunyi. Seluruh data sesi otomatis tersimpan pada tab Riwayat di web dashboard.",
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
    title: "Bersihkan probe sensor suhu PT100",
    body: "Setelah chamber mendingin, lap kedua ujung batang sensor PT100 di dalam ruang kukusan menggunakan kain bersih yang lembut untuk menghilangkan sisa getah daun, zat mordan, atau kerak air agar pembacaan suhu tidak melambat.",
    note: "Setiap selesai sesi",
  },
  {
    title: "Kuras dan keringkan ruang kukusan (Chamber)",
    body: "Buang sisa air rebusan daun dari dasar chamber setelah dingin dan biarkan penutup terbuka beberapa saat agar bagian dalam kering serta tidak memicu korosi pada dinding maupun dudukan sensor.",
    note: "Setiap selesai sesi",
  },
  {
    title: "Periksa kebersihan tungku burner dan jarum pemantik",
    body: "Pastikan lubang api pada kedua tungku burner tidak tersumbat kotoran atau tetesan air, serta bersihkan ujung busi jarum pemantik dan lensa flame sensor dari jelaga agar api selalu terdeteksi cepat saat penyalaan.",
    note: "Mingguan",
  },
  {
    title: "Cek sambungan perpipaan gas dan pembacaan pressure gauge",
    body: "Periksa selang LPG, pipa tembaga, dan seluruh sambungan fitting kuningan menggunakan air sabun untuk memastikan tidak ada gelembung kebocoran halus, serta pastikan jarum pressure gauge kembali ke angka 0 saat katup gas ditutup.",
    note: "Mingguan",
  },
  {
    title: "Periksa kekencangan flexible shaft coupling dan katup jarum",
    body: "Pastikan baut pengunci pada flexible shaft coupling yang menghubungkan motor stepper NEMA 17 dengan tuas needle valve tidak longgar akibat getaran, sehingga putaran pengatur besar kecilnya api tetap presisi tanpa selip.",
    note: "Bulanan",
  },
  {
    title: "Bersihkan kotak panel kontrol dan cek kabel adaptor 24V",
    body: "Dalam kondisi adaptor 24 VDC tercabut dari stopkontak, bersihkan debu di sekitar layar LCD, keypad 4x4, dan ventilasi kotak panel dengan kuas kering. Periksa kondisi isolasi kabel adaptor serta kabel sensor yang mengarah ke chamber agar tidak ada bagian yang terkelupas atau terjepit rangka.",
    note: "Bulanan",
  },
];
