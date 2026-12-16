import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import type { GuidePoint, GuideStep } from "@/lib/guide-content";

/** Baris checklist: centang dalam lingkaran tint + frasa pembuka tebal. */
export function GuideChecklist({ items }: { items: readonly string[] }) {
  return (
    <ul className="max-w-[62ch] space-y-2.5">
      {items.map((bullet) => {
        const splitAt = bullet.indexOf(" — ");
        const lead = splitAt > 0 ? bullet.slice(0, splitAt) : null;
        const rest = lead ? bullet.slice(splitAt + 3) : bullet;

        return (
          <li key={bullet} className="flex gap-3">
            <span
              aria-hidden="true"
              className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-[#E7EFD9]"
            >
              <Check
                aria-hidden="true"
                strokeWidth={3}
                className="size-3.5 text-[#536431]"
              />
            </span>
            <span className="text-[15px] leading-[1.75] text-[#454E3E]">
              {lead && (
                <strong className="font-semibold text-[#2B3024]">
                  {lead} —{" "}
                </strong>
              )}
              {rest}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

/** Baris sub-poin berlabel: label tebal di atas detailnya. */
export function GuidePointList({ points }: { points: readonly GuidePoint[] }) {
  return (
    <dl className="max-w-[62ch] space-y-3.5">
      {points.map((point) => (
        <div key={point.label} className="flex gap-3">
          <span
            aria-hidden="true"
            className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-[#E7EFD9]"
          >
            <Check
              aria-hidden="true"
              strokeWidth={3}
              className="size-3.5 text-[#536431]"
            />
          </span>
          <div>
            <dt className="text-[15px] font-semibold leading-[1.6] text-[#2B3024]">
              {point.label}
            </dt>
            <dd className="mt-0.5 text-[15px] leading-[1.75] text-[#454E3E]">
              {point.detail}
            </dd>
          </div>
        </div>
      ))}
    </dl>
  );
}

/**
 * Pola A panduan: daftar langkah bernomor yang dipakai bab Safety,
 * Jaringan (pemulihan), dan Maintenance.
 * Node terisi solid + garis penghubung, seperti vertical titled stepper.
 */
export function GuideStepList({
  items,
  compact = false,
  titleAs = "h3",
}: {
  items: readonly GuideStep[];
  compact?: boolean;
  titleAs?: "h3" | "h4";
}) {
  const Title = titleAs;

  return (
    <ol>
      {items.map((item, index) => (
        <li
          key={item.title}
          className="grid grid-cols-[auto_1fr] gap-3.5 sm:gap-5"
        >
          <div className="flex flex-col items-center">
            <span
              aria-hidden="true"
              className={cn(
                "flex shrink-0 items-center justify-center rounded-full bg-[#536431] font-bold text-white shadow-sm ring-4 ring-[#EEF3E6]",
                compact ? "size-8 text-xs" : "size-10 text-sm"
              )}
            >
              {String(index + 1).padStart(2, "0")}
            </span>
            {index < items.length - 1 && (
              <span
                aria-hidden="true"
                className="mt-1.5 w-[2px] flex-1 rounded-full bg-[#D5DCC6]"
              />
            )}
          </div>

          <div
            className={cn(
              compact ? "pt-0.5" : "pt-1.5 sm:pt-2",
              index < items.length - 1
                ? compact
                  ? "pb-6"
                  : "pb-9"
                : undefined
            )}
          >
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <Title
                className={cn(
                  "font-semibold leading-snug text-[#2B3024]",
                  compact ? "text-[15px]" : "text-[17px]"
                )}
              >
                {item.title}
              </Title>
              {item.note && (
                <span className="rounded-full bg-[#EEF1E7] px-2 py-0.5 text-[10px] font-semibold text-[#556434]">
                  {item.note}
                </span>
              )}
            </div>

            {item.body && (
              <p className="mt-2 max-w-[62ch] text-[15px] leading-[1.8] text-[#454E3E]">
                {item.body}
              </p>
            )}

            {item.bullets && (
              <div className="mt-3.5">
                <GuideChecklist items={item.bullets} />
              </div>
            )}

            {item.points && (
              <div className="mt-3.5">
                <GuidePointList points={item.points} />
              </div>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}
