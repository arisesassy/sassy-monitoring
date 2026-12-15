"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { useTelemetry } from "@/lib/hooks/use-telemetry";
import { useSessionControl } from "@/lib/hooks/use-session-control";
import { getPauseAlert } from "@/lib/process-config";

export type AppNotificationType = "warn" | "info" | "error";

export interface AppNotification {
  id: string;
  type: AppNotificationType;
  text: string;
  createdAt: Date | null;
}

interface NotificationsContextType {
  notifications: AppNotification[];
  unreadCount: number;
  dismiss: (id: string) => void;
  /** Tandai semua notifikasi yang sedang tampil sudah dibaca. */
  markAllRead: (ids: string[]) => void;
}

const STORAGE_KEY = "sassy-notifications:v1";
const MAX_STORED_IDS = 50;

interface StoredNotificationState {
  dismissed: string[];
  read: string[];
}

function readStoredState(): StoredNotificationState {
  if (typeof window === "undefined") return { dismissed: [], read: [] };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { dismissed: [], read: [] };
    const parsed = JSON.parse(raw) as Partial<StoredNotificationState>;
    return {
      dismissed: Array.isArray(parsed.dismissed)
        ? parsed.dismissed.filter((id): id is string => typeof id === "string")
        : [],
      read: Array.isArray(parsed.read)
        ? parsed.read.filter((id): id is string => typeof id === "string")
        : [],
    };
  } catch {
    return { dismissed: [], read: [] };
  }
}

function recentIds(ids: Set<string>) {
  return Array.from(ids).slice(-MAX_STORED_IDS);
}

const subscribeNoop = () => () => {};

/**
 * False saat render server dan hidrasi pertama, true setelahnya.
 * Dipakai agar badge tidak berkedip saat localStorage baru dibaca di klien.
 */
function useHydrated() {
  return useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );
}

const NotificationsContext = createContext<NotificationsContextType>({
  notifications: [],
  unreadCount: 0,
  dismiss: () => {},
  markAllRead: () => {},
});

export function NotificationsProvider({ children }: { children: ReactNode }) {
  const {
    telemetry,
    isDeviceOnline,
    hasDevicePresence,
    lastDeviceSeenAt,
    isInitialLoading: isTelemetryLoading,
  } = useTelemetry();
  const { control, isLoading: isControlLoading } = useSessionControl();
  // Inisialisasi dari localStorage langsung di klien. Output yang bergantung
  // pada nilai ini (badge dan daftar) digate oleh `hydrated`, jadi render
  // server dan hidrasi pertama tetap sama.
  const [dismissed, setDismissed] = useState<Set<string>>(
    () => new Set(readStoredState().dismissed)
  );
  const [readIds, setReadIds] = useState<Set<string>>(
    () => new Set(readStoredState().read)
  );
  const hydrated = useHydrated();

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          dismissed: recentIds(dismissed),
          read: recentIds(readIds),
        })
      );
    } catch {
      // Mode privat atau storage penuh: abaikan. Aplikasi tetap berjalan,
      // hanya status terbaca tidak tersimpan antar sesi.
    }
  }, [dismissed, readIds, hydrated]);

  const isPaused =
    control?.status === "paused" ||
    (telemetry?.machine_status === "Jeda" &&
      control?.status !== "idle" &&
      control?.status !== "stopped");
  const pauseReason =
    control?.status === "paused" ? control.updated_by : null;
  const pauseAlert = isPaused ? getPauseAlert(pauseReason) : null;

  const dismiss = useCallback((id: string) => {
    setDismissed((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  }, []);

  // Gabungkan dengan id lama, bukan mengganti, supaya status terbaca tetap
  // tersimpan saat daftar notifikasi berubah (mis. alat sempat tersambung).
  const markAllRead = useCallback((ids: string[]) => {
    setReadIds((prev) => {
      if (ids.every((id) => prev.has(id))) return prev;
      const next = new Set(prev);
      for (const id of ids) next.add(id);
      return next;
    });
  }, []);

  const notifications: AppNotification[] = [];

  // Tunda peringatan offline sampai data awal telemetri DAN session_control
  // selesai dimuat. Sebelum itu, `lastDeviceSeenAt` bisa berubah dari satu
  // sumber ke sumber lain dan membuat id episode berganti sebentar.
  const isInitialLoading = isTelemetryLoading || isControlLoading;

  if (!isInitialLoading && !isDeviceOnline) {
    // Id berbasis episode: satu peringatan putus untuk tiap heartbeat
    // terakhir. Menutup satu outage tidak menyembunyikan outage berikutnya.
    notifications.push({
      id: lastDeviceSeenAt
        ? `device-offline:${lastDeviceSeenAt.getTime()}`
        : "device-offline:waiting",
      type: hasDevicePresence ? "error" : "warn",
      text: hasDevicePresence
        ? "ESP32 terputus. Heartbeat terakhir lebih dari 25 detik lalu — perintah belum akan diterima alat."
        : "Menunggu heartbeat ESP32. Pastikan alat menyala dan terhubung ke jaringan.",
      createdAt: lastDeviceSeenAt,
    });
  }

  if (pauseAlert) {
    notifications.push({
      id: `pause-${control?.updated_at ?? lastDeviceSeenAt?.getTime() ?? "current"}`,
      type: pauseAlert.type,
      text: pauseAlert.text,
      createdAt:
        control?.status === "paused" && control.updated_at
          ? new Date(control.updated_at)
          : lastDeviceSeenAt,
    });
  }

  const visibleNotifications = notifications.filter(
    (notification) => !dismissed.has(notification.id)
  );

  // Sebelum storage selesai dibaca, jangan tampilkan badge supaya angka
  // "belum dibaca" tidak berkedip 1 lalu hilang setiap kali halaman dimuat.
  const unreadCount = hydrated
    ? visibleNotifications.filter(
        (notification) => !readIds.has(notification.id)
      ).length
    : 0;

  return (
    <NotificationsContext.Provider
      value={{
        notifications: visibleNotifications,
        unreadCount,
        dismiss,
        markAllRead,
      }}
    >
      {children}
    </NotificationsContext.Provider>
  );
}

export function useNotifications() {
  return useContext(NotificationsContext);
}
