"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Dialog } from "radix-ui";
import { Download, Expand, Minus, Plus, RotateCcw, X } from "lucide-react";

const source = "/images/skematik-sassy.svg";
const control = "inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-[#CED5C3] px-3 text-sm hover:bg-[#E4EAD9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#536431] disabled:opacity-40";

export function DeviceSchematic() {
  const [zoom, setZoom] = useState(1);
  const viewport = useRef<HTMLDivElement>(null);
  const reset = () => {
    setZoom(1);
    viewport.current?.scrollTo({ left: 0, top: 0 });
  };

  return (
    <section id="skematik" aria-labelledby="skematik-title" className="mx-auto max-w-[1400px] px-5 pb-24 sm:px-8 md:pb-32 lg:px-12">
      <div className="border-t border-[#DCE0D4] pt-16">
        <h2 id="skematik-title" className="text-[clamp(2rem,3.5vw,3.5rem)] font-semibold leading-tight tracking-[-0.05em]">Skematik perangkat</h2>
        <p className="mt-4 max-w-[60ch] text-base leading-7 text-[#4F5949]">Lihat susunan rangkaian dan sambungan perangkat SASSY. Buka gambar untuk membaca detail lebih dekat.</p>
        <Dialog.Root onOpenChange={reset}>
          <Dialog.Trigger asChild>
            <button type="button" aria-label="Buka skematik perangkat dalam layar penuh" className="group relative mt-8 block w-full cursor-zoom-in overflow-hidden rounded-2xl border border-[#DCE0D4] bg-white p-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#536431] sm:p-6">
              <Image src={source} alt="Skematik rangkaian perangkat SASSY" width={2554} height={1664} unoptimized className="h-auto w-full" />
              <span className="absolute right-4 bottom-4 flex items-center gap-2 rounded-full border border-[#CED5C3] bg-[#F8F9F5] px-4 py-2 text-sm font-medium text-[#536431] group-hover:bg-[#E4EAD9]"><Expand aria-hidden="true" className="size-4" />Perbesar skematik</span>
            </button>
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-50 bg-[#283222]/50" />
            <Dialog.Content className="fixed inset-0 z-50 flex flex-col bg-[#F8F9F5] text-[#283222]">
              <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DCE0D4] px-4 py-3 sm:px-6">
                <div><Dialog.Title className="text-lg font-semibold">Skematik perangkat</Dialog.Title><Dialog.Description className="mt-1 text-xs text-[#4F5949]">Perbesar dengan tombol, lalu geser area gambar. Detail mengikuti resolusi sumber.</Dialog.Description></div>
                <div className="flex flex-wrap items-center gap-2">
                  <button type="button" className={control} aria-label="Perkecil skematik" disabled={zoom <= 1} onClick={() => setZoom((value) => Math.max(1, value - 0.25))}><Minus aria-hidden="true" className="size-4" /></button>
                  <output aria-live="polite" className="min-w-12 text-center text-sm tabular-nums">{Math.round(zoom * 100)}%</output>
                  <button type="button" className={control} aria-label="Perbesar skematik" disabled={zoom >= 2} onClick={() => setZoom((value) => Math.min(2, value + 0.25))}><Plus aria-hidden="true" className="size-4" /></button>
                  <button type="button" className={control} aria-label="Reset tampilan skematik" onClick={reset}><RotateCcw aria-hidden="true" className="size-4" /></button>
                  <Dialog.Close className={control} aria-label="Tutup skematik"><X aria-hidden="true" className="size-5" /></Dialog.Close>
                </div>
              </header>
              <div ref={viewport} data-lenis-prevent tabIndex={0} aria-label="Area gambar skematik, dapat digulir" className="min-h-0 flex-1 overflow-auto overscroll-contain p-4 focus-visible:outline-2 focus-visible:outline-[#536431] sm:p-6">
                <div style={{ width: `${zoom * 100}%` }}>
                  <Image src={source} alt="Detail skematik rangkaian perangkat SASSY" width={2554} height={1664} unoptimized className="h-auto w-full bg-white" />
                </div>
              </div>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-[#4F5949]">
          <p>Detail gambar mengikuti resolusi dokumen sumber.</p>
          <a href={source} download="skematik-sassy.svg" className={`${control} gap-2 text-[#536431]`}><Download aria-hidden="true" className="size-4" />Unduh skematik</a>
        </div>
      </div>
    </section>
  );
}
