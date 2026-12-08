"use client";

import { useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

const IDLE_TIMEOUT_MS = 30 * 60 * 1000; // 30 menit
const WARNING_TIME_MS = 2 * 60 * 1000; // 2 menit sebelum timeout

export function useIdleTimer() {
  const router = useRouter();
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const warningRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const hasWarned = useRef(false);

  const resetTimer = useCallback(() => {
    // Clear existing timers
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (warningRef.current) clearTimeout(warningRef.current);
    hasWarned.current = false;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduce.matches) return; // Skip jika user prefer reduced motion

    // Warning toast 2 menit sebelum logout
    warningRef.current = setTimeout(() => {
      if (!hasWarned.current) {
        hasWarned.current = true;
        const event = new CustomEvent("idle-warning", {
          detail: { timeRemaining: WARNING_TIME_MS },
        });
        window.dispatchEvent(event);
      }
    }, IDLE_TIMEOUT_MS - WARNING_TIME_MS);

    // Auto-logout setelah 30 menit
    timeoutRef.current = setTimeout(async () => {
      await supabase.auth.signOut();
      document.cookie = "sb-access-token=; path=/; max-age=0";
      router.push("/login");
    }, IDLE_TIMEOUT_MS);
  }, [router]);

  useEffect(() => {
    // Setup activity listeners
    const events = ["mousedown", "keydown", "touchstart", "scroll", "mousemove"];

    function handleActivity() {
      resetTimer();
    }

    events.forEach((event) => {
      document.addEventListener(event, handleActivity, { passive: true });
    });

    // Initial reset
    resetTimer();

    return () => {
      events.forEach((event) => {
        document.removeEventListener(event, handleActivity);
      });
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (warningRef.current) clearTimeout(warningRef.current);
    };
  }, [resetTimer]);
}
