import { MoonStar } from "lucide-react";
import { LinkRow } from "@/components/ui/LinkRow";
import { requireAccount } from "@/features/profile/account";
import { getRamadanSummary } from "./summary";

/** Di Beranda, pintasannya mulai muncul sebulan sebelum Ramadan. */
const DAYS_AHEAD = 30;

export async function RamadanLink({ isSeasonal = false }: { isSeasonal?: boolean }) {
  const { preferences } = await requireAccount();
  if (preferences.content !== "islamic") return null;
  const { description, phase, number } = await getRamadanSummary();
  if (isSeasonal && (phase === "after" || number < 1 - DAYS_AHEAD)) return null;
  return <LinkRow href="/worship/ramadan" Icon={MoonStar} label="Mode Ramadan" description={description} />;
}
