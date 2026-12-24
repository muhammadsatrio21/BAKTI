import type { ReactNode } from "react";
import { ExperienceRoot } from "@/features/personalization/ExperienceRoot";

/** Setelah usia dipilih, ukuran teks langsung mengikuti kelompoknya. */
export default function Layout({ children }: { children: ReactNode }) {
  return <ExperienceRoot>{children}</ExperienceRoot>;
}
