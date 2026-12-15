import Link from "next/link";

export function GuideHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-[#DCE0D4] bg-[#F8F9F5]/95 backdrop-blur-md print:hidden">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-3 px-5 sm:px-8 lg:px-12">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/"
            aria-label="SASSY, kembali ke beranda"
            className="inline-flex min-h-11 shrink-0 items-center text-xl font-extrabold tracking-[-0.05em] text-[#2B3024] transition-colors hover:text-[#536431] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6E8143]"
          >
            SASSY<span className="text-[#6E8143]">.</span>
          </Link>
          <span
            aria-hidden="true"
            className="hidden h-4 w-px shrink-0 bg-[#CED5C3] sm:block"
          />
          <span className="hidden text-xs font-medium text-[#454E3E] sm:block">
            Panduan penggunaan
          </span>
        </div>

        <nav
          aria-label="Navigasi panduan"
          className="flex shrink-0 items-center gap-1.5"
        >
          <Link
            href="/"
            className="inline-flex min-h-11 items-center rounded-full px-4 text-xs font-medium text-[#536431] transition-colors hover:bg-[#E8ECDD] active:bg-[#DCE0D4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6E8143] sm:text-sm"
          >
            Beranda
          </Link>
          <Link
            href="/login"
            className="inline-flex min-h-11 items-center rounded-full border border-[#536431] bg-[#536431] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#2B3920] hover:border-[#2B3920] active:bg-[#20291B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6E8143] sm:text-sm"
          >
            <span className="hidden sm:inline">Masuk admin</span>
            <span className="sm:hidden">Masuk</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
