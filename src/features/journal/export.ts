import { formatDay } from "../../lib/dates.ts";
import { MOODS, PROMPTS, type Journal } from "./config.ts";

/** Semua jurnal dalam satu berkas teks yang bisa dibuka di HP dan komputer mana pun. */
export function buildJournalText(journals: Journal[], today: string): string {
  const entries = journals.map(({ day, prompt, mood, body }) =>
    [formatDay(day), mood && `Suasana hati: ${MOODS[mood].label}`, prompt && PROMPTS[prompt].label, "", body]
      .filter((line) => line !== null)
      .join("\r\n"),
  );
  return [`Jurnal BHAKTI\r\nDiunduh ${formatDay(today)}, ${journals.length} catatan`, ...entries].join(
    "\r\n\r\n----------------------------------------\r\n\r\n",
  );
}
