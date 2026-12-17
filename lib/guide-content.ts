export const GUIDE_UPDATED = "Desember 2026";

export const guideSections = [
  {
    id: "safety",
    number: "01",
    label: "Keselamatan",
    title: "Aman sebelum menyalakan api",
    intro:
      "Sistem ini melibatkan tiga hal sekaligus — api pembakaran gas LPG; uap air bertekanan panas; dan tegangan listrik 24V. Pastikan seluruh poin keselamatan terpenuhi sebelum memulai sesi.",
  },
  {
    id: "network",
    number: "02",
    label: "Jaringan",
    title: "Pastikan alat terhubung",
    intro:
      "Dashboard hanya bisa memantau saat alat mengirim kabar — bab ini menjelaskan arti badge koneksi dan cara memulihkannya.",
  },
  {
    id: "operation",
    number: "03",
    label: "Pengoperasian",
    title: "Jalankan satu sesi pengukusan",
    intro: "Lima langkah untuk menjalankan satu sesi pengukusan — dari persiapan sampai selesai.",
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
      "Lakukan pemeriksaan dan pembersihan fisik secara rutin — agar pembacaan sensor tetap akurat; pergerakan katup gas lancar; dan komponen panel terlindung dari panas maupun uap air.",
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
    body: "Periksa ketinggian air di dasar chamber secara visual sebelum menutup penutup. Alat belum dilengkapi sensor level air otomatis — air yang habis saat proses berjalan dapat merusak chamber dan sensor suhu.",
  },
  {
    title: "Jauhkan bahan mudah terbakar dari area burner",
    body: "Pastikan kain, kertas pola, plastik, maupun selang gas cadangan tidak berada di bawah rangka — jauhkan dari dua tungku burner di bagian bawah alat.",
  },
  {
    title: "Jangan tinggalkan alat tanpa pengawasan saat burner menyala",
    body: "Tetap berada di area kerja selama proses pre-heating maupun steaming berlangsung; jangan pergi sebelum sesi selesai atau dijeda dengan aman.",
  },
  {
    title: "Gunakan sarung tangan tahan panas saat membuka tutup chamber",
    body: "Saat sesi selesai, buka penutup secara perlahan dari arah berlawanan dengan wajah — uap panas dan pipa tetap bertemperatur tinggi.",
  },
  {
    title: "Hentikan operasi jika tercium bau gas atau tekanan tidak wajar",
    body: "Periksa pembacaan pressure gauge (rentang kerja normal 0–60 mbar). Jika tercium bau gas LPG — segera tutup katup tabung gas manual, jangan menyalakan sakelar listrik apa pun, dan buka ventilasi ruangan.",
  },
  {
    title: "Jaga kotak panel kontrol dan adaptor tetap kering",
    body: "Hindari cipratan air langsung ke kotak panel di sisi kanan alat maupun ke stopkontak adaptor 24 VDC — keduanya harus tetap kering.",
  },
];

export const emergencySteps: GuideStep[] = [
  {
    title: "Tekan tombol STOP fisik atau cabut adaptor 24V",
    body: "Jangan menunggu respons dari layar web. Menekan tombol fisik STOP atau mencabut kabel adaptor 24 VDC akan langsung memutus arus ke relay 12V — motorized ball valve menutup jalur gas utama secara otomatis.",
  },
  {
    title: "Tutup katup manual tabung LPG",
    body: "Putar katup pengaman pada regulator tabung gas LPG ke posisi tertutup penuh — sebagai pengamanan ganda.",
  },
  {
    title: "Menjauh dari uap dan api",
    body: "Jangan membuka penutup chamber secara paksa saat suhu masih tinggi; jauhkan orang di sekitar area kerja hingga uap mereda.",
  },
  {
    title: "Amankan area dan hubungi petugas",
    body: "Jika api membesar atau kebocoran gas terus berlangsung — segera tinggalkan ruangan dan hubungi pihak berwenang.",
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
    body: "Alat belum mengirim kabar ke browser ini — tunggu sampai 25 detik; bila tetap, periksa daya dan Wi-Fi alat.",
  },
  {
    label: "Terhubung",
    tone: "online",
    body: "Kabar alat masuk dalam 25 detik terakhir; tombol kontrol aktif bila parameter valid.",
  },
  {
    label: "Terputus",
    tone: "offline",
    body: "Tidak ada kabar lebih dari 25 detik — bukaan gas tampil 0%, kontrol nonaktif, data terakhir tetap terlihat.",
  },
];

export const networkRecoverySteps: GuideStep[] = [
  {
    title: "Periksa router",
    body: "Router menyala dan perangkat lain bisa terhubung ke internet.",
  },
  {
    title: "Dekatkan alat ke router",
    body: "Sinyal lemah membuat kabar putus-putus — jangan membuka panel alat.",
  },
  {
    title: "Restart alat",
    body: "Matikan alat selama 10 detik, lalu nyalakan lagi; jangan lakukan ini saat sesi berjalan.",
  },
  {
    title: "Tunggu badge Terhubung",
    body: "Buka dashboard dan tunggu sampai 25 detik.",
  },
];

export const operationSteps: GuideStep[] = [
  {
    title: "Siapkan alat",
    body: "Pastikan kesiapan fisik berikut terpenuhi sebelum menyalakan sesi.",
    points: [
      {
        label: "Air kukusan",
        detail:
          "Isi air bersih ke dalam chamber secukupnya; periksa ketinggiannya secara visual.",
      },
      {
        label: "Bahan ecoprint",
        detail:
          "Tata kain atau kulit ecoprint dengan rapi langsung di tempat kukusan persegi panjang (sekitar 1,5 meter); lalu tutup rapat penutup chamber.",
      },
      {
        label: "Gas dan kelistrikan",
        detail:
          "Buka katup manual tabung LPG; pastikan jarum pressure gauge stabil. Colokkan adaptor 24 VDC sampai panel menampilkan READY — bila memakai dashboard, pastikan indikator ESP32 menunjukkan Terhubung.",
      },
    ],
  },
  {
    title: "Atur sesi, lalu tekan Mulai",
    body: "Pilih satu cara saja — dashboard atau panel fisik; setelah Mulai/START ditekan, cara lainnya hanya bisa memantau sampai sesi selesai.",
    points: [
      {
        label: "Lewat Web Dashboard",
        detail:
          "Pilih jenis bahan (Kain otomatis menargetkan 100°C atau Kulit 60°C); tentukan durasi pengukusan (30–240 menit); lalu klik Mulai dan konfirmasi dialog.",
      },
      {
        label: "Lewat Panel Kontrol Fisik",
        detail:
          "Masukkan target suhu dan total waktu pengukusan menggunakan keypad 4x4 sesuai panduan di layar LCD; lalu tekan tombol fisik START.",
      },
    ],
  },
  {
    title: "Putar kedua knop kompor",
    body: "Pemantik bekerja selama 25 detik setelah Mulai/START ditekan. Selama itu, putar tiap knop kompor sekitar 1/4 putaran sampai terdengar satu bunyi “klek”. Jika api pada tungku itu belum menyala, ulangi putaran seperempatnya selama pemantik masih bekerja. Begitu api menyala, putar knop sampai penuh, sekitar 180°. Tetap berada di dekat kompor selama proses ini — sekalipun Mulai ditekan dari dashboard. Jika dalam 25 detik api tetap tidak menyala, sistem menutup gas dan alarm berbunyi; periksa tabung, selang, dan ventilasi sebelum mencoba lagi.",
    note: "Pemantik 25 detik",
  },
  {
    title: "Pantau suhu sampai stabil",
    body: "Api akan dibesarkan dan dikecilkan otomatis agar suhu mencapai target dan stabil dalam ±2°C; hitung mundur pengukusan mulai berjalan setelah suhu stabil.",
  },
  {
    title: "Selesaikan sesi",
    body: "Saat sisa waktu mencapai 00:00:00 atau Stop/Reset ditekan lebih awal — aliran gas menutup dan api mati. Notifikasi “Steaming Complete” berbunyi; sesi tersimpan di Riwayat. Tombol fisik STOP di panel selalu bisa menghentikan sesi.",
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
      "Tunggu 25 detik, lalu muat ulang sekali; bila tetap — periksa daya dan Wi-Fi alat.",
  },
  {
    symptom: "Badge Terputus",
    cause: "Tidak ada kabar lebih dari 25 detik.",
    action:
      "Periksa router, daya, dan jarak alat ke router; jangan mulai sesi sampai badge Terhubung.",
  },
  {
    symptom: "Tombol Mulai tidak aktif",
    cause: "Alat offline, sesi masih berjalan, atau durasi di luar 30–240 menit.",
    action: "Periksa badge dan durasi; akhiri sesi lama dengan Stop/Reset bila perlu.",
  },
  {
    symptom: "Api gagal menyala",
    cause: "Gas tertutup atau habis, pemantik gagal, atau knop kompor belum dibuka dengan benar.",
    action:
      "Alat masuk LOCKOUT dan gas ditutup. Selama pemantik bekerja (25 detik), putar tiap knop kompor sekitar 1/4 putaran sampai berbunyi “klek” — ulangi bila api belum menyala; setelah api menyala, putar knop sampai penuh (sekitar 180°). Bila tetap gagal, periksa gas dan ventilasi; lanjutkan hanya bila aman, jika tidak tekan Stop/Reset.",
  },
  {
    symptom: "Api padam saat proses",
    cause: "Pasokan gas terganggu; api tertiup.",
    action:
      "Gas ditutup otomatis — periksa kompor dan ventilasi; lanjutkan setelah aman, hentikan bila berulang.",
  },
  {
    symptom: "LOCKOUT tidak kembali ke Siap",
    cause: "Penyebab pengaman belum diperiksa.",
    action:
      "Periksa gas, api, dan area kerja; tekan Stop/Reset setelah aman — bila tetap, matikan alat dan hubungi teknisi.",
  },
  {
    symptom: "Suhu tidak naik atau naik tanpa kendali",
    cause: "Penutup terbuka, uap bocor, air kurang, gas lemah, atau sensor bermasalah.",
    action:
      "Hentikan sesi; lalu periksa penutup, air, dan gas — jangan lanjutkan bila suhu tidak masuk akal.",
  },
  {
    symptom: "Bacaan dua sensor suhu jauh berbeda",
    cause: "Sensor, kabel, atau konektor PT100 bermasalah.",
    action:
      "Hentikan sesi dan jangan kalibrasi sendiri; catat selisihnya, lalu hubungi teknisi.",
  },
  {
    symptom: "Riwayat sesi kosong",
    cause: "Belum ada sesi yang selesai, atau data gagal tersimpan.",
    action:
      "Selesaikan sesi dengan Stop/Reset; bila tetap kosong, catat waktunya dan hubungi admin.",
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
    body: "Setelah chamber mendingin, lap kedua ujung batang sensor PT100 di dalam ruang kukusan menggunakan kain bersih yang lembut; bersihkan sisa getah daun, zat mordan, dan kerak air agar pembacaan suhu tidak melambat.",
    note: "Setiap selesai sesi",
  },
  {
    title: "Kuras dan keringkan ruang kukusan (Chamber)",
    body: "Buang sisa air rebusan daun dari dasar chamber setelah dingin; biarkan penutup terbuka beberapa saat agar bagian dalam kering — tidak memicu korosi pada dinding maupun dudukan sensor.",
    note: "Setiap selesai sesi",
  },
  {
    title: "Periksa kebersihan tungku burner dan jarum pemantik",
    body: "Pastikan lubang api pada kedua tungku burner tidak tersumbat kotoran atau tetesan air; bersihkan ujung busi jarum pemantik dan lensa flame sensor dari jelaga — api selalu terdeteksi cepat saat penyalaan.",
    note: "Mingguan",
  },
  {
    title: "Cek sambungan perpipaan gas dan pembacaan pressure gauge",
    body: "Periksa selang LPG, pipa tembaga, dan seluruh sambungan fitting kuningan menggunakan air sabun; pastikan tidak ada gelembung kebocoran halus, serta jarum pressure gauge kembali ke angka 0 saat katup gas ditutup.",
    note: "Mingguan",
  },
  {
    title: "Periksa kekencangan flexible shaft coupling dan katup jarum",
    body: "Pastikan baut pengunci pada flexible shaft coupling yang menghubungkan motor stepper NEMA 17 dengan tuas needle valve tidak longgar akibat getaran — putaran pengatur besar-kecilnya api tetap presisi tanpa selip.",
    note: "Bulanan",
  },
  {
    title: "Bersihkan kotak panel kontrol dan cek kabel adaptor 24V",
    body: "Dalam kondisi adaptor 24 VDC tercabut dari stopkontak, bersihkan debu di sekitar layar LCD, keypad 4x4, dan ventilasi kotak panel dengan kuas kering; periksa kondisi isolasi kabel adaptor serta kabel sensor yang mengarah ke chamber — pastikan tidak ada bagian yang terkelupas atau terjepit rangka.",
    note: "Bulanan",
  },
];
