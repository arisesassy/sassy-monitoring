"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";

const questions = [
  {
    question: "SASSY digunakan untuk apa?",
    answer: "SASSY adalah alat pengukusan kain dan kulit. Selama proses berlangsung, suhu, level air, dan pembakaran menjadi bagian dari kondisi yang dipantau.",
  },
  {
    question: "Bagaimana data dari alat ditampilkan?",
    answer: "ESP32-S3 mengirim telemetri langsung ke Supabase melalui HTTP. Dashboard admin menampilkan data proses untuk ditinjau.",
  },
  {
    question: "Apakah semua pengunjung bisa masuk ke dashboard?",
    answer: "Tidak. Landing page terbuka untuk umum, sedangkan dashboard hanya untuk admin yang memiliki akun.",
  },
  {
    question: "Apakah skema elektronika sudah final?",
    answer: "Belum. Skema pada halaman ini hanya menjelaskan alur konseptual, bukan sambungan pin atau panduan wiring. Rincian rangkaian menunggu dokumentasi final.",
  },
];

export function Faq() {
  const [openIndices, setOpenIndices] = useState<number[]>([]);

  const toggle = (index: number) => {
    setOpenIndices((prev) =>
      prev.includes(index) ? prev.filter((item) => item !== index) : [...prev, index]
    );
  };

  return (
    <section id="faq" aria-labelledby="faq-title" className="mx-auto max-w-[1400px] px-5 pb-24 sm:px-8 md:pb-32 lg:px-12">
      <div className="grid gap-10 border-t border-[#DCE0D4] pt-16 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] md:gap-20 md:pt-24">
        <div>
          <h2 id="faq-title" className="max-w-[460px] text-[clamp(2.25rem,4.3vw,4.5rem)] font-semibold leading-[1.08] tracking-[-0.05em]">
            Pertanyaan yang sering <span className="text-[#6E8143]">muncul.</span>
          </h2>
          <p className="mt-5 max-w-[40ch] text-base leading-[1.8] text-[#4F5949] sm:text-lg">
            Kenali fungsi alat, alur data, dan akses ke pemantauan SASSY.
          </p>
        </div>

        <div className="space-y-3">
          {questions.map(({ question, answer }, index) => {
            const isOpen = openIndices.includes(index);
            const buttonId = `faq-trigger-${index}`;
            const panelId = `faq-panel-${index}`;

            return (
              <div
                key={question}
                className={cn(
                  "rounded-2xl border transition-[background-color,border-color,box-shadow] duration-300 ease-out motion-reduce:transition-none",
                  isOpen
                    ? "border-[#B8C3A4] bg-[#EEF1E9]/85 shadow-[0_12px_28px_-20px_rgba(43,48,36,0.28)]"
                    : "border-[#DCE0D4] bg-[#FAFAF7] hover:border-[#B8C3A4] hover:bg-[#F2F5EC] hover:shadow-[0_10px_24px_-18px_rgba(43,48,36,0.2)]"
                )}
              >
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggle(index)}
                    className="group flex w-full cursor-pointer items-center justify-between gap-6 rounded-2xl px-5 py-5 text-left text-base font-semibold leading-snug text-[#2B3024] transition-colors duration-200 hover:text-[#536431] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#536431] sm:px-6 sm:py-6 sm:text-lg"
                  >
                    <span>{question}</span>
                    <span
                      aria-hidden="true"
                      className={cn(
                        "inline-flex size-9 shrink-0 items-center justify-center rounded-full border transition-[transform,background-color,border-color,color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                        isOpen
                          ? "border-[#536431] bg-[#536431] text-[#F8F9F5]"
                          : "border-[#CED5C3] bg-white text-[#536431] group-hover:scale-105 group-hover:border-[#536431] group-hover:bg-[#536431] group-hover:text-[#F8F9F5]"
                      )}
                    >
                      <Plus
                        aria-hidden="true"
                        strokeWidth={2}
                        className={cn(
                          "size-4 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                          isOpen && "rotate-45"
                        )}
                      />
                    </span>
                  </button>
                </h3>
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  aria-hidden={!isOpen}
                  className={cn(
                    "grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                    isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                  )}
                >
                  <div className="overflow-hidden">
                    <p
                      className={cn(
                        "max-w-[58ch] px-5 pb-6 text-sm leading-[1.8] text-[#4F5949] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none sm:px-6 sm:pb-7 sm:pr-16 sm:text-base",
                        isOpen ? "translate-y-0" : "-translate-y-1.5"
                      )}
                    >
                      {answer}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
