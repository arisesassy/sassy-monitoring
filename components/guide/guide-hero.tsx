import { ArrowRight } from "lucide-react";
import { OriginButton } from "@/components/ui/origin-button";
import { guideChapterIcons } from "@/components/guide/guide-icons";
import { guideSections } from "@/lib/guide-content";
import { cn } from "@/lib/utils";

/** Pembuka tanpa foto: judul, satu kalimat, dua CTA, lalu peta 5 bab. */
export function GuideHero() {
  return (
    <section aria-labelledby="guide-title" className="border-b border-[#DCE0D4]">
      <div className="mx-auto max-w-[1280px] px-5 py-12 sm:px-8 sm:py-14 lg:px-12 lg:py-16">
        <div className="guide-enter max-w-[720px]">
          <h1
            id="guide-title"
            className="text-[clamp(2.4rem,5vw,4rem)] font-semibold leading-[1.02] tracking-[-0.05em] text-[#2B3024]"
          >
            <span className="block">Panduan penggunaan</span>
            <span className="block text-[#6E8143]">SASSY.</span>
          </h1>
          <p className="mt-5 max-w-[54ch] text-base leading-[1.75] text-[#454E3E] sm:text-lg">
            Cara menyiapkan alat, menjalankan sesi pengukusan, dan mengatasi
            masalah — ditulis untuk operator yang baru pertama memakai alat ini.
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
            <OriginButton href="#safety" className="w-full sm:w-auto">
              Mulai dari keselamatan
            </OriginButton>
            <OriginButton
              href="#operation"
              variant="secondary"
              className="w-full sm:w-auto"
            >
              Lihat cara pengoperasian
            </OriginButton>
          </div>
        </div>

        <nav
          aria-label="Peta bab panduan"
          className="guide-enter guide-enter-late mt-12"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#536431]">
            Isi panduan — pilih bab untuk langsung menuju bagian
          </p>
          <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-5">
            {guideSections.map((section) => {
              const Icon = guideChapterIcons[section.id];

              return (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  className={cn(
                    "group flex flex-col rounded-2xl border border-[#E1E5D8] bg-white p-4 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-[#B8CB92] hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6E8143] motion-reduce:transition-none motion-reduce:hover:translate-y-0",
                    section.id === "maintenance" &&
                      "col-span-2 lg:col-span-1"
                  )}
                >
                  <span className="flex items-start justify-between gap-3">
                    <span className="flex size-10 items-center justify-center rounded-xl bg-[#EEF3E6] text-[#536431]">
                      <Icon aria-hidden="true" className="size-5" />
                    </span>
                    <span
                      aria-hidden="true"
                      className="text-[10px] font-bold tabular-nums text-[#5F6754]"
                    >
                      {section.number}
                    </span>
                  </span>
                  <span className="mt-3.5 text-sm font-bold leading-snug text-[#2B3024]">
                    {section.label}
                  </span>
                  <span className="mt-1 text-xs leading-relaxed text-[#454E3E]">
                    {section.title}
                  </span>
                  <span className="mt-auto inline-flex items-center gap-1 pt-3 text-[11px] font-semibold text-[#536431]">
                    Buka bab
                    <ArrowRight
                      aria-hidden="true"
                      className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5 motion-reduce:transition-none"
                    />
                  </span>
                </a>
              );
            })}
          </div>
        </nav>
      </div>
    </section>
  );
}
