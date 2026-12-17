import { GuideNote } from "@/components/guide/guide-note";
import { GuideSectionShell } from "@/components/guide/guide-section-shell";
import { GuideStepList } from "@/components/guide/guide-step-list";
import {
  emergencySteps,
  guideSections,
  safetySteps,
} from "@/lib/guide-content";

export function GuideSafety() {
  return (
    <GuideSectionShell section={guideSections[0]}>
      <GuideStepList items={safetySteps} />

      <div className="mt-10">
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#536431]">
          Jika darurat
        </h3>
        <div className="mt-5">
          <GuideStepList items={emergencySteps} compact titleAs="h4" />
        </div>
      </div>

      <GuideNote title="Penting" tone="danger" className="mt-8">
        Saat keadaan darurat — selalu utamakan panel fisik atau cabut kabel
        adaptor 24V; katup gas utama (motorized ball valve) dirancang menutup
        otomatis begitu aliran listrik terputus.
      </GuideNote>
    </GuideSectionShell>
  );
}
