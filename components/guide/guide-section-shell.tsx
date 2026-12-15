import type { ReactNode } from "react";
import { guideChapterIcons } from "@/components/guide/guide-icons";
import { guideSections } from "@/lib/guide-content";

type GuideSectionMeta = (typeof guideSections)[number];

/** Satu bab = satu kartu baca dengan icon tile, nomor, judul, intro satu kalimat. */
export function GuideSectionShell({
  section,
  children,
}: {
  section: GuideSectionMeta;
  children: ReactNode;
}) {
  const Icon = guideChapterIcons[section.id];

  return (
    <section
      id={section.id}
      aria-labelledby={`${section.id}-title`}
      className="scroll-mt-[8.5rem] rounded-[1.75rem] border border-[#E1E5D8] bg-white p-5 shadow-sm print:rounded-none print:border-0 print:bg-white print:p-0 print:shadow-none sm:p-8"
    >
      <header className="flex items-start gap-3.5 sm:gap-4">
        <span
          aria-hidden="true"
          className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-[#EEF3E6] text-[#536431] sm:size-12"
        >
          <Icon aria-hidden="true" className="size-5 sm:size-6" />
        </span>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#536431]">
            Bab {section.number}
          </p>
          <h2
            id={`${section.id}-title`}
            className="mt-2 text-[clamp(1.7rem,3vw,2.4rem)] font-semibold leading-[1.08] tracking-[-0.045em] text-[#2B3024]"
          >
            {section.title}
          </h2>
          <p className="mt-2.5 max-w-[62ch] text-base leading-[1.75] text-[#454E3E]">
            {section.intro}
          </p>
        </div>
      </header>

      <div className="mt-8">{children}</div>
    </section>
  );
}
