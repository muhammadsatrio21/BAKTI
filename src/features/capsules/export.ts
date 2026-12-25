import { formatDay } from "../../lib/dates.ts";
import { CAPSULE_RECIPIENTS, getCapsuleTitle, type Capsule } from "./config.ts";

type TextCapsule = Pick<Capsule, "title" | "recipient" | "status" | "opens_on"> & { body?: string };

export const buildCapsuleText = (capsule: TextCapsule, sender: string) =>
  [
    getCapsuleTitle(capsule),
    `Untuk ${CAPSULE_RECIPIENTS[capsule.recipient].label}`,
    ...(capsule.opens_on ? [`Tanggal buka: ${formatDay(capsule.opens_on)}`] : []),
    "",
    capsule.status === "locked" ? "(Masih terkunci. Isinya bisa diunduh setelah kapsul dibuka.)" : (capsule.body ?? ""),
    "",
    sender,
  ].join("\n");

export const buildCapsulesFile = (capsules: TextCapsule[], sender: string, today: string) =>
  [
    `Kapsul Waktu BHAKTI\nDiunduh ${formatDay(today)}, ${capsules.length} kapsul`,
    ...capsules.map((capsule) => buildCapsuleText(capsule, sender)),
  ]
    .join("\n\n----------------------------------------\n\n")
    .replace(/\n/g, "\r\n");
