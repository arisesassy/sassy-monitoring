"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { guideSections, type GuideSectionId } from "@/lib/guide-content";

/**
 * Daftar bab: pill bar sticky di mobile, sidebar vertikal sticky di desktop.
 * Scrollspy memakai IntersectionObserver pada section bab.
 */
export function GuideNav() {
  const [active, setActive] = useState<GuideSectionId>("safety");
  const scrollerRef = useRef<HTMLDivElement>(null);

  // Navigasi SPA dari posisi scroll jauh tidak boleh membuka panduan dari
  // tengah halaman. Deep-link berhash dan back/forward tetap dihormati.
  useEffect(() => {
    if (window.location.hash) return;
    const navigation = performance.getEntriesByType(
      "navigation"
    )[0] as PerformanceNavigationTiming | undefined;
    if (navigation?.type === "back_forward") return;
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, []);

  useEffect(() => {
    const elements = guideSections
      .map((section) => document.getElementById(section.id))
      .filter((element): element is HTMLElement => element !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) => a.boundingClientRect.top - b.boundingClientRect.top
          );

        if (visible[0]) {
          setActive(visible[0].target.id as GuideSectionId);
        }
      },
      {
        rootMargin: "-160px 0px -55% 0px",
        threshold: 0,
      }
    );

    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const scroller = scrollerRef.current;
    const link = scroller?.querySelector<HTMLElement>(
      `[data-guide-link="${active}"]`
    );
    if (!scroller || !link) return;
    // Strip hanya perlu digeser pada tampilan mobile.
    if (scroller.scrollWidth <= scroller.clientWidth) return;

    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const target =
      link.offsetLeft - (scroller.clientWidth - link.offsetWidth) / 2;

    // Hanya geser strip bab, bukan halaman.
    scroller.scrollTo({
      left: Math.max(0, target),
      behavior: reduce ? "auto" : "smooth",
    });
  }, [active]);

  return (
    <nav
      aria-label="Bab panduan"
      className="sticky top-16 z-30 -mx-5 min-w-0 border-b border-[#DCE0D4] bg-[#F8F9F5]/95 px-5 py-2 backdrop-blur-md print:hidden sm:-mx-8 sm:px-8 lg:top-24 lg:mx-0 lg:self-start lg:rounded-[1.5rem] lg:border lg:border-[#E1E5D8] lg:bg-white lg:p-3.5 lg:shadow-sm lg:backdrop-blur-none"
    >
      <span className="mb-2 hidden px-2.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#5F6754] lg:block">
        Isi panduan
      </span>
      <div
        ref={scrollerRef}
        className="relative flex items-center gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:flex-col lg:items-stretch lg:gap-1 lg:overflow-visible"
      >
        <span
          aria-hidden="true"
          className="absolute bottom-3 left-[23px] top-3 hidden w-px bg-[#E1E5D8] lg:block"
        />
        {guideSections.map((section) => {
          const isActive = active === section.id;

          return (
            <a
              key={section.id}
              href={`#${section.id}`}
              data-guide-link={section.id}
              aria-current={isActive ? "location" : undefined}
              onClick={() => setActive(section.id)}
              className={cn(
                "relative inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full px-3.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6E8143] sm:px-4 lg:min-h-0 lg:w-full lg:justify-start lg:gap-3 lg:rounded-xl lg:px-3 lg:py-2.5 lg:text-sm",
                isActive
                  ? "bg-[#536431] text-white shadow-sm lg:bg-[#EEF3E6] lg:font-bold lg:text-[#2B3024] lg:shadow-none"
                  : "text-[#454E3E] hover:bg-[#EEF1E9] hover:text-[#2B3024] lg:font-medium lg:text-[#5B6250] lg:hover:bg-[#F4F6EE] lg:hover:text-[#2B3024]"
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "text-[10px] font-bold tabular-nums lg:flex lg:size-6 lg:shrink-0 lg:items-center lg:justify-center lg:rounded-full lg:border lg:text-[10px]",
                  isActive
                    ? "text-[#B8CB92] lg:border-[#536431] lg:bg-[#536431] lg:text-white"
                    : "text-[#5F6754] lg:border-[#D5DCC6] lg:bg-white lg:text-[#5F6754]"
                )}
              >
                {section.number}
              </span>
              <span className="whitespace-nowrap">{section.label}</span>
            </a>
          );
        })}
      </div>
    </nav>
  );
}
