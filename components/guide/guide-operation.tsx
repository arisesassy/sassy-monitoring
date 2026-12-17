import { ExpandableRow } from "@/components/guide/guide-expandable";
import { GuideNote } from "@/components/guide/guide-note";
import { GuideSectionShell } from "@/components/guide/guide-section-shell";
import { GuidePointList } from "@/components/guide/guide-step-list";
import { guideSections, operationSteps } from "@/lib/guide-content";

export function GuideOperation() {
  return (
    <GuideSectionShell section={guideSections[2]}>
      <ol className="space-y-3">
        {operationSteps.map((step, index) => (
          <ExpandableRow
            key={step.title}
            number={String(index + 1).padStart(2, "0")}
            title={step.title}
            note={step.note}
            defaultOpen={index === 0 || index === 2}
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
        Proses pengukusan dan pengaman gas tetap berjalan di panel alat.
        Dashboard tidak dapat mengirim perintah sampai ESP32 Terhubung lagi.
      </GuideNote>
    </GuideSectionShell>
  );
}
