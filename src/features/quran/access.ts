import "server-only";
import { redirect } from "next/navigation";
import { requireAccount } from "@/features/profile/account";
import { isReviewed } from "./review";

/** Halaman Al-Qur'an hanya untuk pilihan konten Islami, dan hanya setelah teksnya diperiksa. */
export async function requireQuran() {
  const account = await requireAccount();
  if (account.preferences.content !== "islamic" || !isReviewed("quran")) redirect("/worship");
  return account;
}
