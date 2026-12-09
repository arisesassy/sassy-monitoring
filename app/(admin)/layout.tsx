import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Navbar } from "@/components/dashboard/navbar";
import { AuthGuard } from "@/components/providers/auth-guard";
import { SessionControlProvider } from "@/lib/hooks/use-session-control";
import { TelemetryProvider } from "@/lib/hooks/use-telemetry";
import { NotificationsProvider } from "@/lib/hooks/use-notifications";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <AuthGuard>
      <SessionControlProvider>
        <TelemetryProvider>
          <NotificationsProvider>
            <main className="min-h-screen bg-[#F6F7F2] px-4 py-5 sm:p-6 md:p-8 pb-16 flex justify-center">
              <div className="w-full max-w-[1280px] flex flex-col gap-6">
                <Navbar />
                {children}
              </div>
            </main>
          </NotificationsProvider>
        </TelemetryProvider>
      </SessionControlProvider>
    </AuthGuard>
  );
}
