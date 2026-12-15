"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { supabase } from "@/lib/supabase";

export type SessionControlStatus = "idle" | "running" | "paused" | "stopped";

/** Vocabulary status di `session_control` sesuai kontrak firmware. */
type ContractStatus = "Siap" | "Proses" | "LOCKOUT" | "SELESAI";

function fromDbStatus(value: unknown): SessionControlStatus {
  switch (value) {
    case "Proses":
    case "running":
      return "running";
    case "LOCKOUT":
    case "paused":
      return "paused";
    case "SELESAI":
    case "stopped":
      return "stopped";
    default:
      return "idle";
  }
}

function toDbStatus(
  status: SessionControlStatus,
  current?: SessionControlStatus
): ContractStatus {
  switch (status) {
    case "running":
      return "Proses";
    case "paused":
      return "LOCKOUT";
    case "stopped":
      // Stop saat proses/lockout -> minta S3 LOCKOUT (abort); klik lagi saat
      // sudah LOCKOUT/SELESAI -> reset ke Siap (kontrak: Siap dari LOCKOUT/DONE = reset).
      return current === "running" ? "LOCKOUT" : "Siap";
    default:
      return "Siap";
  }
}

/** DB menyimpan `KAIN`/`KULIT`; UI tetap memakai `Kain`/`Kulit`. */
function fromDbMaterial(value: unknown): string | null {
  if (typeof value !== "string" || !value) return null;
  return value.toUpperCase() === "KULIT" ? "Kulit" : "Kain";
}

export interface SessionControlRow {
  id: number;
  status: SessionControlStatus;
  target_temp: number | null;
  duration_minutes: number | null;
  material_type: string | null;
  version: number;
  updated_by: string | null;
  updated_at: string;
}

export type SessionControlPatch = Partial<
  Pick<
    SessionControlRow,
    "status" | "target_temp" | "duration_minutes" | "material_type"
  >
>;

interface SessionControlContextType {
  control: SessionControlRow | null;
  isLoading: boolean;
  isSaving: boolean;
  updateControl: (patch: SessionControlPatch) => Promise<void>;
  /** Ambil ulang baris session_control id=1 dari server. */
  refreshControl: () => Promise<void>;
}

const SessionControlContext = createContext<SessionControlContextType>({
  control: null,
  isLoading: true,
  isSaving: false,
  updateControl: async () => {},
  refreshControl: async () => {},
});

export function SessionControlProvider({ children }: { children: ReactNode }) {
  const [control, setControl] = useState<SessionControlRow | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const latestControlRef = useRef<SessionControlRow | null>(null);

  const commitControl = useCallback((row: SessionControlRow) => {
    const normalized: SessionControlRow = {
      ...row,
      status: fromDbStatus(row.status),
      material_type: fromDbMaterial(row.material_type),
    };
    latestControlRef.current = normalized;
    setControl(normalized);
  }, []);

  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const fetchControl = useCallback(
    async (options?: { throwOnError?: boolean }) => {
      const { data, error } = await supabase
        .from("session_control")
        .select("*")
        .eq("id", 1)
        .maybeSingle();

      if (error) {
        console.error("[useSessionControl] fetch error:", error.message);
        if (options?.throwOnError) {
          throw new Error("Gagal memuat status kontrol terbaru.");
        }
      }

      if (mountedRef.current) {
        if (data) commitControl(data as SessionControlRow);
        setIsLoading(false);
      }
    },
    [commitControl]
  );

  const refreshControl = useCallback(async () => {
    await fetchControl({ throwOnError: true });
  }, [fetchControl]);

  useEffect(() => {
    let isMounted = true;

    async function loadInitial() {
      await fetchControl();
    }

    void loadInitial();

    // Fallback polling: heartbeat standby datang tiap 10 detik. Polling ini
    // menjaga deteksi online tetap akurat jika kanal Realtime terputus.
    const pollInterval = setInterval(fetchControl, 10_000);

    const channelName = `realtime-session-control-${Date.now()}`;
    const channel = supabase
      .channel(channelName)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "session_control",
        },
        () => {
          if (isMounted) fetchControl();
        }
      )
      .subscribe();

    return () => {
      isMounted = false;
      clearInterval(pollInterval);
      supabase.removeChannel(channel);
    };
  }, [fetchControl]);

  const updateControl = useCallback(
    async (patch: SessionControlPatch) => {
      setIsSaving(true);

      try {
        // Pastikan penulisan hanya terjadi dari sesi admin yang sudah login.
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError || !user) {
          throw new Error("Sesi login tidak valid. Silakan masuk kembali.");
        }

        // Version harus selalu naik agar ESP32 tidak memproses perintah lama.
        const currentVersion = Number(latestControlRef.current?.version ?? 0);
        const version = Math.max(
          Math.floor(Date.now() / 1000),
          currentVersion + 1
        );

        const { status, material_type, ...rest } = patch;

        const { data, error } = await supabase
          .from("session_control")
          .update({
            ...rest,
            ...(status
              ? { status: toDbStatus(status, latestControlRef.current?.status) }
              : {}),
            ...(material_type
              ? { material_type: material_type.toUpperCase() }
              : {}),
            version,
            updated_by: "web",
            updated_at: new Date().toISOString(),
          })
          .eq("id", 1)
          .select("*")
          .maybeSingle();

        if (error) throw error;
        if (data) commitControl(data as SessionControlRow);
      } finally {
        setIsSaving(false);
      }
    },
    [commitControl]
  );

  return (
    <SessionControlContext.Provider
      value={{ control, isLoading, isSaving, updateControl, refreshControl }}
    >
      {children}
    </SessionControlContext.Provider>
  );
}

export function useSessionControl() {
  return useContext(SessionControlContext);
}
