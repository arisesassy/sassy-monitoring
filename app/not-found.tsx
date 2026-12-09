import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex min-h-[100dvh] flex-col bg-[#F8F9F5] text-[#2B3024]">
      <div className="mx-auto flex w-full max-w-[1280px] flex-1 flex-col px-5 sm:px-8 lg:px-12">
        <header className="flex h-[72px] shrink-0 items-center justify-between border-b border-[#DCE0D4]">
          <Link
            href="/"
            className="text-lg font-extrabold tracking-[-0.05em] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6E8143]"
          >
            SASSY<span className="text-[#6E8143]">.</span>
          </Link>
          <Link
            href="/login"
            className="inline-flex h-11 items-center rounded-full border border-[#CED5C3] bg-white px-5 text-sm font-medium text-[#536431] transition-colors hover:bg-[#EEF1E7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6E8143]"
          >
            Masuk Admin
          </Link>
        </header>

        <div className="mx-auto flex w-full max-w-[640px] flex-1 flex-col items-center justify-center py-20 text-center">
          <p className="text-sm font-bold tracking-[0.24em] text-[#6E8143]">404</p>
          <h1 className="mt-5 text-balance text-4xl font-semibold leading-[1.08] tracking-[-0.05em] sm:text-5xl">
            Halaman tidak ditemukan.
          </h1>
          <p className="mt-5 max-w-[44ch] text-base leading-relaxed text-[#4F5949]">
            Tautan ini tidak tersedia atau sudah dipindahkan.
          </p>
          <Link
            href="/"
            className="mt-9 inline-flex min-h-12 items-center gap-2 rounded-full bg-[#536431] px-7 text-sm font-semibold text-white transition-colors hover:bg-[#61713B] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6E8143]"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Kembali ke beranda
          </Link>
        </div>
      </div>
    </main>
  );
}
