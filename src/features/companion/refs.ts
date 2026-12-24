import { LESSONS } from "../academy/lessons";
import { TOPICS } from "../doa/topics";

export type Ref = { id: string; label: string; href: string };

const FEATURES: Ref[] = [
  { id: "surat", label: "Surat untuk Ayah & Ibu", href: "/family/letters" },
  { id: "kapsul", label: "Kapsul Waktu", href: "/family/time-capsule" },
  { id: "kenangan", label: "Ruang Kenangan", href: "/family/memories" },
  { id: "care", label: "Bhakti Care", href: "/family/care" },
  { id: "jurnal", label: "Jurnal", href: "/journal" },
];

/** Halaman BHAKTI yang boleh disarankan. AI hanya menyebut id-nya, jadi tidak bisa membuat tautan sendiri. */
export function getRefs(isIslamic: boolean): Ref[] {
  return [
    ...Object.entries(LESSONS).map(([id, { title }]) => ({
      id: `pelajaran-${id}`,
      label: title,
      href: `/academy/${id}`,
    })),
    ...(isIslamic
      ? [
          ...Object.entries(TOPICS).map(([id, { title }]) => ({ id: `doa-${id}`, label: title, href: `/doa/${id}` })),
          { id: "kisah", label: "Kisah teladan", href: "/stories" },
        ]
      : []),
    ...FEATURES,
  ];
}
