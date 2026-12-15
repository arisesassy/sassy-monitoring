"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AccountCard } from "@/components/profile/account-card";
import { UserManagementCard } from "@/components/profile/user-management-card";
import { supabase } from "@/lib/supabase";

interface ProfileInfo {
  name: string;
  username: string;
  role: string;
}

export default function ProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<ProfileInfo | null>(null);

  // Ambil identitas asli dari sesi Supabase, bukan placeholder.
  useEffect(() => {
    let active = true;

    supabase.auth
      .getUser()
      .then(({ data }) => {
        if (!active) return;

        const current = data.user;
        if (!current) {
          setProfile({ name: "Admin", username: "admin", role: "Administrator" });
          return;
        }

        const meta = current.user_metadata ?? {};
        const emailPrefix = current.email?.split("@")[0];

        setProfile({
          name:
            (meta.display_name as string | undefined) ||
            (meta.full_name as string | undefined) ||
            emailPrefix ||
            "Admin",
          username:
            (meta.username as string | undefined) || emailPrefix || "admin",
          role:
            (current.app_metadata?.role as string | undefined) ||
            "Administrator",
        });
      })
      .catch(() => {
        // Jangan biarkan halaman tertahan di "Memuat…" bila sesi gagal dibaca.
        if (active) {
          setProfile({ name: "Admin", username: "admin", role: "Administrator" });
        }
      });

    return () => {
      active = false;
    };
  }, []);

  async function handleLogout() {
    await supabase.auth.signOut();
    // Clear session cookie
    document.cookie = "sb-access-token=; path=/; max-age=0";
    router.push("/login");
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
      <AccountCard
        role={profile?.role ?? "Administrator"}
        deviceName="ESP32-S3"
        onLogout={handleLogout}
      />
      <UserManagementCard
        initialName={profile?.name ?? ""}
        initialUsername={profile?.username ?? ""}
        onNameSaved={(newName) =>
          setProfile((prev) => (prev ? { ...prev, name: newName } : prev))
        }
      />
    </div>
  );
}
