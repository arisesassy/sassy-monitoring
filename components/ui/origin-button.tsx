"use client";

import { useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

// Adaptasi OriginButton: navigasi memakai link semantik, bukan button bersarang.
// Ripple memakai transisi CSS agar tidak menarik library animasi ke setiap halaman.
export function OriginButton({ href, children, className, variant = "primary" }: {
  href: string;
  children: ReactNode;
  className?: string;
  variant?: "primary" | "secondary";
}) {
  const ref = useRef<HTMLAnchorElement>(null);
  const [origin, setOrigin] = useState({ x: 0, y: 0, size: 0 });
  const [active, setActive] = useState(false);

  function setCenter() {
    const rect = ref.current?.getBoundingClientRect();
    if (rect) setOrigin({ x: rect.width / 2, y: rect.height / 2, size: Math.hypot(rect.width, rect.height) * 2 });
  }

  return (
    <Link
      ref={ref}
      href={href}
      onPointerEnter={(event) => {
        if (event.pointerType === "touch") return;
        const rect = event.currentTarget.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        const size = 2 * Math.max(Math.hypot(x, y), Math.hypot(rect.width - x, y), Math.hypot(x, rect.height - y), Math.hypot(rect.width - x, rect.height - y));
        setOrigin({ x, y, size });
        setActive(true);
      }}
      onPointerLeave={() => setActive(false)}
      onFocus={(event) => {
        if (event.currentTarget.matches(":focus-visible")) {
          setCenter();
          setActive(true);
        }
      }}
      onBlur={() => setActive(false)}
      className={cn("relative inline-flex h-11 items-center justify-center overflow-hidden rounded-full border px-6 text-sm font-medium transition-[background-color,border-color,color,transform] duration-200 ease-out active:scale-[0.98] motion-reduce:active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#536431]", variant === "primary" ? "border-[#536431] bg-[#536431] text-white hover:bg-[#2B3920] hover:border-[#2B3920] focus-visible:bg-[#2B3920]" : "border-[#DCE0D4] bg-[#F8F9F5] text-[#2B3024] hover:bg-[#2B3920] hover:border-[#2B3920] hover:text-white focus-visible:bg-[#2B3920] focus-visible:text-white", className)}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute rounded-full bg-[#2B3920] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:hidden"
        style={{
          width: origin.size,
          height: origin.size,
          left: origin.x - origin.size / 2,
          top: origin.y - origin.size / 2,
          transform: `scale(${active ? 1 : 0})`,
        }}
      />
      <span className="relative whitespace-nowrap">{children}</span>
    </Link>
  );
}
