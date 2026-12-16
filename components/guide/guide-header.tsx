import Link from "next/link";
import { OriginButton } from "../ui/origin-button";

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
          <OriginButton href="/" variant="secondary" className="h-9 px-4">
            Beranda
          </OriginButton>
          <OriginButton href="/login" variant="primary" className="h-9 px-4">
            Masuk Admin
          </OriginButton>
        </nav>
      </div>
    </header>
  );
}
