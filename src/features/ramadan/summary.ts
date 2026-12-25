import "server-only";
import { formatDay } from "@/lib/dates";
import { getDayNumber } from "./config";
import { getCurrentRamadan } from "./data";

/** Satu kalimat tentang Ramadan terdekat, untuk pintasan di Beranda dan kartu di Ibadah. */
export async function getRamadanSummary() {
  const { today, estimate, goal, range, phase } = await getCurrentRamadan();
  const number = getDayNumber(today, range.starts_on);
  const description =
    phase === "during"
      ? `Hari ke-${number}, jadwal sahur dan berbuka`
      : phase === "after"
        ? `Rangkuman Ramadan ${estimate.year} H`
        : `${1 - number} hari lagi${goal ? "" : `, perkiraan ${formatDay(range.starts_on)}`}`;
  return { description, phase, number };
}
