"use client";

import { useEffect, useRef } from "react";
import { useIdleTimer } from "@/lib/hooks/use-idle-timer";
import { toastPersistent, dismissToast } from "@/lib/toast-helpers";

export function IdleMonitor() {
  useIdleTimer();
  const toastIdRef = useRef<string | null>(null);

  useEffect(() => {
    function handleWarning() {
      if (!toastIdRef.current) {
        toastIdRef.current = toastPersistent(
          "Sesi akan berakhir dalam 2 menit. Gerakkan mouse atau tekan tombol untuk tetap login.",
          "clock"
        );
      }
    }

    function handleActivity() {
      if (toastIdRef.current) {
        dismissToast(toastIdRef.current);
        toastIdRef.current = null;
      }
    }

    window.addEventListener("idle-warning", handleWarning);
    document.addEventListener("mousedown", handleActivity);
    document.addEventListener("keydown", handleActivity);

    return () => {
      window.removeEventListener("idle-warning", handleWarning);
      document.removeEventListener("mousedown", handleActivity);
      document.removeEventListener("keydown", handleActivity);
      if (toastIdRef.current) dismissToast(toastIdRef.current);
    };
  }, []);

  return null;
}
