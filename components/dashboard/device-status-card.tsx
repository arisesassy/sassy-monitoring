"use client";

import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTelemetry } from "@/lib/hooks/use-telemetry";
import { useSessionControl } from "@/lib/hooks/use-session-control";
import { getProcessPhase } from "@/lib/process-config";
import { toastError } from "@/lib/toast-helpers";

/**
 * Umur heartbeat terakhir. Render pertama memakai jam absolut agar HTML
 * server dan client cocok (tanpa hydration mismatch); setelah mount,
 * saat online, berganti ke umur relatif yang diperbarui tiap detik.
 */
function HeartbeatAge({
  last,
  online,
}: {
  last: Date | null;
  online: boolean;
}) {
  const [now, setNow] = useState<number | null>(null);

  // Tick pertama datang dari interval (bukan setState sinkron di effect)
  // supaya lolos aturan react-hooks; selama 1 detik pertama umur relatif
  // belum tampil dan jam absolut ditampilkan.
  useEffect(() => {
    if (!online || !last) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [online, last]);

  if (!last) return <>—</>;

  const absolute = last.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  if (!online || now === null) return <>{absolute}</>;

  const seconds = Math.max(0, Math.floor((now - last.getTime()) / 1000));
  return <>{seconds} dtk lalu</>;
}

function BurnerTile({
  label,
  active,
  disabled,
}: {
  label: string;
  active: boolean;
  disabled: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border px-3.5 py-3.5 transition-colors",
        disabled
          ? "border-[#E3E6DA] bg-[#EFEFEA]"
          : active
            ? "border-[#D7DCCB] bg-[#F3F6EC]"
            : "border-[#E3E6DA] bg-[#F7F8F3]",
      )}
    >
      <p className="text-[11px] font-semibold text-[#767E69]">{label}</p>
      <p
        className={cn(
          "mt-1 text-sm font-bold",
          disabled
            ? "text-[#9AA18F]"
            : active
              ? "text-[#556434]"
              : "text-[#767E69]",
        )}
      >
        {active && !disabled ? "Aktif" : "Mati"}
      </p>
    </div>
  );
}

export function DeviceStatusCard() {
  const {
    telemetry,
    isDeviceOnline,
    hasDevicePresence,
    lastDeviceSeenAt,
    displayMachineStatus,
    isStandby,
    refreshTelemetry,
  } = useTelemetry();
  const { refreshControl } = useSessionControl();
  const [isRefreshing, setIsRefreshing] = useState(false);

  async function handleRefresh() {
    if (isRefreshing) return;
    setIsRefreshing(true);

    try {
      await Promise.all([refreshTelemetry(), refreshControl()]);
    } catch (err) {
      toastError(
        err instanceof Error ? err.message : "Gagal menyegarkan status alat.",
      );
    } finally {
      setIsRefreshing(false);
    }
  }

  const isPaused = isDeviceOnline && displayMachineStatus === "Jeda";

  // Saat standby/jeda gas pasti tertutup; saat offline data burner
  // terakhir tidak boleh ditampilkan seolah masih berlaku.
  const burnersTrusted = isDeviceOnline && !isStandby && !isPaused;
  const burner1Active = burnersTrusted && Boolean(telemetry?.burner1_active);
  const burner2Active = burnersTrusted && Boolean(telemetry?.burner2_active);

  const phase =
    isDeviceOnline && displayMachineStatus === "Sedang Proses"
      ? getProcessPhase(telemetry)
      : null;

  const chip = isDeviceOnline
    ? {
        label: "Terhubung",
        classes: "bg-[#EEF1E7] text-[#556434]",
        dot: "bg-[#6E8143]",
      }
    : hasDevicePresence
      ? {
          label: "Terputus",
          classes: "bg-[#FDF1EE] text-[#9C4A3F]",
          dot: "bg-[#D96B60]",
        }
      : {
          label: "Menunggu",
          classes: "bg-[#EFEFEA] text-[#5B6250]",
          dot: "bg-[#9AA18F]",
        };

  // Judul satu kata: keadaan alat. Keadaan link tetap di badge,
  // jadi "Nonaktif" + badge "Terputus" bukan kalimat yang sama dua kali.
  const title = !isDeviceOnline
    ? "Nonaktif"
    : displayMachineStatus === "Mesin Siap"
      ? "Siap"
      : displayMachineStatus === "Sedang Proses"
        ? "Proses"
        : displayMachineStatus;

  const titleColor = !isDeviceOnline
    ? "text-[#9AA18F]"
    : displayMachineStatus === "Jeda"
      ? "text-[#9C6A2F]"
      : "text-[#5B6C36]";

  return (
    <div className="custom-card lg:col-span-4 p-5 shadow-sm flex flex-col justify-between gap-5">
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold text-[#3B4132]">Status Alat</h3>
          <div className="flex items-center gap-1.5">
            <span
              role="status"
              className={cn(
                "inline-flex items-center gap-1.5 text-[10px] font-semibold px-2.5 py-1 rounded-full",
                chip.classes,
              )}
            >
              {isDeviceOnline ? (
                <span className="relative flex h-2 w-2 shrink-0">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#6E8143] opacity-50 motion-reduce:animate-none" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#6E8143]" />
                </span>
              ) : (
                <span
                  className={cn("h-2 w-2 shrink-0 rounded-full", chip.dot)}
                />
              )}
              {chip.label}
            </span>
            <span className="group relative">
              <button
                type="button"
                onClick={handleRefresh}
                disabled={isRefreshing}
                aria-label="Segarkan status alat"
                className="flex h-7 w-7 items-center justify-center rounded-full border border-[#ECEEE5] bg-[#FAFAF7] text-[#5B6250] shadow-sm transition hover:bg-[#E5E6DF] hover:text-[#2B3024] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6E8143] disabled:cursor-wait disabled:opacity-60 md:cursor-pointer"
              >
                <RefreshCw
                  aria-hidden="true"
                  className={cn(
                    "h-3.5 w-3.5",
                    isRefreshing && "animate-spin motion-reduce:animate-none",
                  )}
                />
              </button>
              <span
                role="tooltip"
                className="pointer-events-none absolute right-0 top-full z-20 mt-1.5 whitespace-nowrap rounded-lg bg-[#2B3024] px-2 py-1 text-[10px] font-medium text-white opacity-0 shadow-md transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
              >
                Segarkan
              </span>
            </span>
          </div>
        </div>

        <p
          className={cn(
            "text-2xl lg:text-3xl font-extrabold tracking-tight",
            titleColor,
          )}
        >
          {title}
        </p>

        {phase ? (
          <div className="mt-1.5 flex items-start gap-1.5">
            <span
              className={cn(
                "mt-1 h-2 w-2 shrink-0 rounded-full",
                phase.key === "ignition"
                  ? "bg-[#D99A4E]"
                  : phase.key === "heating"
                    ? "bg-[#6E8143]"
                    : "bg-[#4E8B57]",
              )}
            />
            <p
              className={cn(
                "text-[10px] font-semibold leading-snug sm:text-[11px]",
                phase.key === "ignition" ? "text-[#9C6A2F]" : "text-[#5B6C36]",
              )}
            >
              {phase.label}
            </p>
          </div>
        ) : null}
      </div>

      <div>
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#767E69]">
          Burner
        </p>
        <div className="grid grid-cols-1 gap-2.5">
          <BurnerTile
            label="Burner 1"
            active={burner1Active}
            disabled={!isDeviceOnline}
          />
          <BurnerTile
            label="Burner 2"
            active={burner2Active}
            disabled={!isDeviceOnline}
          />
        </div>
      </div>

      <div className="border-t border-[#E3E6DA] pt-3 flex items-center justify-between">
        <span className="text-[10px] font-semibold uppercase tracking-wide text-[#767E69]">
          Heartbeat
        </span>
        <span className="text-xs font-medium text-[#5B6250] tabular-nums">
          <HeartbeatAge last={lastDeviceSeenAt} online={isDeviceOnline} />
        </span>
      </div>
    </div>
  );
}
