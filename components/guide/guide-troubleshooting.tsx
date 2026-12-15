import { ExpandableRow } from "@/components/guide/guide-expandable";
import { GuideNote } from "@/components/guide/guide-note";
import { GuideSectionShell } from "@/components/guide/guide-section-shell";
import {
  guideSections,
  stopConditions,
  troubleshootingItems,
} from "@/lib/guide-content";

export function GuideTroubleshooting() {
  return (
    <GuideSectionShell section={guideSections[3]}>
      <ol className="space-y-3">
        {troubleshootingItems.map((item, index) => (
          <ExpandableRow
            key={item.symptom}
            number={String(index + 1).padStart(2, "0")}
            title={item.symptom}
            defaultOpen={index === 0}
          >
            <dl className="grid max-w-[62ch] gap-4 sm:grid-cols-2 sm:gap-6">
              <div>
                <dt className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#5F6754]">
                  Kemungkinan
                </dt>
                <dd className="mt-1 text-[15px] leading-[1.75] text-[#454E3E]">
                  {item.cause}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#536431]">
                  Tindakan
                </dt>
                <dd className="mt-1 text-[15px] leading-[1.75] text-[#3B472D]">
                  {item.action}
                </dd>
              </div>
            </dl>
          </ExpandableRow>
        ))}
      </ol>

      <GuideNote title="Berhenti dan hubungi teknisi" tone="danger" className="mt-6">
        <ul className="grid gap-1.5 sm:grid-cols-2">
          {stopConditions.map((condition) => (
            <li key={condition} className="flex gap-2">
              <span
                aria-hidden="true"
                className="mt-[0.72em] size-1 shrink-0 rounded-full bg-[#C24B3F]"
              />
              <span>{condition}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs font-normal opacity-80">
          Catat waktu, gejala, dan tindakan yang sudah dicoba sebelum
          menghubungi teknisi.
        </p>
      </GuideNote>
    </GuideSectionShell>
  );
}
