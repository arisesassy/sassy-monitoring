"use client";

import { useEffect, useRef, useState, type HTMLAttributes, type RefAttributes } from "react";
import Image from "next/image";
import type { ModelViewerElement } from "@google/model-viewer";
import { cn } from "@/lib/utils";

declare module "react" {
  // JSX custom-element typing requires namespace augmentation.
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      "model-viewer": HTMLAttributes<ModelViewerElement> &
        RefAttributes<ModelViewerElement> & {
          src: string;
          alt: string;
          [key: string]: unknown;
        };
    }
  }
}

const control = "min-h-11 rounded-full border border-[#CED5C3] px-5 text-sm font-medium text-[#536431] hover:bg-[#E4EAD9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#536431] disabled:opacity-40";

export function DeviceModel() {
  const viewer = useRef<ModelViewerElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [registered, setRegistered] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    import("@google/model-viewer").then(() => {
      if (!cancelled) setRegistered(true);
    }).catch(() => { if (!cancelled) setError(true); });
    return () => { cancelled = true; };
  }, [enabled]);

  useEffect(() => {
    const element = viewer.current;
    if (!registered || !enabled || !element) return;
    const ready = () => setLoaded(true);
    const failed = () => setError(true);
    element.addEventListener("load", ready);
    element.addEventListener("error", failed);
    if (element.loaded) ready();
    return () => { element.removeEventListener("load", ready); element.removeEventListener("error", failed); };
  }, [registered, enabled]);

  return (
    <section id="model-3d" aria-labelledby="model-title" className="mx-auto max-w-[1400px] px-5 pb-24 sm:px-8 md:pb-32 lg:px-12">
      <div className="border-t border-[#DCE0D4] pt-16">
        <h2 id="model-title" className="text-[clamp(2rem,3.5vw,3.5rem)] font-semibold leading-tight tracking-[-0.05em]">Jelajahi perangkat</h2>
        <p className="mt-4 max-w-[60ch] leading-7 text-[#4F5949]">Lihat bentuk SASSY dari berbagai sisi. Putar model untuk mengenali susunan perangkat lebih dekat.</p>
        <div className={cn(
          "relative mt-8 h-[420px] overflow-hidden rounded-2xl border border-[#DCE0D4] sm:h-[560px]",
          enabled && registered && !error ? "model-stage" : "bg-[#EEF1E9]"
        )}>
          {enabled && registered && !error ? (
            <model-viewer
              ref={viewer}
              src="/images/sassy-device.glb"
              alt="Model 3D perangkat pengukusan SASSY, dapat diputar"
              camera-controls=""
              touch-action="pan-y"
              data-lenis-prevent-wheel=""
              auto-rotate=""
              rotation-per-second="14deg"
              auto-rotate-delay="1500"
              interaction-prompt="none"
              camera-orbit="35deg 75deg 105%"
              min-camera-orbit="auto 15deg 45%"
              max-camera-orbit="auto 90deg 150%"
              shadow-intensity="1"
              shadow-softness="0.8"
              exposure="0.95"
              style={{ width: "100%", height: "100%" }}
            />
          ) : (
            <Image
              src="/images/home-hero-device.webp"
              alt="Preview perangkat SASSY"
              fill
              sizes="(min-width: 1400px) 1304px, 90vw"
              className="object-contain p-6 sm:p-12"
            />
          )}
          {(!enabled || !loaded || error) && <div className="absolute inset-x-0 bottom-6 flex flex-col items-center gap-3 px-4 text-center">
            <p role="status" className="rounded-lg bg-[#F8F9F5] px-4 py-2 text-sm text-[#4F5949]">{error ? "Model belum dapat dimuat. Coba kembali." : enabled ? "Memuat model 3D…" : "Model interaktif · sekitar 1,4 MB"}</p>
            {(!enabled || error) && <button type="button" className={`${control} bg-[#F8F9F5]`} onClick={() => {
              if (error) { setEnabled(false); setError(false); setLoaded(false); }
              else setEnabled(true);
            }}>{error ? "Kembali ke preview" : "Jelajahi 3D"}</button>}
          </div>}
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-[#4F5949]">Geser untuk memutar, scroll atau cubit untuk zoom. Pada ponsel, geser vertikal untuk menggulir halaman.</p>
          <button type="button" className={control} disabled={!loaded || error} onClick={() => { if (viewer.current) { viewer.current.cameraOrbit = "35deg 75deg 105%"; viewer.current.cameraTarget = "auto auto auto"; viewer.current.jumpCameraToGoal(); } }}>Reset tampilan</button>
        </div>
      </div>
    </section>
  );
}
