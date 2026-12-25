import type { ReactNode } from "react";
import { getAccount } from "@/features/profile/account";
import { getAccessibility } from "./config";

/**
 * Pembungkus yang membawa ukuran teks dan animasi pilihan pengguna.
 * globals.css membacanya lewat `html:has(...)`, jadi ukurannya benar sejak halaman pertama tampil.
 */
export async function ExperienceRoot({ className, children }: { className?: string; children: ReactNode }) {
  const { profile, preferences } = await getAccount();
  const { textSize, motion } = getAccessibility(profile?.age_group ?? "adult", preferences);
  return (
    <div data-text-size={textSize} data-motion={motion} className={className}>
      {children}
    </div>
  );
}
