import { MoonStar } from "lucide-react";
import { LinkRow } from "@/components/ui/LinkRow";
import { requireAccount } from "@/features/profile/account";
import { formatDay } from "@/lib/dates";
import { getDayNumber } from "./config";
import { getCurrentRamadan } from "./data";

/** Di Beranda, pintasannya mulai muncul sebulan sebelum Ramadan. */
const DAYS_AHEAD = 30;

export async function RamadanLink({ isSeasonal = false }: { isSeasonal?: boolean }) {
  const { preferences } = await requireAccount();
  if (preferences.content !== "islamic") return null;
  const { today, estimate, goal, range, phase } = await getCurrentRamadan();
  const number = getDayNumber(today, range.starts_on);
  if (isSeasonal && (phase === "after" || number < 1 - DAYS_AHEAD)) return null;

  const description =
    phase === "during"
      ? `Hari ke-${number}, jadwal sahur dan berbuka`
      : phase === "after"
        ? `Rangkuman Ramadan ${estimate.year} H`
        : `${1 - number} hari lagi${goal ? "" : `, perkiraan ${formatDay(range.starts_on)}`}`;
  return <LinkRow href="/worship/ramadan" Icon={MoonStar} label="Mode Ramadan" description={description} />;
}
