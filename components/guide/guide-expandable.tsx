"use client";

import { useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Baris expandable ala onboarding checklist: judul selalu terlihat,
 * detail dibuka per baris. Panel tetap ada di DOM (hidden) agar bisa
 * dicetak semua melalui aturan print di globals.css.
 */
export function ExpandableRow({
  number,
  title,
  note,
  defaultOpen = false,
  children,
}: {
  number: string;
  title: ReactNode;
  note?: string;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <li
      className={cn(
        "overflow-hidden rounded-2xl border transition-colors",
        open
          ? "border-[#B9C69C] bg-white shadow-sm"
          : "border-[#E1E5D8] bg-[#FAFAF7] hover:border-[#CED5C3]"
      )}
    >
      <h3>
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
          className="flex min-h-11 w-full cursor-pointer items-center gap-3.5 px-4 py-3.5 text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#6E8143] sm:px-5"
        >
          <span
            aria-hidden="true"
            className={cn(
              "flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular-nums transition-colors",
              open
                ? "bg-[#536431] text-white"
                : "bg-[#E7EFD9] text-[#536431]"
            )}
          >
            {number}
          </span>
          <span className="min-w-0 flex-1 text-[15px] font-semibold leading-snug text-[#2B3024] sm:text-base">
            {title}
          </span>
          {note && (
            <span className="hidden shrink-0 rounded-full bg-[#EEF1E7] px-2 py-0.5 text-[10px] font-semibold text-[#556434] md:inline-flex">
              {note}
            </span>
          )}
          <ChevronDown
            aria-hidden="true"
            className={cn(
              "size-5 shrink-0 text-[#767E69] transition-transform duration-300 motion-reduce:transition-none",
              open && "rotate-180"
            )}
          />
        </button>
      </h3>

      <div
        hidden={!open}
        className="guide-expandable-panel guide-expand-enter px-4 pb-5 sm:px-5"
      >
        <div className="pl-[46px]">{children}</div>
      </div>
    </li>
  );
}
