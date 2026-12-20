"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, Flame, Thermometer } from "lucide-react";
import { OriginButton } from "@/components/ui/origin-button";
import { HeroLeaves } from "@/components/ui/hero-leaves";

const specs = [
  {
    id: "suhu",
    label: "Pemantauan suhu",
    detail: "2× PT100 3-wire · MAX31865 · bus SPI",
    icon: Thermometer,
    position: "md:absolute md:-top-4 md:left-8",
  },
  {
    id: "burner",
    label: "Kendali burner",
    detail: "TB6600 + NEMA17 · ball valve DN15 · 2 sensor api IR",
    icon: Flame,
    position: "md:absolute md:-top-4 md:right-8",
  },
] as const;

const specStyle =
  "flex w-full items-start gap-2 rounded-2xl border border-[#DCE0D4] bg-[#F8F9F5] px-3 py-2 text-[#2B3024] md:gap-3 md:px-4 md:py-3";

export function CinematicHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(prefers-reduced-motion: no-preference)").matches)
      return;

    let cancelled = false;
    let revert: (() => void) | undefined;

    // GSAP diunduh setelah hidrasi: entrance tetap, tapi parse-nya tidak
    // menahan paint pertama ataupun task hidrasi.
    const start = async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);

      const context = gsap.context(() => {
        const detail = "[data-hero-intro='detail']";
        const copy = "[data-hero-copy]";
        const scene = "[data-hero-scene]";
        const badges = "[data-hero-badge]";
        const cue = "[data-hero-cue]";
        const outro = "[data-hero-outro]";
        const device = "[data-hero-device]";
        const stage = "[data-hero-stage]";
        const leaves = ".hero-leaf";
        const anchor =
          sectionRef.current!.querySelector<HTMLElement>("#device")!;

        gsap.set(detail, { y: 18 });
        gsap.set(scene, { y: () => window.innerHeight * 1.15 });
        gsap.set(stage, { scaleX: 0.92, scaleY: 0.82, borderRadius: 32 });
        // ponytail: perspective pada foto 2D; sisi alat baru memerlukan model GLB.
        gsap.set(device, {
          y: 90,
          z: -180,
          rotationX: 0,
          rotationY: 0,
          scale: 0.82,
          opacity: 0,
        });
        gsap.set(badges, {
          y: 24,
          rotation: (index: number) => (index % 2 ? 4 : -4),
          scale: 0.9,
          autoAlpha: 0,
        });

        const intro = gsap.timeline({ delay: 0.2 });
        intro
          .to("[data-hero-accent]", {
            clipPath: "inset(0 0% 0 0)",
            duration: 1.05,
            ease: "power4.inOut",
          })
          .to(
            detail,
            {
              opacity: 1,
              y: 0,
              duration: 0.75,
              stagger: 0.12,
              ease: "power3.out",
            },
            "-=0.8",
          );

        // Timeline scroll: teks keluar, alat masuk, badge menyusul, lalu semuanya memudar.
        const scroll = gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: () =>
              `+=${Math.round(window.innerHeight * (window.innerWidth < 768 ? 2 : 3.6))}`,
            pin: true,
            scrub: 0.8,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onRefresh: (trigger) => {
              anchor.dataset.scrollPosition = String(
                trigger.start + (trigger.end - trigger.start) * 0.55,
              );
            },
            onUpdate: (self) => {
              const video = videoRef.current;
              if (!video) return;
              if (self.progress >= 0.78) {
                if (video.paused) void video.play().catch(() => {});
              } else if (!video.paused) {
                video.pause();
              }
            },
          },
        });

        scroll
          .to(
            copy,
            {
              scale: 1.04,
              opacity: 0.25,
              y: -12,
              duration: 0.2,
              ease: "power1.inOut",
            },
            0,
          )
          .to(
            cue,
            { opacity: 0, y: 10, duration: 0.12, ease: "power2.in" },
            0.02,
          )
          // Daun milik layar pertama saja: hilang sebelum stage meluas, jadi tak pernah terpotong tepi section.
          .to(leaves, { autoAlpha: 0, duration: 0.16, ease: "none" }, 0.06)
          .set(leaves, { animationPlayState: "paused" }, 0.06)
          .to(scene, { y: 0, duration: 0.22, ease: "power2.inOut" }, 0)
          .to(
            stage,
            {
              scaleX: 1,
              scaleY: 1,
              borderRadius: 0,
              duration: 0.12,
              ease: "power2.inOut",
            },
            0.22,
          )
          // Ganti teks hanya ketika wrapper memenuhi viewport; set bersifat reversible.
          .set(copy, { visibility: "hidden" }, 0.34)
          .set(outro, { visibility: "visible" }, 0.34)
          .to(
            device,
            {
              opacity: 1,
              y: 0,
              z: 0,
              rotationX: 0,
              rotationY: 0,
              scale: 1,
              duration: 0.16,
              ease: "power3.out",
            },
            0.3,
          )
          .to(
            badges,
            {
              autoAlpha: 1,
              y: 0,
              rotation: 0,
              scale: 1,
              duration: 0.08,
              stagger: 0.02,
              ease: "power2.out",
            },
            0.45,
          )
          .to(
            [device, badges],
            {
              autoAlpha: 0,
              scale: 0.88,
              y: -24,
              duration: 0.12,
              ease: "power2.in",
            },
            0.66,
          )
          .to(
            stage,
            {
              scaleX: 0.92,
              scaleY: 0.82,
              borderRadius: 32,
              duration: 0.1,
              ease: "power2.inOut",
            },
            0.78,
          )
          .to(
            scene,
            {
              y: () => -window.innerHeight * 1.15,
              duration: 0.12,
              ease: "power2.inOut",
            },
            0.88,
          );
        if (location.hash === "#device")
          window.scrollTo(0, Number(anchor.dataset.scrollPosition));

        // Parallax pointer halus untuk dua glass badge; berhenti saat pointer kasar.
        const stageEl = sectionRef.current!.querySelector<HTMLElement>(stage)!;
        const movers = gsap.utils
          .toArray<HTMLElement>("[data-parallax]")
          .map((element) => ({
            x: gsap.quickTo(element, "x", {
              duration: 0.7,
              ease: "power3.out",
            }),
            y: gsap.quickTo(element, "y", {
              duration: 0.7,
              ease: "power3.out",
            }),
          }));
        let pointerFrame = 0;
        let pendingX = 0;
        let pendingY = 0;

        const applyPointer = () => {
          pointerFrame = 0;
          const rect = sectionRef.current?.getBoundingClientRect();
          if (!rect || rect.bottom < 0 || rect.top > window.innerHeight) return;

          const dx = (pendingX / window.innerWidth) * 2 - 1;
          const dy = (pendingY / window.innerHeight) * 2 - 1;
          stageEl.style.setProperty("--mx", `${(dx + 1) * 50}%`);
          stageEl.style.setProperty("--my", `${(dy + 1) * 50}%`);
          for (const mover of movers) {
            mover.x(dx * 6);
            mover.y(dy * 4);
          }
        };

        const onPointerMove = (event: PointerEvent) => {
          if (event.pointerType !== "mouse") return;
          pendingX = event.clientX;
          pendingY = event.clientY;
          if (!pointerFrame) pointerFrame = requestAnimationFrame(applyPointer);
        };
        window.addEventListener("pointermove", onPointerMove, {
          passive: true,
        });

        return () => {
          if (pointerFrame) cancelAnimationFrame(pointerFrame);
          delete anchor.dataset.scrollPosition;
          stageEl.style.removeProperty("--mx");
          stageEl.style.removeProperty("--my");
          window.removeEventListener("pointermove", onPointerMove);
        };
      }, sectionRef);

      revert = () => context.revert();
    };

    void start();

    return () => {
      cancelled = true;
      revert?.();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      data-hero
      className="relative flex min-h-[100dvh] flex-col overflow-hidden px-5 pb-5 sm:px-8 md:pb-8 lg:px-12"
    >
      <HeroLeaves />
      <noscript>
        <style>{`
          [data-hero-intro],
          [data-hero-scene] { opacity: 1 !important; }
          [data-hero-accent] { clip-path: none !important; }
          [data-hero-scene] {
            position: relative !important;
            transform: none !important;
            margin-top: 1.5rem;
            padding-inline: 0 !important;
          }
          [data-hero-stage] { border-radius: 24px; }
          [data-hero-scene] { padding-block: 3rem; }
        `}</style>
      </noscript>

      <header className="relative z-10 mx-auto flex h-[72px] w-full max-w-[1304px] shrink-0 items-center justify-between border-b border-[#DCE0D4]">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center text-lg font-extrabold tracking-[-0.05em] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6E8143]"
        >
          SASSY<span className="text-[#6E8143]">.</span>
        </Link>
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <OriginButton
            href="/guide"
            variant="secondary"
            className="h-11 px-4 sm:h-9"
          >
            Panduan
          </OriginButton>

          <OriginButton
            href="/login"
            variant="primary"
            className="h-11 px-4 sm:h-9"
          >
            Masuk Admin
          </OriginButton>
        </div>
      </header>

      <div
        data-hero-copy
        className="relative z-10 mx-auto flex w-full max-w-[1304px] flex-1 flex-col justify-center py-10 md:pb-20"
      >
        <div className="max-w-[1200px]">
          <h1
            data-hero-intro="title"
            className="text-[clamp(3.2rem,8.5vw,8rem)] font-semibold leading-[1.02] tracking-[-0.06em]"
          >
            Pengukusan kain dan kulit, lebih{" "}
            <span
              data-hero-accent
              className="relative inline-block text-[#6E8143] after:absolute after:inset-x-0 after:-bottom-1 after:h-[2px] after:origin-left after:scale-x-0 after:bg-[#6E8143]/50 after:transition-transform after:duration-500 hover:after:scale-x-100"
            >
              terukur.
            </span>
          </h1>
          <p
            data-hero-intro="detail"
            className="mt-5 max-w-[540px] text-base leading-relaxed text-[#4F5949] sm:text-lg"
          >
            SASSY memantau suhu dan pembakaran saat mengukus kain dan kulit.
          </p>
          <div data-hero-intro="detail" className="mt-7">
            <OriginButton href="#device">Lihat perangkat</OriginButton>
          </div>
        </div>
      </div>

      <div
        data-hero-scene
        className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
      >
        <div data-hero-stage className="hero-stage absolute inset-0" />
        <div
          id="device"
          className="relative mx-auto w-[90%] max-w-[1400px] [perspective:1200px]"
        >
          <div data-hero-device className="relative aspect-[2.15/1] w-full">
            <Image
              src="/images/home-hero-device.webp"
              alt="Visual konseptual alat pengukusan SASSY dengan panel kendali di sisi kanan"
              fill
              priority
              sizes="(min-width: 1556px) 1400px, 90vw"
              className="object-contain px-1 py-3 md:px-4 md:py-5"
            />
          </div>

          <div className="mt-2 grid grid-cols-1 items-start gap-2 sm:grid-cols-2 md:mt-0 md:block">
            {specs.map((spec) => {
              const Icon = spec.icon;
              return (
                <div key={spec.id} data-hero-badge className={spec.position}>
                  <div data-parallax>
                    <div className={specStyle}>
                      <Icon
                        aria-hidden="true"
                        strokeWidth={1.8}
                        className="mt-0.5 size-4 shrink-0 text-[#617438] md:size-5"
                      />
                      <div>
                        <p className="text-xs font-semibold leading-snug md:text-sm">
                          {spec.label}
                        </p>
                        <p className="mt-0.5 text-[10px] font-medium leading-snug text-[#4F5949] md:text-[11px]">
                          {spec.detail}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div
        data-hero-cue
        className="pointer-events-none absolute inset-x-0 bottom-6 z-10 flex justify-center"
      >
        <span className="flex items-center gap-2 text-xs font-medium text-[#5A644F]">
          Gulir untuk lihat alat
          <ArrowDown aria-hidden="true" className="hero-cue-arrow size-3.5" />
        </span>
      </div>

      <div
        data-hero-outro
        className="pointer-events-none invisible absolute inset-0 z-10 overflow-hidden"
      >
        <video
          ref={(node) => {
            videoRef.current = node;
            if (node) node.muted = true;
          }}
          className="absolute inset-0 h-full w-full object-cover"
          src="/sassy-video.webm"
          poster="/images/home-hero.webp"
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
          tabIndex={-1}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/35 to-black/70"
        />
        <div
          data-hero-outro-copy
          className="relative z-10 flex h-full items-center justify-center px-5 sm:px-8"
        >
          <div className="max-w-[1100px] text-center">
            <h2 className="text-[clamp(3rem,7.5vw,7rem)] font-semibold leading-[1.04] tracking-[-0.05em] text-white drop-shadow-lg">
              Saatnya melihat <span className="text-[#B8CB92]">prosesnya.</span>
            </h2>
            <p className="mx-auto mt-4 max-w-[46ch] text-sm leading-relaxed text-white/85 md:text-base">
              Kenali cara SASSY membaca suhu dan pembakaran, lalu mengirimnya ke
              dashboard admin.
            </p>
            <div className="mt-6 flex justify-center">
              <OriginButton href="#about" className="pointer-events-auto">
                Kenali SASSY
              </OriginButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
