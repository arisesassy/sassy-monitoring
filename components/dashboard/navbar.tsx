"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useRef, useEffect } from "react";
import { cn } from "@/lib/utils";
import { useNotifications } from "@/lib/hooks/use-notifications";
import { supabase } from "@/lib/supabase";

interface NavbarProps {
  className?: string;
}

interface SessionUser {
  name: string;
  email: string;
  role: string;
}

function initialsOf(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function formatNotifTime(date: Date) {
  const diff = Date.now() - date.getTime();
  if (diff < 60_000) return "Baru saja";
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)} menit lalu`;
  return date.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
}

export function Navbar({ className }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { notifications, unreadCount, dismiss } = useNotifications();
  const [showNotif, setShowNotif] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [user, setUser] = useState<SessionUser | null>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const navItems = [
    { label: "Dashboard", href: "/dashboard" },
    { label: "Riwayat", href: "/history" },
    { label: "Akun", href: "/profile" },
  ];

  // Ambil identitas user yang sedang login, bukan placeholder.
  useEffect(() => {
    let active = true;

    supabase.auth
      .getUser()
      .then(({ data }) => {
        const current = data.user;
        if (!active || !current) return;

        const meta = current.user_metadata ?? {};
        const displayName =
          (meta.display_name as string | undefined) ||
          (meta.full_name as string | undefined) ||
          current.email?.split("@")[0] ||
          "Admin";
        const role =
          (current.app_metadata?.role as string | undefined) || "Administrator";

        setUser({
          name: displayName,
          email: current.email ?? "",
          role,
        });
      })
      .catch(() => {
        /* biarkan fallback inisial tampil */
      });

    return () => {
      active = false;
    };
  }, []);

  const displayName = user?.name ?? "Admin";
  const displayEmail = user?.email ?? "";
  const displayRole = user?.role ?? "Administrator";
  const initials = initialsOf(displayName) || "AD";

  // Close popover on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setShowNotif(false);
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setShowProfile(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <header className={cn("w-full min-h-12 min-w-0 max-w-full flex items-center justify-between gap-2 sm:gap-3 relative", className)}>
      <div className="hidden sm:block sm:flex-1" />
      <nav className="bg-[#FAFAF7] rounded-full p-1 sm:p-1.5 min-w-0 shrink flex items-center shadow-sm border border-gray-100">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "font-medium px-2.5 sm:px-7 py-1.5 sm:py-2.5 rounded-full text-[11px] sm:text-sm whitespace-nowrap transition-colors",
                isActive
                  ? "bg-[#6E8143] text-white shadow-sm"
                  : "text-gray-600 hover:text-gray-900"
              )}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="sm:flex-1 shrink-0 flex justify-end items-center gap-1.5 sm:gap-3">
        {/* Notification Icon */}
        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => { setShowNotif(!showNotif); setShowProfile(false); }}
            className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-[#EFEFEA] border border-gray-100 shadow-sm flex items-center justify-center cursor-pointer hover:bg-[#E5E6DF] transition relative"
            aria-label={
              unreadCount > 0
                ? `Notifikasi, ${unreadCount} belum dibaca`
                : "Notifikasi"
            }
            aria-haspopup="true"
            aria-expanded={showNotif}
          >
            {/* Bell icon */}
            <svg className="w-[18px] h-[18px] sm:w-5 sm:h-5" viewBox="0 0 24 24" fill="none" stroke={unreadCount > 0 ? "#6E8143" : "#555"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 sm:w-4.5 sm:h-4.5 bg-[#D96B60] text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Notification Popover */}
          {showNotif && (
            <div className="absolute right-0 top-12 sm:top-14 w-[min(20rem,calc(100vw-2rem))] bg-white rounded-2xl shadow-lg border border-gray-100 z-50 overflow-hidden">
              <div className="px-4 py-3 border-b border-gray-100">
                <h3 className="text-sm font-semibold text-gray-800">Notifikasi</h3>
              </div>
              <div className="max-h-64 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="px-4 py-6 text-center">
                    <p className="text-xs text-gray-400">Tidak ada notifikasi aktif.</p>
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      className="px-4 py-3 border-b border-gray-50 last:border-0 bg-[#F5F7EE] flex items-start gap-2"
                    >
                      <span
                        className={cn(
                          "w-2 h-2 rounded-full mt-1 shrink-0",
                          n.type === "warn" || n.type === "error"
                            ? "bg-[#D96B60]"
                            : "bg-[#6E8143]"
                        )}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs text-gray-800 font-medium">{n.text}</p>
                        <p className="text-[10px] text-gray-400 mt-0.5">
                          {formatNotifTime(n.createdAt)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => dismiss(n.id)}
                        aria-label="Tutup notifikasi"
                        className="text-gray-400 hover:text-gray-600 text-sm leading-none cursor-pointer px-1"
                      >
                        ×
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Profile Avatar */}
        <div ref={profileRef} className="relative">
          <button
            type="button"
            onClick={() => { setShowProfile(!showProfile); setShowNotif(false); }}
            className="w-9 h-9 sm:w-12 sm:h-12 rounded-full bg-[#6E8143] shadow-sm flex items-center justify-center cursor-pointer hover:bg-[#5E7036] transition text-white text-xs sm:text-sm font-bold shrink-0"
            aria-label="Profil"
            aria-haspopup="true"
            aria-expanded={showProfile}
          >
            {initials}
          </button>

          {/* Profile Popover */}
          {showProfile && (
            <div className="absolute right-0 top-12 sm:top-14 w-[min(16rem,calc(100vw-2rem))] bg-white rounded-2xl shadow-lg border border-gray-100 z-50 overflow-hidden">
              <div className="px-4 py-4 border-b border-gray-100 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#6E8143] flex items-center justify-center text-white text-xs font-bold shrink-0">
                  {initials}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-gray-800 truncate">{displayName}</p>
                  <p className="text-[11px] text-gray-500 truncate">{displayEmail}</p>
                </div>
              </div>
              <div className="px-4 py-2">
                <p className="text-[11px] text-gray-400 font-medium">{displayRole}</p>
              </div>
              <div className="border-t border-gray-100">
                <Link
                  href="/profile"
                  onClick={() => setShowProfile(false)}
                  className="block px-4 py-2.5 text-xs font-medium text-gray-700 hover:bg-gray-50 transition"
                >
                  Pengaturan Akun
                </Link>
                <button
                  type="button"
                  onClick={async () => {
                    await supabase.auth.signOut();
                    document.cookie = "sb-access-token=; path=/; max-age=0";
                    router.replace("/login");
                  }}
                  className="w-full text-left px-4 py-2.5 text-xs font-medium text-[#D96B60] hover:bg-red-50 transition cursor-pointer"
                >
                  Keluar
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
