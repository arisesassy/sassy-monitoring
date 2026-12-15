import Link from "next/link";

const footerLink =
  "inline-flex min-h-11 items-center rounded-sm text-[#E4EBD9] underline-offset-4 transition-colors hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F8F9F5]";

export function GuideFooter() {
  return (
    <footer className="bg-[#3B472D] text-[#F8F9F5] print:hidden">
      <div className="mx-auto max-w-[1280px] px-5 py-12 sm:px-8 sm:py-14 lg:px-12">
        <div className="grid gap-8 sm:grid-cols-[1fr_auto] sm:items-end">
          <div>
            <Link
              href="/"
              className="inline-flex min-h-11 items-center text-2xl font-extrabold tracking-[-0.05em] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F8F9F5]"
            >
              SASSY<span className="text-[#B8CB92]">.</span>
            </Link>
            <p className="mt-4 max-w-[54ch] text-sm leading-[1.8] text-[#E4EBD9]">
              Panduan ini untuk operator. Untuk akun, firmware, atau perbaikan
              di luar daftar, hubungi tim SASSY.
            </p>
          </div>

          <nav
            aria-label="Navigasi footer panduan"
            className="flex flex-wrap gap-x-6 gap-y-2 text-sm"
          >
            <Link href="/" className={footerLink}>
              Beranda
            </Link>
            <Link href="/login" className={footerLink}>
              Masuk admin
            </Link>
            <a
              href="https://www.instagram.com/arise.sassy/"
              target="_blank"
              rel="noopener noreferrer"
              className={footerLink}
            >
              Instagram
            </a>
            <a href="#top" className={footerLink}>
              Kembali ke atas
            </a>
          </nav>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-[#82916C]/60 pt-6 text-xs text-[#E4EBD9] sm:flex-row sm:items-center sm:justify-between">
          <p>
            © 2026 SASSY. Panduan keselamatan tidak menggantikan pelatihan
            operator.
          </p>
          <p>Diperbarui Desember 2026</p>
        </div>
      </div>
    </footer>
  );
}
