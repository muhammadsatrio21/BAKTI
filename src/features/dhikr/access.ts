import "server-only";
import { redirect } from "next/navigation";
import { requireAccount } from "@/features/profile/account";

/** Zikir dan tasbih hanya untuk pilihan konten Islami. */
export async function requireIslamicContent() {
  const account = await requireAccount();
  if (account.preferences.content !== "islamic") redirect("/worship");
  return account;
}
