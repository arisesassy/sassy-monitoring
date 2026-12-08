"use client";

import { useEffect, useState } from "react";
import { useIdleTimer } from "@/lib/hooks/use-idle-timer";

export function IdleMonitor() {
  useIdleTimer();
  const [showWarning, setShowWarning] = useState(false);

  useEffect(() => {
    function handleWarning() {
      setShowWarning(true);
    }

    function handleActivity() {
      if (showWarning) setShowWarning(false);
    }

    window.addEventListener("idle-warning", handleWarning);
    document.addEventListener("mousedown", handleActivity);
    document.addEventListener("keydown", handleActivity);

    return () => {
      window.removeEventListener("idle-warning", handleWarning);
      document.removeEventListener("mousedown", handleActivity);
      document.removeEventListener("keydown", handleActivity);
    };
  }, [showWarning]);

  if (!showWarning) return null;

  return (
    <div
      role="alert"
      className="fixed bottom-4 right-4 z-[999] max-w-sm rounded-2xl border border-[#E9C3BC] bg-[#FDF1EE] p-4 shadow-lg"
    >
      <p className="text-xs font-bold uppercase tracking-wider text-[#9C4A3F]">
        Sesi Akan Berakhir
      </p>
      <p className="mt-1 text-xs font-medium text-[#9C4A3F]">
        Tidak ada aktivitas dalam 28 menit. Gerakkan mouse atau tekan tombol untuk tetap login.
      </p>
    </div>
  );
}
