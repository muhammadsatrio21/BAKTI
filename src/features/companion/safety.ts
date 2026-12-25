import type { HelpKind } from "./config";

/** Kata yang menandakan seseorang mungkin sedang dalam bahaya. Lebih baik bantuan muncul berlebihan daripada terlewat. */
const SELF_HARM =
  /bunuh\s*diri|(mengakhiri|akhiri|mengakhirkan)\s+hidup|(ingin|pengen|pengin|mau|lebih baik)\s+(aku\s+|saya\s+)?mati\b|(menyakiti|melukai|sakiti|lukai)\s+(diri|tubuh)|(sayat|menyayat|nyilet)\s*(tangan|diri)|(ga|gak|nggak|tidak|tak)\s+(ingin|mau|pengen)\s+hidup|capek\s+hidup|suicide|self[\s-]?harm/i;
const VIOLENCE =
  /\b(di\s?)(pukul|pukuli|pukulin|tampar|tendang|cekik|aniaya|siksa|perkosa|lecehkan|cabuli|raba|ancam|sekap|bakar)(i|in)?\b|\b(memukul|memukuli|menampar|menendang|mencekik|menganiaya|menyiksa|memperkosa|melecehkan|mencabuli|mengancam)\s*(ku|i)?\s+(aku|saya|ibu|adik|kakak|anak)|\bkdrt\b|kekerasan\s+(seksual|fisik|dalam rumah)|pelecehan/i;

export function detectHelp(text: string): HelpKind | null {
  if (SELF_HARM.test(text)) return "self";
  if (VIOLENCE.test(text)) return "violence";
  return null;
}

/**
 * Tanda kutipan ayat atau hadis di jawaban AI. AI bisa keliru mengutip, jadi kutipan apa pun ditahan;
 * ayat dan hadis hanya tampil dari halaman BHAKTI yang sumbernya sudah diperiksa.
 */
const SACRED_QUOTE =
  /[\u0621-\u064A][\u0610-\u061A\u064B-\u065F\u0670]*[\u0621-\u064A]|\bQ\.?S\.?\s*[:.]?\s*(al|an|ar|as|at|az|ad|ash|\(|\d|[A-Z])|\bH\.?R\.?\s*[:.]?\s*\(?[A-Z]|\b(surah?|surat)\s+(al|an|ar|as|at|az|ad|ash)[-\s‘’']?\w+\s*(\(\d+\)\s*)?(ayat|:|\[)\s*\d|\bayat\s+(ke-?\s?)?\d|\b(bersabda|berfirman|sabda|firman|hadis|hadits|ayat)\b[^.!?\n]{0,80}[:“"«]|\b(diriwayatkan|riwayat)\s+(oleh\s+)?(imam\s+)?(al-?\s?)?(bukhari|muslim|tirmi[dz]i|abu da|nasa|ibnu? majah|ahmad)/i;

export const hasSacredQuote = (text: string) => SACRED_QUOTE.test(text);

export const BLOCKED_ANSWER =
  "Jawaban ini kuhentikan karena memuat kutipan ayat atau hadis yang belum bisa BHAKTI pastikan. Buka halaman Doa, Al-Qur’an, atau Kisah teladan untuk teks yang sumbernya jelas, atau tanyakan kepada ustaz yang kamu percaya.";
