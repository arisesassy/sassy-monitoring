import { ExpandableRow } from "@/components/guide/guide-expandable";
import { GuideNote } from "@/components/guide/guide-note";
import { GuideSectionShell } from "@/components/guide/guide-section-shell";
import { GuidePointList } from "@/components/guide/guide-step-list";
import {
  guideSections,
  operationSteps,
  operationSyncRules,
} from "@/lib/guide-content";

export function GuideOperation() {
  return (
    <GuideSectionShell section={guideSections[2]}>
      <div>
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#536431]">
          Aturan sinkronisasi
        </h3>
        <div className="mt-4 grid gap-3 lg:grid-cols-3">
          {operationSyncRules.map((rule) => (
            <article
              key={rule.title}
              className="rounded-2xl border border-[#E1E5D8] bg-[#FAFAF7] p-4 sm:p-5"
            >
              <h4 className="text-sm font-semibold leading-snug text-[#2B3024]">
                {rule.title}
              </h4>
              {rule.body && (
                <p className="mt-2 text-sm leading-[1.75] text-[#454E3E]">
                  {rule.body}
                </p>
              )}
            </article>
          ))}
        </div>
      </div>

      <ol className="mt-8 space-y-3">
        {operationSteps.map((step, index) => (
          <ExpandableRow
            key={step.title}
            number={String(index + 1).padStart(2, "0")}
            title={step.title}
            note={step.note}
            defaultOpen={index === 0}
          >
            {step.body && (
              <p className="max-w-[62ch] text-[15px] leading-[1.8] text-[#454E3E]">
                {step.body}
              </p>
            )}
            {step.points && (
              <div className={step.body ? "mt-4" : undefined}>
                <GuidePointList points={step.points} />
              </div>
            )}
          </ExpandableRow>
        ))}
      </ol>

      <GuideNote
        title="Saat koneksi Wi-Fi terputus (Offline)"
        tone="warn"
        className="mt-6"
      >
        Proses pengukusan, kendali suhu PID, dan proteksi pemutus gas tetap
        berjalan aman secara mandiri di panel alat. Namun, tombol kontrol di
        web dashboard tidak dapat mengirim perintah ke alat sampai status
        ESP32 Terhubung aktif kembali.
      </GuideNote>
    </GuideSectionShell>
  );
}
