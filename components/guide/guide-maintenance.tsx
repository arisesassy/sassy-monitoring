import { GuideSectionShell } from "@/components/guide/guide-section-shell";
import { GuideStepList } from "@/components/guide/guide-step-list";
import { guideSections, maintenanceSteps } from "@/lib/guide-content";

export function GuideMaintenance() {
  return (
    <GuideSectionShell section={guideSections[4]}>
      <GuideStepList items={maintenanceSteps} />
    </GuideSectionShell>
  );
}
