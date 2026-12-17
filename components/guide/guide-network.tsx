import { cn } from "@/lib/utils";
import { GuideNote } from "@/components/guide/guide-note";
import { GuideSectionShell } from "@/components/guide/guide-section-shell";
import { GuideStepList } from "@/components/guide/guide-step-list";
import {
  guideSections,
  networkRecoverySteps,
  networkStatuses,
} from "@/lib/guide-content";

const statusClasses = {
  waiting: {
    chip: "bg-[#EFEFEA] text-[#454E3E]",
    dot: "bg-[#9AA18F]",
  },
  online: {
    chip: "bg-[#EEF1E7] text-[#556434]",
    dot: "bg-[#6E8143]",
  },
  offline: {
    chip: "bg-[#FDF1EE] text-[#7E2F24]",
    dot: "bg-[#D96B60]",
  },
} as const;

export function GuideNetwork() {
  return (
    <GuideSectionShell section={guideSections[1]}>
      <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#536431]">
        Arti badge koneksi
      </h3>

      <div className="mt-4 divide-y divide-[#E3E6DA]">
        {networkStatuses.map((status) => {
          const tone = statusClasses[status.tone];

          return (
            <div
              key={status.label}
              className="grid gap-2 py-4 first:pt-0 last:pb-0 sm:grid-cols-[150px_1fr] sm:items-start sm:gap-5"
            >
              <span
                className={cn(
                  "inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold",
                  tone.chip
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn("size-2 rounded-full", tone.dot)}
                />
                {status.label}
              </span>
              <p className="max-w-[62ch] text-sm leading-[1.75] text-[#454E3E]">
                {status.body}
              </p>
            </div>
          );
        })}
      </div>

      <GuideNote title="Wi-Fi 2.4 GHz" className="mt-6">
        ESP32-S3 hanya bisa terhubung ke jaringan 2.4 GHz — bukan 5 GHz.
      </GuideNote>

      <div className="mt-10">
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#536431]">
          Jika status Terputus
        </h3>
        <div className="mt-5">
          <GuideStepList items={networkRecoverySteps} compact titleAs="h4" />
        </div>
      </div>
    </GuideSectionShell>
  );
}
