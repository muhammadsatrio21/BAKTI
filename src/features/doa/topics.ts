import { HandsFolded, HeartPulse, Sprout, type LucideIcon } from "lucide-react";
import type { VerseKey } from "./verses";

type Topic = { title: string; intro: string; Icon: LucideIcon; verses: VerseKey[] };

/** Kunci topik menjadi alamat halaman, misalnya /doa/kesembuhan. */
export const TOPICS = {
  "orang-tua": {
    title: "Doa untuk orang tua",
    intro: "Doa dari Al-Qur’an untuk ayah dan ibu.",
    Icon: HandsFolded,
    verses: ["17:24", "14:41"],
  },
  kesembuhan: {
    title: "Doa untuk kesembuhan",
    intro: "Ayat tentang memohon pertolongan Allah saat sakit.",
    Icon: HeartPulse,
    verses: ["21:83", "26:80"],
  },
  wafat: {
    title: "Doa untuk orang tua yang wafat",
    intro: "Doa memohon ampunan bagi ayah dan ibu.",
    Icon: Sprout,
    verses: ["14:41", "71:28"],
  },
} as const satisfies Record<string, Topic>;

export type TopicKey = keyof typeof TOPICS;
