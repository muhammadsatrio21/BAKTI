import "server-only";
import { redirect } from "next/navigation";
import { requireAccount } from "@/features/profile/account";
import { isReviewed } from "@/features/quran/review";

/** Kisah teladan hanya untuk pilihan konten Islami, dan hanya setelah teksnya diperiksa. */
export async function requireStories() {
  const account = await requireAccount();
  if (account.preferences.content !== "islamic" || !isReviewed("stories")) redirect("/worship");
  return account;
}
