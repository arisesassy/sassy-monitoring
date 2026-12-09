export interface FaqItem {
  question: string;
  answer: string;
}

export const faqItems: FaqItem[] = [
  {
    question: "SASSY digunakan untuk apa?",
    answer:
      "SASSY adalah alat pengukusan kain dan kulit. Selama proses berlangsung, suhu dan pembakaran menjadi bagian dari kondisi yang dipantau.",
  },
  {
    question: "Bagaimana data dari alat ditampilkan?",
    answer:
      "ESP32-S3 mengirim telemetri langsung ke Supabase melalui HTTP. Dashboard admin menampilkan data proses untuk ditinjau.",
  },
  {
    question: "Apakah semua pengunjung bisa masuk ke dashboard?",
    answer:
      "Tidak. Landing page terbuka untuk umum, sedangkan dashboard hanya untuk admin yang memiliki akun.",
  },
  {
    question: "Apakah skema elektronika sudah final?",
    answer:
      "Belum. Skema pada halaman ini hanya menjelaskan alur konseptual, bukan sambungan pin atau panduan wiring. Rincian rangkaian menunggu dokumentasi final.",
  },
];
