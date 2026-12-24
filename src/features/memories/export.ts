import { formatDay } from "../../lib/dates.ts";
import { getMemoryTitle, MEMORY_CATEGORIES, MEMORY_KINDS, type Memory } from "./config.ts";

export const buildMemoryText = (memory: Memory) =>
  [
    getMemoryTitle(memory),
    `${formatDay(memory.happened_on)}, ${MEMORY_KINDS[memory.kind].label}, ${MEMORY_CATEGORIES[memory.category].label}`,
    ...(memory.body ? ["", memory.body] : []),
  ].join("\n");

/** Daftar semua kenangan. Foto dan suara diunduh satu per satu dari halamannya. */
export const buildMemoriesFile = (memories: Memory[], today: string) =>
  [
    `Ruang Kenangan BHAKTI\nDiunduh ${formatDay(today)}, ${memories.length} kenangan\nFoto dan suara diunduh dari halaman masing-masing kenangan.`,
    ...memories.map(buildMemoryText),
  ]
    .join("\n\n----------------------------------------\n\n")
    .replace(/\n/g, "\r\n");
