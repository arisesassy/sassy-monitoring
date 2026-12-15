import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const tones = {
  neutral: {
    box: "bg-[#EEF1E9] text-[#3B472D]",
    label: "text-[#536431]",
  },
  warn: {
    box: "bg-[#FBF4E8] text-[#6B4218]",
    label: "text-[#6B4218]",
  },
  danger: {
    box: "bg-[#FDF1EE] text-[#7E2F24]",
    label: "text-[#7E2F24]",
  },
} as const;

/** Catatan singkat satu gaya untuk semua bab; label sebaris dengan isi. */
export function GuideNote({
  title,
  tone = "neutral",
  className,
  children,
}: {
  title: string;
  tone?: keyof typeof tones;
  className?: string;
  children: ReactNode;
}) {
  const style = tones[tone];

  return (
    <div
      className={cn(
        "flex flex-col gap-1 rounded-2xl p-4 print:border print:border-[#DCE0D4] print:bg-white sm:flex-row sm:gap-3 sm:p-5",
        style.box,
        className
      )}
    >
      <p
        className={cn(
          "shrink-0 text-sm font-bold leading-[1.75] sm:w-36",
          style.label
        )}
      >
        {title} —
      </p>
      <div className="text-sm font-medium leading-[1.75]">{children}</div>
    </div>
  );
}
