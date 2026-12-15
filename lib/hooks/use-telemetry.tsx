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
import { useSessionControl } from "@/lib/hooks/use-session-control";

export type MachineStatus =
  | "Mesin Mati"
  | "Mesin Siap"
  | "Sedang Proses"
  | "Jeda"
  | "LOCKOUT"
  | "Selesai";

export interface TelemetryData {
  id?: number;
  session_id: string;
  timestamp: string;
  temp_actual: number;
  temp_pt100_1: number;
  temp_pt100_2: number;
  temp_target: number;
  process_progress: number;
  remaining_time_seconds: number;
  machine_status: MachineStatus;
  burner1_active: boolean;
  burner2_active: boolean;
  pid_output_percent: number;
  material_type: string;
  duration_minutes: number;
}

export interface HistoryPoint {
  timestamp: Date;
  temp: number;
  target: number;
}

/** ESP32 dianggap online jika aktivitas terakhir <= 25 detik. */
const DEVICE_PRESENCE_TIMEOUT_MS = 25_000;
/** Timer lokal hanya jalan saat telemetri masih segar (kiriman tiap 2 detik). */
const TELEMETRY_STALE_MS = 8_000;
const CHART_WINDOW_MS = 20 * 60 * 1000;
const MAX_HISTORY_POINTS = 600;

function mergeHistoryPoints(
  prev: HistoryPoint[],
  incoming: HistoryPoint[]
): HistoryPoint[] {
  const byTimestamp = new Map<number, HistoryPoint>();

  for (const point of [...prev, ...incoming]) {
    byTimestamp.set(point.timestamp.getTime(), point);
  }

  const cutoff = Date.now() - CHART_WINDOW_MS;

  return Array.from(byTimestamp.values())
    .filter((point) => point.timestamp.getTime() >= cutoff)
    .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime())
    .slice(-MAX_HISTORY_POINTS);
}

function parseValidTimestamp(value: unknown): Date | null {
  const parsed = new Date(String(value ?? ""));
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function parseTimestamp(value: unknown): Date {
  return parseValidTimestamp(value) ?? new Date();
}

function latestDate(a: Date | null, b: Date | null): Date | null {
  if (!a) return b;
  if (!b) return a;
  return a.getTime() >= b.getTime() ? a : b;
}

const DEFAULT_TELEMETRY: TelemetryData = {
  session_id: "INIT",
  timestamp: new Date().toISOString(),
  temp_actual: 30.0,
  temp_pt100_1: 30.8,
  temp_pt100_2: 29.7,
  temp_target: 100.0,
  process_progress: 0.0,
  remaining_time_seconds: 0,
  machine_status: "Mesin Siap",
  burner1_active: false,
  burner2_active: false,
  pid_output_percent: 0,
  material_type: "Kain",
  duration_minutes: 60,
};

interface TelemetryContextType {
  telemetry: TelemetryData;
  historyPoints: HistoryPoint[];
  isConnected: boolean;
  /** Sisa waktu yang sudah didecrement lokal + resync dari server. */
  remainingSeconds: number;
  /** True jika tidak ada aktivitas perangkat dalam 25 detik terakhir. */
  isOffline: boolean;
  isDeviceOnline: boolean;
  /** True setelah web pernah menerima timestamp perangkat. */
  hasDevicePresence: boolean;
  /** Timestamp aktivitas terbaru dari telemetry atau heartbeat `device:*`. */
  lastDeviceSeenAt: Date | null;
  /** False sampai row telemetri pertama diterima. */
  hasReceivedData: boolean;
  lastTelemetryAt: Date | null;
  /** True sampai fetch telemetri awal selesai (sukses maupun gagal). */
  isInitialLoading: boolean;
  /** Online dan session_control berstatus idle/stopped. */
  isStandby: boolean;
  /** Status mesin yang sudah memperhitungkan koneksi dan status standby. */
  displayMachineStatus: MachineStatus;
  /** Ambil ulang telemetri terbaru + riwayat 20 menit dari server. */
  refreshTelemetry: () => Promise<void>;
}

const TelemetryContext = createContext<TelemetryContextType>({
  telemetry: DEFAULT_TELEMETRY,
  historyPoints: [],
  isConnected: false,
  remainingSeconds: 0,
  isOffline: true,
  isDeviceOnline: false,
  hasDevicePresence: false,
  lastDeviceSeenAt: null,
  hasReceivedData: false,
  lastTelemetryAt: null,
  isInitialLoading: true,
  isStandby: false,
  displayMachineStatus: "Mesin Mati",
  refreshTelemetry: async () => {},
});

export function TelemetryProvider({ children }: { children: ReactNode }) {
  const { control } = useSessionControl();
  const [telemetry, setTelemetry] = useState<TelemetryData>(DEFAULT_TELEMETRY);
  const [historyPoints, setHistoryPoints] = useState<HistoryPoint[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [isDeviceOnline, setIsDeviceOnline] = useState(false);
  const [hasReceivedData, setHasReceivedData] = useState(false);
  const [lastTelemetryAt, setLastTelemetryAt] = useState<Date | null>(null);
  const [isInitialLoading, setIsInitialLoading] = useState(true);

  const telemetryRef = useRef<TelemetryData>(DEFAULT_TELEMETRY);
  const lastTelemetryAtRef = useRef<Date | null>(null);
  const lastDeviceSeenAtRef = useRef<Date | null>(null);
  const controlStatusRef = useRef<string | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Aktivitas dari session_control hanya dihitung jika ditulis perangkat.
  // PATCH dari web tidak boleh membuat ESP32 terlihat online.
  useEffect(() => {
    controlStatusRef.current = control?.status ?? null;

    if (!control?.updated_by?.startsWith("device")) return;

    const seenAt = parseValidTimestamp(control.updated_at);
    if (
      seenAt &&
      (!lastDeviceSeenAtRef.current || seenAt > lastDeviceSeenAtRef.current)
    ) {
      lastDeviceSeenAtRef.current = seenAt;
    }
  }, [control?.status, control?.updated_at, control?.updated_by]);

  const applyTelemetry = useCallback(
    (row: TelemetryData, options?: { skipIfNotNewer?: boolean }) => {
      const receivedAt = parseTimestamp(row.timestamp);
      const latest = lastTelemetryAtRef.current;

      if (
        !options?.skipIfNotNewer ||
        !latest ||
        receivedAt.getTime() > latest.getTime()
      ) {
        telemetryRef.current = row;

        if (!latest || receivedAt > latest) {
          lastTelemetryAtRef.current = receivedAt;
          setLastTelemetryAt(receivedAt);
        }

        setTelemetry(row);
        setHasReceivedData(true);

        // Resync timer ke nilai asli dari server setiap row baru masuk.
        setRemainingSeconds(
          Math.max(0, Number(row.remaining_time_seconds) || 0)
        );
      }

      if (
        !lastDeviceSeenAtRef.current ||
        receivedAt > lastDeviceSeenAtRef.current
      ) {
        lastDeviceSeenAtRef.current = receivedAt;
      }

      if (
        Date.now() - receivedAt.getTime() <= DEVICE_PRESENCE_TIMEOUT_MS
      ) {
        setIsDeviceOnline(true);
      }
    },
    []
  );

  const fetchTelemetry = useCallback(
    async (options?: { throwOnError?: boolean }) => {
      const { data, error } = await supabase
        .from("telemetry")
        .select("*")
        .order("timestamp", { ascending: false })
        .limit(MAX_HISTORY_POINTS);

      if (error) {
        console.error("[useTelemetry] fetch error:", error.message, error);
        if (options?.throwOnError) {
          throw new Error("Gagal memuat telemetri terbaru.");
        }
        return;
      }

      if (!mountedRef.current) return;
      if (!data || data.length === 0) return;

      applyTelemetry(data[0] as TelemetryData, {
        skipIfNotNewer: options?.throwOnError,
      });

      const cutoff = Date.now() - CHART_WINDOW_MS;
      const points = data
        .slice()
        .reverse()
        .map((row) => ({
          timestamp: parseTimestamp(row.timestamp),
          temp: Number(row.temp_actual),
          target: Number(row.temp_target),
        }))
        .filter((p) => p.timestamp.getTime() >= cutoff);

      setHistoryPoints((prev) => mergeHistoryPoints(prev, points));

      const seenAt = lastDeviceSeenAtRef.current;
      setIsDeviceOnline(
        !!seenAt &&
          Date.now() - seenAt.getTime() <= DEVICE_PRESENCE_TIMEOUT_MS
      );
    },
    [applyTelemetry]
  );

  const refreshTelemetry = useCallback(async () => {
    await fetchTelemetry({ throwOnError: true });
  }, [fetchTelemetry]);

  useEffect(() => {
    let isMounted = true;

    // 1. Initial fetch: status terbaru + riwayat 20 menit terakhir.
    async function fetchInitial() {
      try {
        await fetchTelemetry();
      } finally {
        // Lepas gate notifikasi offline setelah data awal (atau kegagalan)
        // diketahui, supaya badge tidak berkedip dengan id "waiting" yang
        // berbeda dari id episode terakhir yang sudah dibaca.
        if (isMounted) setIsInitialLoading(false);
      }
    }

    fetchInitial();

    // 2. Realtime subscription.
    const channelName = `realtime-telemetry-${Date.now()}`;
    const channel = supabase
      .channel(channelName)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "telemetry",
        },
        (payload) => {
          if (!isMounted) return;
          applyTelemetry(payload.new as TelemetryData);
        }
      )
      .subscribe((status, err) => {
        console.log(`[useTelemetry] Realtime status: ${status}`, err || "");
        if (isMounted) setIsConnected(status === "SUBSCRIBED");
      });

    return () => {
      isMounted = false;
      supabase.removeChannel(channel);
    };
  }, [applyTelemetry, fetchTelemetry]);

  // 3. Tick lokal 1 detik: timer hybrid + deteksi online/offline.
  useEffect(() => {
    const interval = setInterval(() => {
      const seenAt = lastDeviceSeenAtRef.current;
      const online =
        !!seenAt &&
        Date.now() - seenAt.getTime() <= DEVICE_PRESENCE_TIMEOUT_MS;

      setIsDeviceOnline((prev) => (prev === online ? prev : online));

      if (!online) return;

      // Timer hanya boleh jalan saat sesi aktif dan telemetri masih segar.
      const lastTelemetry = lastTelemetryAtRef.current;
      const telemetryFresh =
        !!lastTelemetry &&
        Date.now() - lastTelemetry.getTime() <= TELEMETRY_STALE_MS;

      if (!telemetryFresh) return;

      const controlStatus = controlStatusRef.current;
      if (
        controlStatus === "idle" ||
        controlStatus === "stopped" ||
        controlStatus === "paused"
      ) {
        return;
      }

      // Timer baru berjalan setelah kedua burner terverifikasi aktif.
      // Saat fase pemantikan, nilai dari ESP32 dibiarkan apa adanya.
      const current = telemetryRef.current;
      const bothBurnersActive =
        Boolean(current.burner1_active) && Boolean(current.burner2_active);

      if (
        current.machine_status === "Sedang Proses" &&
        bothBurnersActive
      ) {
        setRemainingSeconds((prev) => Math.max(0, prev - 1));
      }
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const lastControlSeenAt =
    control?.updated_by?.startsWith("device") && control.updated_at
      ? parseValidTimestamp(control.updated_at)
      : null;
  const lastDeviceSeenAt = latestDate(lastTelemetryAt, lastControlSeenAt);
  const hasDevicePresence = lastDeviceSeenAt !== null;
  const isOffline = !isDeviceOnline;
  const isStandby =
    isDeviceOnline &&
    (control?.status === "idle" || control?.status === "stopped");

  // ponytail: kontrak firmware memakai LOCKOUT, UI lama masih memakai Jeda.
  // Petakan di satu tempat sampai UI dashboard ikut kontrak.
  let displayMachineStatus: MachineStatus =
    telemetry.machine_status === "LOCKOUT"
      ? "Jeda"
      : telemetry.machine_status || "Mesin Siap";

  if (!isDeviceOnline) {
    displayMachineStatus = "Mesin Mati";
  } else if (control?.status === "idle") {
    displayMachineStatus = "Mesin Siap";
  } else if (control?.status === "paused") {
    displayMachineStatus = "Jeda";
  } else if (control?.status === "stopped") {
    displayMachineStatus =
      telemetry.machine_status === "Selesai" ? "Selesai" : "Mesin Siap";
  } else if (
    control?.status === "running" &&
    (telemetry.machine_status === "Mesin Siap" ||
      telemetry.machine_status === "Selesai")
  ) {
    displayMachineStatus = "Sedang Proses";
  }

  return (
    <TelemetryContext.Provider
      value={{
        telemetry,
        historyPoints,
        isConnected,
        remainingSeconds,
        isOffline,
        isDeviceOnline,
        hasDevicePresence,
        lastDeviceSeenAt,
        hasReceivedData,
        lastTelemetryAt,
        isInitialLoading,
        isStandby,
        displayMachineStatus,
        refreshTelemetry,
      }}
    >
      {children}
    </TelemetryContext.Provider>
  );
}

export function useTelemetry() {
  return useContext(TelemetryContext);
}
