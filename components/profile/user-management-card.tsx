"use client";

import { useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";
import { toastSuccess, toastError } from "@/lib/toast-helpers";

interface UserManagementCardProps {
  initialName?: string;
  initialUsername?: string;
  onNameSaved?: (name: string) => void;
}

function initialsOf(value: string) {
  const parts = value.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "AD";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function UserManagementCard({
  initialName = "Operator",
  initialUsername = "operator",
  onNameSaved,
}: UserManagementCardProps) {
  const [name, setName] = useState(initialName);
  const [password, setPassword] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  // Profil diambil asinkron setelah render pertama. Sinkronkan nama saat
  // data siap, tetapi jangan timpa ketikan yang sedang berjalan.
  const isNameDirtyRef = useRef(false);

  useEffect(() => {
    if (!isNameDirtyRef.current) setName(initialName);
  }, [initialName]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsSaving(true);

    try {
      const trimmedName = name.trim();

      if (!trimmedName) {
        toastError("Nama tampilan tidak boleh kosong");
        setIsSaving(false);
        return;
      }

      const updates: { data?: Record<string, unknown>; password?: string } = {};

      if (trimmedName !== initialName) {
        updates.data = { display_name: trimmedName };
      }

      if (Object.keys(updates).length > 0) {
        const { error } = await supabase.auth.updateUser(updates);
        if (error) throw new Error(error.message);
      }

      // Update password jika diisi
      if (password.trim()) {
        const { error } = await supabase.auth.updateUser({ password });
        if (error) throw new Error(error.message);
      }

      setName(trimmedName);
      isNameDirtyRef.current = false;
      onNameSaved?.(trimmedName);
      setPassword("");
      toastSuccess("Perubahan berhasil disimpan");
    } catch (err) {
      toastError(
        err instanceof Error ? err.message : "Gagal menyimpan perubahan"
      );
    } finally {
      setIsSaving(false);
    }
  }

  function handleReset() {
    isNameDirtyRef.current = false;
    setName(initialName);
    setPassword("");
  }

  return (
    <section className="md:col-span-7 bg-[#F4F5F0] rounded-3xl p-8 sm:p-9 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-[#ECEEE7]">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-[#556338] tracking-tight">
          Profil Pengguna
        </h2>
        <p className="text-sm text-[#7F876E] mt-1">
          User management dilakukan oleh administrator di Supabase
        </p>
      </div>

      {/* Active User Row */}
      <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#DCDDD8]">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-full bg-[#728248] flex items-center justify-center text-white font-bold text-sm shrink-0">
            {initialsOf(name)}
          </div>
          <div>
            <h3 className="text-lg font-bold text-[#4B5731] leading-snug">
              {name || "Memuat…"}
            </h3>
            <p className="text-sm text-[#7F876E]">
              @{initialUsername || "memuat"}
            </p>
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
          <label
            className="text-sm font-medium text-[#657053]"
            htmlFor="nama"
          >
            Nama Tampilan
          </label>
          <input
            id="nama"
            name="nama"
            type="text"
            value={name}
            onChange={(e) => {
              isNameDirtyRef.current = true;
              setName(e.target.value);
            }}
            disabled={isSaving}
            className="w-full h-10 px-5 rounded-full border-[1.5px] border-[#A8B294] focus:border-[#728248] focus:ring-2 focus:ring-[#728248]/15 outline-none text-sm text-[#3F482B] bg-transparent transition disabled:opacity-60 disabled:cursor-not-allowed"
          />
        </div>

        {/* Field: Password */}
        <div className="flex flex-col gap-1.5">
          <label
            className="text-sm font-medium text-[#657053]"
            htmlFor="password"
          >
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
