import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Profil Admin",
  description: "Kelola akun admin SASSY.",
};

export default function ProfileLayout({ children }: { children: ReactNode }) {
  return children;
}
