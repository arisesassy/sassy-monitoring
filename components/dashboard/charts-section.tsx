"use client";

import { useTelemetry } from "@/lib/hooks/use-telemetry";
import { getProcessPhase } from "@/lib/process-config";
import { TemperatureChart } from "./temperature-chart";
import { ProcessGauge } from "./process-gauge";

function safeNum(val: unknown, fallback: number): number {
  const n = Number(val);
  return Number.isFinite(n) ? n : fallback;
}

function formatClock(date: Date): string {
  return date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export function ChartsSection() {
  const {
    telemetry,
    historyPoints,
    displayMachineStatus,
    isDeviceOnline,
    isStandby,
    hasReceivedData,
    lastTelemetryAt,
  } = useTelemetry();

  const progress = safeNum(telemetry?.process_progress, 0);

  // Target + zona ±2°C hanya relevan saat sesi berjalan/berakhir.
  // Saat standby (Siap/idle) chart cukup menampilkan suhu aktual.
  const showTarget = hasReceivedData && !isStandby;

  const phase =
    displayMachineStatus === "Sedang Proses"
      ? getProcessPhase(telemetry)
      : null;

  const standbyCaption =
    displayMachineStatus === "Selesai" ? "Sesi selesai" : "Menunggu sesi dimulai";

  const gaugeCaption = !hasReceivedData
    ? "Menunggu data telemetri"
    : isStandby
      ? standbyCaption
      : !isDeviceOnline
        ? "Data terakhir"
        : phase
          ? phase.label
          : displayMachineStatus;

  const gaugeMeta = hasReceivedData
    ? `${String(telemetry.material_type ?? "—").toUpperCase()} · ${Math.round(
        safeNum(telemetry.duration_minutes, 0)
      )} menit`
    : undefined;

  const chartSubtitle = !hasReceivedData
    ? "Menunggu data telemetri pertama."
    : isStandby
      ? `${standbyCaption}.`
      : !isDeviceOnline
        ? lastTelemetryAt
          ? `Terakhir diterima ${formatClock(lastTelemetryAt)}.`
          : "Data terakhir."
        : "Data langsung dari perangkat.";

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Temperature vs Time Chart Card */}
      <div className="custom-card lg:col-span-7 p-7 shadow-sm flex flex-col justify-between min-h-[340px]">
        <div>
          <h2 className="text-base font-semibold text-[#3B4132]">
            Grafik suhu terhadap waktu (20 menit terakhir)
          </h2>
          <p className="mt-1 mb-4 text-xs text-[#767E69]">{chartSubtitle}</p>
          <TemperatureChart
            data={historyPoints}
            showTarget={showTarget}
            hasReceivedData={hasReceivedData}
          />
        </div>
        {/* Legend tunggal: swatch digambar sesuai bentuk garis/pita aslinya */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 mt-4 text-xs font-semibold text-[#5B6250]">
          <span className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="inline-block h-[3px] w-4 rounded-full bg-[#5E7036]"
            />
            <span>Suhu Aktual</span>
          </span>
          {showTarget && (
            <>
              <span className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="inline-block w-4 border-t-[3px] border-dashed border-[#8B9B6C]"
                />
                <span>Suhu Target</span>
              </span>
              <span className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="inline-block h-3 w-4 rounded-[4px] bg-[#C9D6A8]/50 ring-1 ring-[#B9CCA0]/70"
                />
                <span>Target Zone (±2°C)</span>
              </span>
            </>
          )}
        </div>
      </div>

      {/* Process Progress Radial Gauge */}
      <div className="custom-card lg:col-span-5 p-7 shadow-sm flex flex-col justify-between min-h-[340px]">
        <h2 className="text-base font-semibold text-[#3B4132]">Keseluruhan Proses</h2>
        <div className="my-auto pt-2">
          <ProcessGauge
            progress={progress}
            caption={gaugeCaption}
            meta={gaugeMeta}
          />
        </div>
        <div className="h-4"></div>
      </div>
    </section>
  );
}
