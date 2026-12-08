"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";

interface UserManagementCardProps {
  initialName?: string;
  initialUsername?: string;
}

export function UserManagementCard({
  initialName = "Operator",
  initialUsername = "operator",
}: UserManagementCardProps) {
  const [name, setName] = useState(initialName);
  const [password, setPassword] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsSaving(true);
    setMessage(null);

    try {
      const updates: { data?: Record<string, unknown>; password?: string } = {};

      // Update user metadata (name) & username
      if (name !== initialName) {
        updates.data = { display_name: name };
      }

      if (Object.keys(updates).length > 0) {
        await supabase.auth.updateUser(updates);
      }

      // Update password jika diisi
      if (password.trim()) {
        await supabase.auth.updateUser({ password });
      }

      setPassword("");
      setMessage({ type: "success", text: "✓ Perubahan berhasil disimpan" });
      setTimeout(() => setMessage(null), 2500);
    } catch (err) {
      setMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal menyimpan perubahan",
      });
    } finally {
      setIsSaving(false);
    }
  }

  function handleReset() {
    setName(initialName);
    setPassword("");
    setMessage(null);
  }

  return (
    <section className="md:col-span-7 bg-[#F4F5F0] rounded-3xl p-8 sm:p-9 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-[#ECEEE7]">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-[#556338] tracking-tight">Profil Pengguna</h2>
        <p className="text-sm text-[#7F876E] mt-1">User management dilakukan oleh administrator di Supabase</p>
      </div>

      {/* Active User Row */}
      <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#DCDDD8]">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-full bg-[#728248] flex items-center justify-center text-white font-bold text-sm shrink-0">
            {name.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <h3 className="text-lg font-bold text-[#4B5731] leading-snug">{name}</h3>
            <p className="text-sm text-[#7F876E]">@{initialUsername}</p>
          </div>
        </div>
        <span className="bg-[#728248] text-white text-xs font-semibold px-4 py-1 rounded-full shadow-sm">
          Anda
        </span>
      </div>

      {/* Edit Form */}
      <form className="space-y-4" onSubmit={handleSubmit}>
        {/* Field: Nama */}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-[#657053]" htmlFor="nama">
            Nama Tampilan
          </label>
          <input
            id="nama"
            name="nama"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={isSaving}
            className="w-full h-10 px-5 rounded-full border-[1.5px] border-[#A8B294] focus:border-[#728248] focus:ring-2 focus:ring-[#728248]/15 outline-none text-sm text-[#3F482B] bg-transparent transition disabled:opacity-60 disabled:cursor-not-allowed"
          />
        </div>

        {/* Field: Password */}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-[#657053]" htmlFor="password">
            Password Baru
          </label>
          <input
            id="password"
            name="password"
            type="password"
            placeholder="Biarkan kosong jika tidak ingin diubah"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={isSaving}
            className="w-full h-10 px-5 rounded-full border-[1.5px] border-[#A8B294] focus:border-[#728248] focus:ring-2 focus:ring-[#728248]/15 outline-none text-sm text-[#3F482B] bg-transparent transition placeholder:text-gray-400 placeholder:text-xs disabled:opacity-60 disabled:cursor-not-allowed"
          />
        </div>

        {/* Message */}
        {message && (
          <p
            className={`text-xs font-semibold ${
              message.type === "success" ? "text-[#556338]" : "text-[#D96B60]"
            }`}
          >
            {message.text}
          </p>
        )}

        {/* Form Actions */}
        <div className="flex items-center gap-4 pt-4">
          <button
            type="button"
            onClick={handleReset}
            disabled={isSaving}
            className="w-1/2 py-2.5 rounded-full border border-[#8C9872] text-[#5E6A44] hover:bg-[#EBECE4] font-medium text-center transition-colors cursor-pointer text-sm disabled:opacity-60 disabled:cursor-not-allowed"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={isSaving}
            className="w-1/2 py-2.5 rounded-full bg-[#728248] hover:bg-[#64723e] text-white font-medium text-center shadow-sm transition-all cursor-pointer text-sm disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isSaving ? (
              <>
                <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                Menyimpan…
              </>
            ) : (
              "Simpan"
            )}
          </button>
        </div>
      </form>
    </section>
  );
}
