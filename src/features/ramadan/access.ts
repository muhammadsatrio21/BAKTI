import "server-only";
import { redirect } from "next/navigation";
import { requireAccount } from "@/features/profile/account";

/** Mode Ramadan hanya untuk pengguna yang memilih konten Islami. */
export async function requireRamadanAccount() {
  const account = await requireAccount();
  if (account.preferences.content !== "islamic") redirect("/worship");
  return account;
}
