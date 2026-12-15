import {
  CalendarCheck,
  Play,
  ShieldCheck,
  Wifi,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import type { GuideSectionId } from "@/lib/guide-content";

/** Ikon per bab, dipakai konsisten di peta hero dan header bab. */
export const guideChapterIcons: Record<GuideSectionId, LucideIcon> = {
  safety: ShieldCheck,
  network: Wifi,
  operation: Play,
  troubleshooting: Wrench,
  maintenance: CalendarCheck,
};
