"use client";

import { useRouter } from "next/navigation";
import { AccountCard } from "@/components/profile/account-card";
import { UserManagementCard } from "@/components/profile/user-management-card";

export default function ProfilePage() {
  const router = useRouter();

  async function handleLogout() {
    const { supabase } = await import("@/lib/supabase");
    await supabase.auth.signOut();
    // Clear session cookie
    document.cookie = "sb-access-token=; path=/; max-age=0";
    router.push("/login");
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
      <AccountCard
        role="Operator"
        deviceName="ESP32-S3"
        onLogout={handleLogout}
      />
      <UserManagementCard
        initialName="Operator"
        initialUsername="operator"
      />
    </div>
  );
}
