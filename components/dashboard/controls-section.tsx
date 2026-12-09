"use client";

import { useState } from "react";
import { Pause, Play, Square, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import { PidControl } from "./pid-control";
import { DeviceStatusCard } from "./device-status-card";
import { StartConfirmDialog } from "./start-confirm-dialog";
import { useTelemetry } from "@/lib/hooks/use-telemetry";
import { useSessionControl } from "@/lib/hooks/use-session-control";
import {
  DURATION_MAX,
  DURATION_MIN,
  DURATION_STEP,
  MATERIAL_OPTIONS,
  MATERIAL_PROFILES,
  getTargetTemp,
  isValidDuration,
  normalizeMaterial,
  type MaterialType,
} from "@/lib/process-config";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toastSuccess, toastError } from "@/lib/toast-helpers";

export function ControlsSection() {
  const { isDeviceOnline, displayMachineStatus } = useTelemetry();
  const { control, updateControl, isSaving } = useSessionControl();

  // Nilai awal diambil dari session_control. ControlsMount me-remount hanya
  // saat field form berubah, jadi heartbeat standby tidak mereset input.
  const [material, setMaterial] = useState<MaterialType>(() =>
    normalizeMaterial(control?.material_type)
  );
  const [durationInput, setDurationInput] = useState(() => {
    if (
      control?.duration_minutes !== null &&
      control?.duration_minutes !== undefined &&
      Number.isFinite(Number(control.duration_minutes))
    ) {
      return String(Number(control.duration_minutes));
    }
    return String(DURATION_MIN);
  });
  const [showConfirm, setShowConfirm] = useState(false);

  const machineStatus = displayMachineStatus;
  const controlStatus = control?.status;

  const isRunning = isDeviceOnline && machineStatus === "Sedang Proses";
  const isPaused = isDeviceOnline && machineStatus === "Jeda";
  const pausedSession = isPaused || controlStatus === "paused";
  const sessionActive =
    controlStatus === "running" ||
    controlStatus === "paused" ||
    isRunning ||
    isPaused;
  const inputsLocked = sessionActive;

  const duration = Number(durationInput);
  const durationValid = isValidDuration(duration);
  const targetTemp = getTargetTemp(material);

  const online = isDeviceOnline;

  const canStart = !sessionActive && online && durationValid && !isSaving;
  const canPause = isRunning && !isSaving;
  const canResume = isPaused && online && !isSaving;
  const canPauseResume = isRunning ? canPause : canResume;
  const canStop = !isSaving;

  const showDurationError = !durationValid && !pausedSession;

  const offlineNote = !isDeviceOnline
    ? sessionActive && pausedSession
      ? "Alat terputus. Sesi terakhir tersimpan; Lanjut aktif setelah heartbeat masuk."
      : sessionActive
        ? "Alat terputus. Stop/Reset tetap dikirim dan dibaca saat alat tersambung lagi."
        : "Alat terputus. Mulai aktif lagi setelah heartbeat masuk."
    : null;

  const safeDuration = durationValid ? duration : DURATION_MIN;

  async function handleStartConfirm() {
    if (!canStart) {
      toastError("Kondisi belum aman untuk memulai. Periksa air dan koneksi.");
      return;
    }

    try {
      await updateControl({
        status: "running",
        target_temp: targetTemp,
        duration_minutes: duration,
        material_type: material,
      });
      setShowConfirm(false);
      toastSuccess("Perintah mulai dikirim ke ESP32");
    } catch (err) {
      toastError(
        err instanceof Error ? err.message : "Gagal mengirim perintah Mulai."
      );
    }
  }

  async function handlePauseResume() {
    if (!canPauseResume) return;

    try {
      await updateControl({
        status: isRunning ? "paused" : "running",
        target_temp: targetTemp,
        duration_minutes: safeDuration,
        material_type: material,
      });
      toastSuccess(isRunning ? "Proses dijeda" : "Proses dilanjutkan");
    } catch (err) {
      toastError(
        err instanceof Error ? err.message : "Gagal mengubah status proses."
      );
    }
  }

  async function handleStop() {
    setShowConfirm(false);

    try {
      await updateControl({
        status: "stopped",
        target_temp: targetTemp,
        duration_minutes: safeDuration,
        material_type: material,
      });
      toastSuccess("Perintah stop dikirim");
    } catch (err) {
      toastError(
        err instanceof Error ? err.message : "Gagal menghentikan proses."
      );
    }
  }

  function handleStartClick() {
    if (!canStart) return;
    setShowConfirm(true);
  }

  function adjustDuration(delta: number) {
    if (inputsLocked || isSaving) return;

    const current = Number.isFinite(duration) ? duration : DURATION_MIN;
    const rounded = Math.round(current / DURATION_STEP) * DURATION_STEP;
    const next = Math.min(
      DURATION_MAX,
      Math.max(DURATION_MIN, rounded + delta)
    );

    setDurationInput(String(next));
  }

  return (
    <>
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* PID Control Column */}
        <PidControl />

        {/* Process Control Column */}
        <div className="custom-card lg:col-span-4 p-5 shadow-sm flex flex-col justify-between min-h-[330px]">
          <div>
            <h2 className="text-base font-semibold text-[#2B3024] mb-3">
              Kontrol Proses
            </h2>

            {/* Field: Jenis Bahan */}
            <div className="mb-3">
              <label className="block text-xs font-semibold text-[#5B6250] mb-1.5">
                Jenis Bahan
              </label>
              <Select
                value={material}
                onValueChange={(val) =>
                  setMaterial(normalizeMaterial(val))
                }
                disabled={inputsLocked || isSaving}
              >
                <SelectTrigger
                  aria-label="Pilih jenis bahan"
                  className="w-full h-10 px-4 text-xs font-medium text-[#3B4132] border border-[#738450] bg-[#FAFAF7] rounded-full hover:bg-white transition cursor-pointer"
                >
                  <SelectValue>{material}</SelectValue>
                </SelectTrigger>
                <SelectContent className="w-[var(--radix-select-trigger-width)]">
                  {MATERIAL_OPTIONS.map((option) => (
                    <SelectItem key={option} value={option}>
                      <span className="flex items-center justify-between w-full pr-1">
                        <span className="font-medium text-[#2B3024]">{option}</span>
                        <span className="text-[10px] font-semibold text-[#6E8143] bg-[#EEF1E7] px-2 py-0.5 rounded-full">
                          {MATERIAL_PROFILES[option].targetTemp}°C
                        </span>
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Suhu target otomatis mengikuti bahan */}
            <div className="mb-3 flex items-center justify-between rounded-2xl bg-[#F0F2EA] px-4 py-2">
              <div>
                <span className="block text-[10px] font-semibold uppercase tracking-wide text-[#767E69]">
                  Suhu Target
                </span>
                <span className="text-base font-bold text-[#2B3024]">
                  {targetTemp}{" "}
                  <span className="text-xs font-normal">°C</span>
                </span>
              </div>
              <span className="rounded-full bg-white/70 px-2.5 py-1 text-[10px] font-semibold text-[#6E8143]">
                Otomatis · {material}
              </span>
            </div>

            {/* Field: Durasi */}
            <div className="mb-3">
              <label className="block text-xs font-semibold text-[#5B6250] mb-1.5">
                Durasi
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Kurangi durasi 5 menit"
                  onClick={() => adjustDuration(-DURATION_STEP)}
                  disabled={inputsLocked || isSaving}
                  className="w-9 h-9 shrink-0 rounded-full border border-[#738450] text-[#5E7036] flex items-center justify-center font-bold transition hover:bg-[#6E8143] hover:text-white text-sm cursor-pointer select-none disabled:cursor-not-allowed disabled:opacity-50"
                >
                  −
                </button>
                <input
                  type="number"
                  inputMode="numeric"
                  min={DURATION_MIN}
                  max={DURATION_MAX}
                  step={DURATION_STEP}
                  value={durationInput}
                  onChange={(event) => {
                    setDurationInput(event.target.value);
                  }}
                  disabled={inputsLocked || isSaving}
                  aria-invalid={!durationValid}
                  aria-describedby={
                    showDurationError ? "duration-error" : undefined
                  }
                  aria-label="Durasi dalam menit"
                  className={cn(
                    "custom-pill-input h-9 min-w-0 flex-1 px-3 text-center text-xs font-semibold text-[#3B4132] tabular-nums outline-none disabled:cursor-not-allowed disabled:opacity-60",
                    !durationValid && "border-[#D96B60]"
                  )}
                />
                <button
                  type="button"
                  aria-label="Tambah durasi 5 menit"
                  onClick={() => adjustDuration(DURATION_STEP)}
                  disabled={inputsLocked || isSaving}
                  className="w-9 h-9 shrink-0 rounded-full border border-[#738450] text-[#5E7036] flex items-center justify-center font-bold transition hover:bg-[#6E8143] hover:text-white text-sm cursor-pointer select-none disabled:cursor-not-allowed disabled:opacity-50"
                >
                  +
                </button>
              </div>
              {showDurationError && (
                <p
                  id="duration-error"
                  className="mt-1.5 text-[11px] font-medium text-[#C24B3F]"
                >
                  Durasi harus berupa angka {DURATION_MIN}–{DURATION_MAX}{" "}
                  menit.
                </p>
              )}
            </div>

          </div>

          {/* Action Buttons — satu baris di desktop agar tinggi kartu
              tidak mendorong ruang kosong pada kartu PID dan status alat. */}
          <div>
            <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-[1fr_1fr_1.15fr]">
              <button
                type="button"
                onClick={handleStartClick}
                disabled={!canStart}
                className={cn(
                  "min-h-11 lg:min-h-10 font-medium text-xs px-3 rounded-full flex items-center justify-center gap-1.5 transition shadow-sm whitespace-nowrap",
                  canStart
                    ? "bg-[#687A3E] hover:bg-[#586834] text-white cursor-pointer"
                    : "bg-[#C9CEBE] text-white/80 cursor-not-allowed"
                )}
              >
                <Play size={14} fill="currentColor" aria-hidden="true" />
                Mulai
              </button>
              <button
                type="button"
                onClick={handlePauseResume}
                disabled={!canPauseResume}
                className={cn(
                  "min-h-11 lg:min-h-10 font-medium text-xs px-3 rounded-full flex items-center justify-center gap-1.5 transition whitespace-nowrap",
                  canPauseResume
                    ? "bg-[#E0E7CF] hover:bg-[#D4DDBE] text-[#556434] cursor-pointer"
                    : "bg-[#EFEFEA] text-[#9AA18F] cursor-not-allowed"
                )}
              >
                {pausedSession ? (
                  <>
                    <Play size={14} fill="currentColor" aria-hidden="true" />
                    Lanjut
                  </>
                ) : (
                  <>
                    <Pause size={14} fill="currentColor" aria-hidden="true" />
                    Jeda
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleStop}
                disabled={!canStop}
                className={cn(
                  "w-full col-span-2 lg:col-span-1 min-h-11 lg:min-h-10 font-medium text-xs px-3 rounded-full flex items-center justify-center gap-1.5 transition whitespace-nowrap",
                  !canStop
                    ? "bg-[#EFEFEA] text-[#9AA18F] cursor-not-allowed"
                    : sessionActive
                      ? "bg-[#D96B60] hover:bg-[#C95B50] text-white shadow-sm cursor-pointer"
                      : "border border-[#D96B60]/60 text-[#C24B3F] hover:bg-[#FDF1EE] cursor-pointer"
                )}
              >
                <Square size={12} fill="currentColor" aria-hidden="true" />
                {sessionActive ? "Stop / Reset" : "Reset"}
              </button>
            </div>
            {offlineNote && (
              <p
                role="status"
                className="mt-3 flex items-start gap-1.5 text-[11px] font-medium leading-snug text-[#9C6A2F]"
              >
                <TriangleAlert
                  size={13}
                  className="mt-px shrink-0"
                  aria-hidden="true"
                />
                {offlineNote}
              </p>
            )}
          </div>
        </div>

        {/* Status Alat: status mesin, burner, dan koneksi dalam satu kartu. */}
        <DeviceStatusCard />
      </section>

      <StartConfirmDialog
        open={showConfirm}
        material={material}
        targetTemp={targetTemp}
        duration={duration}
        durationValid={durationValid}
        online={online}
        isSaving={isSaving}
        onClose={() => {
          if (!isSaving) {
            setShowConfirm(false);
          }
        }}
        onConfirm={handleStartConfirm}
      />
    </>
  );
}
