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
}

const NotificationsContext = createContext<NotificationsContextType>({
  notifications: [],
  unreadCount: 0,
  dismiss: () => {},
});

export function NotificationsProvider({ children }: { children: ReactNode }) {
  const { telemetry } = useTelemetry();
  const { control } = useSessionControl();
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());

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

  const notifications: AppNotification[] = [];
  const telemetryAt = telemetry?.timestamp
    ? new Date(telemetry.timestamp)
    : new Date();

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

  return (
    <NotificationsContext.Provider
      value={{
        notifications: visibleNotifications,
        unreadCount: visibleNotifications.length,
        dismiss,
      }}
    >
      {children}
    </NotificationsContext.Provider>
  );
}

export function useNotifications() {
  return useContext(NotificationsContext);
}
