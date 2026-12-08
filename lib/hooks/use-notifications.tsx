"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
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
  createdAt: Date;
}

interface NotificationsContextType {
  notifications: AppNotification[];
  unreadCount: number;
  dismiss: (id: string) => void;
  /** Tandai semua notifikasi yang sedang tampil sudah dibaca. */
  markAllRead: (ids: string[]) => void;
}

const NotificationsContext = createContext<NotificationsContextType>({
  notifications: [],
  unreadCount: 0,
  dismiss: () => {},
  markAllRead: () => {},
});

export function NotificationsProvider({ children }: { children: ReactNode }) {
  const { telemetry, isDeviceOnline, hasDevicePresence } = useTelemetry();
  const { control } = useSessionControl();
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());
  const [readIds, setReadIds] = useState<Set<string>>(new Set());

  const isPaused =
    control?.status === "paused" ||
    (telemetry?.machine_status === "Jeda" &&
      control?.status !== "idle" &&
      control?.status !== "stopped");
  const pauseReason =
    control?.status === "paused" ? control.updated_by : null;
  const pauseAlert = isPaused ? getPauseAlert(pauseReason) : null;

  const dismiss = useCallback((id: string) => {
    setDismissed((prev) => new Set(prev).add(id));
  }, []);

  // Idempoten: kalau daftar id-nya sama, state tidak diganti, jadi tidak ada
  // render berulang saat popover terbuka.
  const markAllRead = useCallback((ids: string[]) => {
    setReadIds((prev) => {
      if (prev.size === ids.length && ids.every((id) => prev.has(id))) {
        return prev;
      }
      return new Set(ids);
    });
  }, []);

  const notifications: AppNotification[] = [];
  const telemetryAt = telemetry?.timestamp
    ? new Date(telemetry.timestamp)
    : new Date();

  if (!isDeviceOnline) {
    notifications.push({
      id: "device-offline",
      type: hasDevicePresence ? "error" : "warn",
      text: hasDevicePresence
        ? "ESP32 terputus. Heartbeat terakhir lebih dari 25 detik lalu — perintah belum akan diterima alat."
        : "Menunggu heartbeat ESP32. Pastikan alat menyala dan terhubung ke jaringan.",
      createdAt: telemetryAt,
    });
  }

  if (pauseAlert) {
    notifications.push({
      id: `pause-${control?.updated_at ?? telemetry?.timestamp ?? "current"}`,
      type: pauseAlert.type,
      text: pauseAlert.text,
      createdAt:
        control?.status === "paused" && control.updated_at
          ? new Date(control.updated_at)
          : telemetryAt,
    });
  }

  const visibleNotifications = notifications.filter(
    (notification) => !dismissed.has(notification.id)
  );

  const unreadCount = visibleNotifications.filter(
    (notification) => !readIds.has(notification.id)
  ).length;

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
