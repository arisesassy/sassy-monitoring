export interface FaqItem {
  question: string;
  answer: string;
}

export const faqItems: FaqItem[] = [
  {
    question: "SASSY digunakan untuk apa?",
    answer:
      "SASSY adalah sistem pengukusan otomatis berbasis IoT untuk bahan kain dan kulit ecoprint. Alat ini menjaga kestabilan suhu ruang uap dan menghitung waktu pengukusan secara otomatis sesuai jenis bahan, sekaligus menyediakan pemantauan jarak jauh melalui web dashboard.",
  },
  {
    question: "Bagaimana keamanan pembakaran gas LPG pada alat ini?",
    answer:
      "Alat dilengkapi sensor api pada kedua tungku burner serta katup gas utama otomatis (motorized ball valve). Jika api gagal menyala, padam di tengah proses, suhu melebihi batas aman, atau aliran listrik terputus, katup gas akan langsung menutup rapat secara otomatis.",
  },
  {
    question: "Bagaimana data dari alat ditampilkan?",
    answer:
      "Data suhu aktual, target suhu, status nyala burner, dan sisa waktu pengukusan dikirim secara real-time ke basis data cloud dan ditampilkan dalam bentuk grafik interaktif pada web dashboard. Seluruh hasil sesi juga tersimpan otomatis di menu Riwayat dan dapat diekspor ke format CSV.",
  },
  {
    question: "Apakah alat tetap bisa beroperasi jika koneksi Wi-Fi terputus?",
    answer:
      "Bisa. Seluruh kendali suhu, pengatur waktu, tampilan layar panel, dan sistem pengaman gas berjalan mandiri di dalam mikrokontroler alat. Pemantauan melalui web dashboard akan otomatis tersambung kembali begitu jaringan Wi-Fi pulih.",
  },
  {
    question: "Apakah semua pengunjung bisa masuk ke dashboard?",
    answer:
      "Tidak. Halaman beranda dan panduan penggunaan terbuka untuk umum, sedangkan halaman dashboard monitoring dan arsip riwayat produksi hanya dapat diakses oleh operator atau admin yang memiliki akun terdaftar.",
  },
];
