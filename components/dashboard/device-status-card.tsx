"use client";

import { useEffect, useState } from "react";
import { Flame } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTelemetry } from "@/lib/hooks/use-telemetry";
import { getProcessPhase } from "@/lib/process-config";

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

function BurnerRow({
  label,
  active,
  known,
}: {
  label: string;
  active: boolean;
  known: boolean;
}) {
  return (
    <div className="flex items-center justify-between py-2">
      <div className="flex items-center gap-2">
        <Flame
          size={15}
          aria-hidden="true"
          className={known && active ? "text-[#C58B3D]" : "text-[#9AA18F]"}
          fill={known && active ? "currentColor" : "none"}
        />
        <span className="text-sm font-bold text-[#2B3024]">{label}</span>
        <span className="text-[11px] text-[#767E69]">Sensor api</span>
      </div>
      {known ? (
        <span
          className={cn(
            "text-[10px] font-semibold px-2.5 py-0.5 rounded-full",
            active
              ? "bg-[#6B7D41] text-white"
              : "bg-[#D9DBD0] text-[#5B6250]"
          )}
        >
          {active ? "Aktif" : "Mati"}
        </span>
      ) : (
        <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-[#EFEFEA] text-[#767E69]">
          Tidak diketahui
        </span>
      )}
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
  } = useTelemetry();

  const isPaused = isDeviceOnline && displayMachineStatus === "Jeda";

  // Saat standby/jeda gas pasti tertutup; saat offline data burner
  // terakhir tidak boleh ditampilkan seolah masih berlaku.
  const burnersTrusted = isDeviceOnline && !isStandby && !isPaused;
  const burner1Active = burnersTrusted && Boolean(telemetry?.burner1_active);
  const burner2Active = burnersTrusted && Boolean(telemetry?.burner2_active);

  const burnerSummary = !isDeviceOnline
    ? {
        text: "Status api tidak diketahui",
        classes: "text-[#767E69]",
        flame: "text-[#9AA18F]",
        filled: false,
      }
    : burner1Active && burner2Active
      ? {
          text: "Kedua api aktif",
          classes: "text-[#556434]",
          flame: "text-[#C58B3D]",
          filled: true,
        }
      : burner1Active || burner2Active
        ? {
            text: "Api tidak lengkap",
            classes: "text-[#9C6A2F]",
            flame: "text-[#C58B3D]",
            filled: true,
          }
        : {
            text: "Api mati",
            classes: "text-[#767E69]",
            flame: "text-[#9AA18F]",
            filled: false,
          };

  const isLockout = telemetry?.machine_status === "LOCKOUT";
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

  const title = !isDeviceOnline
    ? hasDevicePresence
      ? "Tidak ada sinyal"
      : "Menunggu alat"
    : isLockout
      ? "LOCKOUT"
      : displayMachineStatus;

  const titleColor = !isDeviceOnline
    ? hasDevicePresence
      ? "text-[#9C4A3F]"
      : "text-[#5B6250]"
    : isLockout
      ? "text-[#C24B3F]"
      : displayMachineStatus === "Jeda"
        ? "text-[#9C6A2F]"
        : "text-[#5B6C36]";

  const lastStatusLabel = isLockout
    ? "LOCKOUT"
    : (telemetry?.machine_status ?? "—");

  return (
    <div className="custom-card lg:col-span-4 p-5 shadow-sm flex flex-col min-h-[330px]">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-xs font-bold text-[#3B4132]">Status Alat</h3>
        <span
          role="status"
          className={cn(
            "inline-flex items-center gap-1.5 text-[10px] font-semibold px-2.5 py-1 rounded-full",
            chip.classes
          )}
        >
          {isDeviceOnline ? (
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#6E8143] opacity-50 motion-reduce:animate-none" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#6E8143]" />
            </span>
          ) : (
            <span className={cn("h-2 w-2 shrink-0 rounded-full", chip.dot)} />
          )}
          {chip.label}
        </span>
      </div>

      <p className={cn("text-2xl lg:text-3xl font-extrabold tracking-tight", titleColor)}>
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
                  : "bg-[#4E8B57]"
            )}
          />
          <p
            className={cn(
              "text-[10px] font-semibold leading-snug sm:text-[11px]",
              phase.key === "ignition" ? "text-[#9C6A2F]" : "text-[#5B6C36]"
            )}
          >
            {phase.label}
          </p>
        </div>
      ) : !isDeviceOnline ? (
        <p className="mt-1.5 text-[11px] font-medium leading-snug text-[#767E69]">
          {hasDevicePresence
            ? `Status terakhir: ${lastStatusLabel}`
            : "Belum ada heartbeat sejak halaman dibuka"}
        </p>
      ) : null}

      <div className="border-t border-[#E3E6DA] mt-4 pt-1 mb-4">
        <div className="flex items-center gap-2 py-2">
          <Flame
            size={15}
            aria-hidden="true"
            className={burnerSummary.flame}
            fill={burnerSummary.filled ? "currentColor" : "none"}
          />
          <span
            className={cn("text-xs font-semibold", burnerSummary.classes)}
          >
            {burnerSummary.text}
          </span>
        </div>
        <div className="border-b border-[#E3E6DA]">
          <BurnerRow
            label="Burner 1"
            active={burner1Active}
            known={isDeviceOnline}
          />
        </div>
        <BurnerRow
          label="Burner 2"
          active={burner2Active}
          known={isDeviceOnline}
        />
      </div>

      <div className="mt-auto border-t border-[#E3E6DA] pt-3 flex items-center justify-between">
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
