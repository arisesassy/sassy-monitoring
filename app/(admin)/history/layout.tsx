import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Riwayat Sesi",
  description: "Riwayat dan detail sesi pengukusan SASSY.",
};

export default function HistoryLayout({ children }: { children: ReactNode }) {
  return children;
}
