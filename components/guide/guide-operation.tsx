import { ExpandableRow } from "@/components/guide/guide-expandable";
import { GuideNote } from "@/components/guide/guide-note";
import { GuideSectionShell } from "@/components/guide/guide-section-shell";
import { GuideChecklist } from "@/components/guide/guide-step-list";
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
            defaultOpen={index === 0}
          >
            {step.body && (
              <p className="max-w-[62ch] text-[15px] leading-[1.8] text-[#454E3E]">
                {step.body}
              </p>
            )}
            {step.bullets && (
              <div className={step.body ? "mt-3.5" : undefined}>
                <GuideChecklist items={step.bullets} />
              </div>
            )}
          </ExpandableRow>
        ))}
      </ol>

      <GuideNote title="Saat offline" tone="warn" className="mt-6">
        Kontrol di dashboard tidak menghentikan api secara langsung. Untuk
        keadaan darurat, hentikan dari panel alat.
      </GuideNote>
    </GuideSectionShell>
  );
}
