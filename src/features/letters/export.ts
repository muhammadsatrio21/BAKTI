import { formatDay } from "../../lib/dates.ts";
import { getLetterTitle, RECIPIENTS, type Letter } from "./config.ts";

type TextLetter = Pick<Letter, "title" | "recipient" | "body">;

export const buildLetterText = (letter: TextLetter, sender: string) =>
  [getLetterTitle(letter), `Untuk ${RECIPIENTS[letter.recipient].label}`, "", letter.body, "", sender].join("\n");

/** Semua surat dalam satu berkas teks. */
export const buildLettersFile = (letters: TextLetter[], sender: string, today: string) =>
  [
    `Surat BHAKTI\nDiunduh ${formatDay(today)}, ${letters.length} surat`,
    ...letters.map((letter) => buildLetterText(letter, sender)),
  ]
    .join("\n\n----------------------------------------\n\n")
    .replace(/\n/g, "\r\n");
