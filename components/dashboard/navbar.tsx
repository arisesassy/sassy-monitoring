"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useRef, useEffect } from "react";
import { CircleHelp } from "lucide-react";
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
  const { notifications, unreadCount, dismiss, markAllRead } = useNotifications();
  const [showNotif, setShowNotif] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [user, setUser] = useState<SessionUser | null>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const notifPopoverRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const notifButtonRef = useRef<HTMLButtonElement>(null);

  // Kunci stabil untuk efek "tandai terbaca"; array notifications dibuat ulang
  // tiap render, jadi jangan dipakai langsung sebagai dependency.
  const notifIdsKey = notifications.map((item) => item.id).join("|");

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
      const target = e.target as Node;
      const insideNotif =
        notifRef.current?.contains(target) ||
        notifPopoverRef.current?.contains(target);
      if (!insideNotif) setShowNotif(false);
      if (profileRef.current && !profileRef.current.contains(target)) setShowProfile(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  // Selama popover terbuka, notifikasi yang terlihat dianggap sudah dibaca.
  // Ini juga menangani notifikasi baru yang masuk saat popover masih terbuka.
  useEffect(() => {
    if (!showNotif) return;
    markAllRead(notifIdsKey ? notifIdsKey.split("|") : []);
  }, [showNotif, notifIdsKey, markAllRead]);

  // Escape menutup popover dan mengembalikan fokus ke tombol lonceng.
  useEffect(() => {
    if (!showNotif) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setShowNotif(false);
        notifButtonRef.current?.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [showNotif]);

  function toggleNotifications() {
    const next = !showNotif;
    setShowNotif(next);
    setShowProfile(false);
    // Tandai langsung saat diklik supaya badge hilang tanpa menunggu efek.
    if (next) {
      markAllRead(notifications.map((item) => item.id));
    }
  }

  return (
    <header className={cn("w-full min-h-12 min-w-0 max-w-full flex items-center justify-between gap-2 sm:gap-3 relative", className)}>
      <div className="hidden sm:block sm:flex-1" />
      <nav className="bg-[#FAFAF7] rounded-full p-1 sm:p-1.5 min-w-0 shrink flex items-center shadow-sm border border-[#ECEEE5]">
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
                  : "text-[#5B6250] hover:text-[#2B3024]"
              )}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="sm:flex-1 shrink-0 flex justify-end items-center gap-1.5 sm:gap-3">
        {/* Help / Guide */}
        <Link
          href="/guide"
          aria-label="Buka panduan penggunaan"
          title="Panduan penggunaan"
          className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-[#EFEFEA] border border-[#ECEEE5] shadow-sm flex items-center justify-center text-[#555] hover:bg-[#E5E6DF] hover:text-[#536431] transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6E8143]"
        >
          <CircleHelp
            aria-hidden="true"
            className="w-[18px] h-[18px] sm:w-5 sm:h-5"
          />
        </Link>

        {/* Notification Icon */}
        <div ref={notifRef} className="relative">
          <button
            ref={notifButtonRef}
            type="button"
            onClick={toggleNotifications}
            className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-[#EFEFEA] border border-[#ECEEE5] shadow-sm flex items-center justify-center cursor-pointer hover:bg-[#E5E6DF] transition relative"
            aria-label={
              unreadCount > 0
                ? `Notifikasi, ${unreadCount} belum dibaca`
                : "Notifikasi"
            }
            aria-haspopup="true"
            aria-expanded={showNotif}
            aria-controls="notification-popover"
          >
            {/* Bell icon */}
            <svg className="w-[18px] h-[18px] sm:w-5 sm:h-5" viewBox="0 0 24 24" fill="none" stroke={unreadCount > 0 ? "#6E8143" : "#555"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 sm:min-w-4.5 sm:h-4.5 px-1 bg-[#D96B60] text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>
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
            <div className="absolute right-0 top-12 sm:top-14 w-[min(16rem,calc(100vw-2rem))] bg-white rounded-2xl shadow-lg border border-[#ECEEE5] z-50 overflow-hidden">
              <div className="px-4 py-4 border-b border-[#ECEEE5] flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#6E8143] flex items-center justify-center text-white text-xs font-bold shrink-0">
                  {initials}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#2B3024] truncate">{displayName}</p>
                  <p className="text-[11px] text-[#767E69] truncate">{displayEmail}</p>
                </div>
              </div>
              <div className="px-4 py-2">
                <p className="text-[11px] text-[#9AA18F] font-medium">{displayRole}</p>
              </div>
              <div className="border-t border-[#ECEEE5]">
                <Link
                  href="/profile"
                  onClick={() => setShowProfile(false)}
                  className="block px-4 py-2.5 text-xs font-medium text-[#3B4132] hover:bg-[#F5F7EE] transition"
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

      {/* Notification Popover — ditambatkan ke header, bukan ke tombol lonceng,
          supaya panel selebar 20rem tidak keluar layar di ponsel. */}
      {showNotif && (
        <div
          ref={notifPopoverRef}
          id="notification-popover"
          role="region"
          aria-label="Daftar notifikasi"
          className="absolute right-0 top-full mt-2 z-50 w-[min(20rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-[#ECEEE5] bg-white shadow-lg"
        >
          <div className="flex items-center justify-between px-4 py-3 border-b border-[#ECEEE5]">
            <h3 className="text-sm font-semibold text-[#2B3024]">Notifikasi</h3>
            {notifications.length > 0 && (
              <span className="text-[10px] font-semibold text-[#6E8143] bg-[#EEF1E7] px-2 py-0.5 rounded-full">
                {notifications.length} aktif
              </span>
            )}
          </div>
          {/* data-lenis-prevent: roda mouse di dalam daftar menggulir daftar,
              bukan halaman. overscroll-contain mencegah scroll menembus. */}
          <div
            data-lenis-prevent
            className="max-h-[min(22rem,calc(100dvh-10rem))] overflow-y-auto overscroll-contain"
          >
            {notifications.length === 0 ? (
              <div className="px-4 py-6 text-center">
                <p className="text-xs text-[#9AA18F]">Tidak ada notifikasi aktif.</p>
              </div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  className="px-4 py-3 border-b border-[#ECEEE5] last:border-0 bg-[#F5F7EE] flex items-start gap-2.5"
                >
                  <span
                    className={cn(
                      "w-2 h-2 rounded-full mt-1.5 shrink-0",
                      n.type === "warn" || n.type === "error"
                        ? "bg-[#D96B60]"
                        : "bg-[#6E8143]"
                    )}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-[#2B3024] font-medium leading-relaxed">
                      {n.text}
                    </p>
                    <p className="text-[10px] text-[#9AA18F] mt-0.5">
                      {n.createdAt ? formatNotifTime(n.createdAt) : "Menunggu data"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => dismiss(n.id)}
                    aria-label="Hapus notifikasi"
                    className="-mr-1.5 -mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-base leading-none text-[#9AA18F] transition hover:bg-[#E4E7DC] hover:text-[#556338] cursor-pointer"
                  >
                    ×
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </header>
  );
}
