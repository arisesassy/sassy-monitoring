import { MetricsRow } from "@/components/dashboard/metrics-row";
import { ChartsSection } from "@/components/dashboard/charts-section";
import { ControlsMount } from "@/components/dashboard/controls-mount";
import { DeviceAlertBanner } from "@/components/dashboard/device-alert-banner";
import { OfflineBanner } from "@/components/dashboard/offline-banner";
import { PidParametersProvider } from "@/lib/hooks/use-pid-parameters";

export const metadata = {
  title: "Dashboard — SASSY Monitoring",
};

export default function DashboardPage() {
  return (
    <PidParametersProvider>
      <div className="flex flex-col gap-6">
        <DeviceAlertBanner />
        <OfflineBanner />
        <MetricsRow />
        <ChartsSection />
        <ControlsMount />
      </div>
    </PidParametersProvider>
  );
}
