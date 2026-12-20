"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import Image from "next/image";
import type { Session } from "@supabase/supabase-js";
import { OriginButton } from "@/components/ui/origin-button";

function getSafeRedirectTarget() {
  if (typeof window === "undefined") return "/dashboard";

  const redirectTo = new URLSearchParams(window.location.search).get(
    "redirectTo",
  );

  // Hanya izinkan path absolut di origin yang sama. Backslash dan karakter
  // kontrol ditolak karena browser/Next.js dapat menormalisasinya menjadi
  // navigasi ke origin lain (mis. `/\evil.example` atau `//evil.example`).
  if (
    !redirectTo ||
    !redirectTo.startsWith("/") ||
    redirectTo.startsWith("//") ||
    redirectTo.includes("\\") ||
    /[\u0000-\u001F\u007F]/.test(redirectTo)
  ) {
    return "/dashboard";
  }

  try {
    // Periksa juga bentuk yang sudah di-decode, supaya `%2F%2Fhost` dan
    // `%5Chost` tidak lolos sebagai path lokal.
    const decoded = decodeURIComponent(redirectTo);
    if (
      !decoded.startsWith("/") ||
      decoded.startsWith("//") ||
      decoded.includes("\\") ||
      /[\u0000-\u001F\u007F]/.test(decoded)
    ) {
      return "/dashboard";
    }

    const target = new URL(redirectTo, window.location.origin);
    if (target.origin !== window.location.origin) return "/dashboard";

    // Normalisasi URL bisa mengubah `/%2e%2e/...` menjadi `//host`.
    // Pastikan hasil akhirnya tetap path lokal dengan satu slash awal.
    const safePath = `${target.pathname}${target.search}${target.hash}`;
    if (!safePath.startsWith("/") || safePath.startsWith("//")) {
      return "/dashboard";
    }

    return safePath;
  } catch {
    return "/dashboard";
  }
}

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Selama pemeriksaan sesi, form tidak ditampilkan supaya pengguna yang
  // sudah login tidak melihat (dan mengisi) form lagi.
  const [isCheckingSession, setIsCheckingSession] = useState(true);

  // Pengguna yang sesinya masih berlaku diteruskan ke dashboard, bukan
  // diminta login ulang. Sesi dianggap berlaku sampai idle timer
  // (30 menit) memanggil signOut — bukan sampai access token habis,
  // karena refresh token memperbaruinya.
  useEffect(() => {
    let active = true;

    async function checkExistingSession() {
      try {
        const { supabase } = await import("@/lib/supabase");

        const {
          data: { session: storedSession },
        } = await supabase.auth.getSession();

        if (!active || !storedSession) {
          if (active) setIsCheckingSession(false);
          return;
        }

        let session: Session | null = storedSession;
        const { data: userData, error: userError } =
          await supabase.auth.getUser();

        if (!active) return;

        if (userError || !userData.user) {
          // Access token kedaluwarsa di storage: coba perbarui dari
          // refresh token sebelum menyimpulkan sesi sudah mati.
          const { data: refreshed } = await supabase.auth.refreshSession();
          session = refreshed.session;

          if (!active) return;

          if (!session || !refreshed.user) {
            setIsCheckingSession(false);
            return;
          }
        }

        if (!session) {
          setIsCheckingSession(false);
          return;
        }

        // Samakan cookie dengan sesi terbaru supaya proxy menerima
        // navigasi ke /dashboard tanpa memantul kembali ke /login.
        const secure = location.protocol === "https:" ? "; Secure" : "";
        document.cookie = `sb-access-token=${session.access_token}; path=/; max-age=${session.expires_in}; SameSite=Lax${secure}`;

        router.replace(getSafeRedirectTarget());
        router.refresh();
      } catch {
        if (active) setIsCheckingSession(false);
      }
    }

    checkExistingSession();

    return () => {
      active = false;
    };
  }, [router]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsLoading(true);
    setError(null);

    const { supabase } = await import("@/lib/supabase");
    const { data, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) {
      setIsLoading(false);
      setError(
        authError.message === "Invalid login credentials"
          ? "Email atau kata sandi salah."
          : authError.message,
      );
      return;
    }

    if (data.session) {
      document.cookie = `sb-access-token=${data.session.access_token}; path=/; max-age=${data.session.expires_in}; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;

      router.replace(getSafeRedirectTarget());
      router.refresh();
      return;
    }

    setIsLoading(false);
    setError("Sesi tidak berhasil dibuat. Silakan coba kembali.");
  }

  return (
    <main
      className={
        isCheckingSession
          ? "min-h-[100dvh] overflow-hidden bg-[#FAFAF7] text-[#2B3024]"
          : "min-h-[100dvh] bg-[#FAFAF7] text-[#2B3024]"
      }
    >
      <div
        className="mx-auto grid min-h-[100dvh] max-w-[1600px] grid-cols-1 lg:grid-cols-2"
        inert={isCheckingSession || undefined}
        aria-hidden={isCheckingSession || undefined}
      >
        <section className="flex min-w-0 flex-col px-6 py-8 sm:px-12 lg:px-16 lg:py-10">
          <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <p className="text-sm font-semibold tracking-tight">
              SASSY Monitoring
            </p>

            <OriginButton href="/" variant="secondary" className="h-11 px-4 sm:h-9">
              <span className="inline-flex items-center gap-2">
                <ArrowLeft aria-hidden="true" className="size-4 shrink-0" />
                <span className="hidden sm:inline">Kembali ke beranda</span>
                <span className="sm:hidden">Beranda</span>
              </span>
            </OriginButton>
          </header>

          <div className="mx-auto my-auto w-full max-w-[360px] py-16">
            <div className="mb-8">
              <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.035em] sm:text-[32px]">
                Selamat datang kembali
              </h1>
              <p className="mt-3 text-sm leading-6 text-[#626A57]">
                Masuk ke akun admin SASSY Anda.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-5 rounded-xl border border-[#E9C3BC] bg-[#FDF1EE] px-4 py-3 text-sm leading-5 text-[#9C4A3F]"
              >
                {error}
              </div>
            )}

            <form
              className="space-y-5"
              onSubmit={handleSubmit}
              aria-busy={isLoading}
            >
              <div className="space-y-2">
                <label
                  htmlFor="admin-email"
                  className="block text-[13px] font-medium"
                >
                  Email admin
                </label>
                <input
                  id="admin-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="admin@sassy.id"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="w-full rounded-xl border border-[#C5CBBC] bg-[#FAFAF7] px-3.5 py-3 text-sm outline-none placeholder:text-[#727B65] focus-visible:border-[#6E8143] focus-visible:ring-2 focus-visible:ring-[#6E8143] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAFAF7]"
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="admin-password"
                  className="block text-[13px] font-medium"
                >
                  Kata sandi
                </label>
                <div className="relative">
                  <input
                    id="admin-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    placeholder="Masukkan kata sandi"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    aria-describedby="password-help"
                    className="w-full rounded-xl border border-[#C5CBBC] bg-[#FAFAF7] py-3 pl-3.5 pr-12 text-sm outline-none placeholder:text-[#727B65] focus-visible:border-[#6E8143] focus-visible:ring-2 focus-visible:ring-[#6E8143] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAFAF7]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((current) => !current)}
                    aria-label={
                      showPassword
                        ? "Sembunyikan kata sandi"
                        : "Tampilkan kata sandi"
                    }
                    aria-pressed={showPassword}
                    className="absolute inset-y-0 right-0 flex w-12 cursor-pointer items-center justify-center rounded-r-xl text-[#626A57] hover:text-[#2B3024] focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[#6E8143]"
                  >
                    {showPassword ? (
                      <EyeOff aria-hidden="true" className="h-4 w-4" />
                    ) : (
                      <Eye aria-hidden="true" className="h-4 w-4" />
                    )}
                  </button>
                </div>
                <p
                  id="password-help"
                  className="pt-1 text-xs leading-5 text-[#626A57]"
                >
                  Lupa kata sandi? Hubungi pengelola akun.
                </p>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-full border border-[#536431] bg-[#536431] px-6 text-sm font-medium text-white transition-colors hover:bg-[#2B3920] active:bg-[#20291B] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#536431] disabled:cursor-wait disabled:bg-[#536431]"
              >
                {isLoading ? "Memverifikasi…" : "Masuk"}
              </button>
            </form>
          </div>

          <footer className="text-xs text-[#626A57]">
            © 2026 SASSY Monitoring
          </footer>
        </section>

        <aside className="hidden p-4 pl-0 lg:flex">
          <div className="relative flex w-full overflow-hidden rounded-2xl border border-[#E1E5D8] bg-[#E8ECDD]">
            <Image
              src="/images/login-hero.webp"
              alt="Perangkat Steamer SASSY"
              fill
              priority
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover object-center"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent"
            />
            <div className="relative mt-auto p-8 text-white">
              <p className="text-base font-semibold tracking-tight text-white/95">
                Sistem Pengukusan Presisi
              </p>
              <p className="mt-1 max-w-sm text-xs leading-relaxed text-white/80">
                Otomasi suhu dan kontrol pembakaran untuk pengolahan kain dan
                kulit.
              </p>
            </div>
          </div>
        </aside>
      </div>

      {isCheckingSession && (
        <div
          role="status"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#FAFAF7]"
        >
          <div className="flex flex-col items-center gap-3">
            <span className="h-8 w-8 rounded-full border-[3px] border-[#6E8143]/30 border-t-[#6E8143] animate-spin" />
            <p className="text-sm font-medium text-[#5E7036]">
              Memeriksa sesi…
            </p>
          </div>
        </div>
      )}
    </main>
  );
}
