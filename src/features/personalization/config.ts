import type { AgeGroup, ContentPreference, FamilyContext, Goal, Motion, TextSize } from "../profile/options";

/**
 * Satu-satunya tempat untuk mengatur pengalaman per kelompok usia.
 * Halamannya sama untuk semua usia. Yang berbeda hanya susunan, bahasa, dan ukuran di bawah ini.
 * Kelompok usia di sini hanya mengatur tampilan, sedangkan hak akses dijaga di database.
 */

export type DashboardSection =
  | "prayer"
  | "missions"
  | "tiles"
  | "family"
  | "journey"
  | "challenge"
  | "initiative"
  | "week"
  | "badge"
  | "habits"
  | "journal"
  | "story"
  | "companion"
  | "classes"
  | "charity";

export type TileId =
  | "quran"
  | "prayers"
  | "parentPrayers"
  | "dhikr"
  | "tasbih"
  | "worship"
  | "prayerTimes"
  | "adab"
  | "stories"
  | "academy"
  | "care"
  | "challenge"
  | "reminders"
  | "family"
  | "contacts"
  | "initiative"
  | "letters"
  | "memories"
  | "capsule"
  | "journal"
  | "habits"
  | "companion"
  | "classes"
  | "charity";

/**
 * Satu baris Bento Grid. Di HP semuanya menjadi satu kolom, dari atas ke bawah.
 * pair  = dua kartu sama tinggi, full = selebar halaman,
 * split = isi utama di kiri dan kartu pendamping di kanan, cards = kartu kecil berjajar.
 */
export type DashboardRow =
  | { pair: [DashboardSection, DashboardSection] }
  | { full: DashboardSection }
  | { split: { main: DashboardSection; side: DashboardSection[] } }
  | { cards: DashboardSection[] };

export type AgeConfig = {
  /** Kalimat di bawah salam. */
  greeting: string;
  /** Susunan Beranda, dari baris teratas. */
  dashboard: DashboardRow[];
  tiles: Record<ContentPreference, TileId[]>;
  /** Baris misi dan pintasan yang lebih besar, dengan lebih sedikit isi per layar. */
  isLarge: boolean;
  /** Label XP di Beranda. */
  showXp: boolean;
  /** Statistik lengkap memuat kalender kegiatan, pilihan mingguan, dan riwayat. */
  hasFullStatistics: boolean;
  /** Jumlah misi harian. Harus sama dengan get_today_missions() di database. */
  missionsPerDay: number;
  /** Pelajaran yang didahulukan di Bhakti Academy. */
  lessons: string[];
  /** Berlaku sampai pengguna memilih sendiri di Pengaturan. */
  accessibility: { textSize: TextSize; motion: Motion };
};

export const AGE_CONFIG: Record<AgeGroup, AgeConfig> = {
  under_13: {
    greeting: "Yuk, berbuat baik hari ini!",
    dashboard: [
      { pair: ["missions", "journey"] },
      { full: "tiles" },
      { cards: ["companion", "habits", "initiative"] },
      { pair: ["badge", "week"] },
    ],
    tiles: {
      islamic: ["adab", "stories", "prayers", "quran", "worship", "family"],
      universal: ["adab", "challenge", "family"],
    },
    isLarge: true,
    showXp: true,
    hasFullStatistics: false,
    missionsPerDay: 3,
    lessons: ["adab-sehari-hari", "meminta-maaf"],
    accessibility: { textSize: "normal", motion: "normal" },
  },
  teen: {
    greeting: "Satu kebaikan kecil hari ini sudah berarti.",
    dashboard: [
      { pair: ["prayer", "journey"] },
      { full: "tiles" },
      { split: { main: "missions", side: ["companion", "initiative", "challenge"] } },
      { cards: ["habits", "journal", "story"] },
      { pair: ["badge", "week"] },
    ],
    tiles: {
      islamic: ["quran", "prayerTimes", "prayers", "dhikr", "tasbih", "family", "letters", "memories"],
      universal: ["academy", "care", "reminders", "family", "letters", "memories"],
    },
    isLarge: false,
    showXp: true,
    hasFullStatistics: true,
    missionsPerDay: 3,
    lessons: ["adab-sehari-hari", "meminta-maaf", "berbicara-dengan-sabar"],
    accessibility: { textSize: "normal", motion: "normal" },
  },
  adult: {
    greeting: "Tumbuh dalam kebaikan.",
    dashboard: [
      { pair: ["prayer", "journey"] },
      { full: "tiles" },
      { split: { main: "missions", side: ["companion", "initiative", "family"] } },
      { cards: ["habits", "journal", "story"] },
      { cards: ["classes", "charity"] },
      { pair: ["badge", "week"] },
    ],
    tiles: {
      islamic: ["quran", "prayerTimes", "prayers", "dhikr", "tasbih", "family", "letters", "memories"],
      universal: ["academy", "care", "reminders", "family", "letters", "memories"],
    },
    isLarge: false,
    showXp: true,
    hasFullStatistics: true,
    missionsPerDay: 3,
    lessons: ["memahami-kebutuhan", "berbicara-dengan-sabar", "rumah-yang-aman", "membantu-jadwal-obat"],
    accessibility: { textSize: "normal", motion: "normal" },
  },
  senior: {
    greeting: "Semoga harimu tenang.",
    dashboard: [
      { pair: ["prayer", "tiles"] },
      { split: { main: "missions", side: ["companion", "initiative", "story"] } },
      { cards: ["classes", "charity"] },
      { pair: ["journey", "week"] },
    ],
    tiles: {
      islamic: ["quran", "parentPrayers", "tasbih", "contacts"],
      universal: ["contacts", "reminders", "academy", "memories"],
    },
    isLarge: true,
    showXp: false,
    hasFullStatistics: false,
    missionsPerDay: 2,
    lessons: ["berbicara-dengan-sabar", "rumah-yang-aman", "meminta-maaf"],
    accessibility: { textSize: "large", motion: "normal" },
  },
};

type DashboardOptions = {
  ageGroup: AgeGroup;
  content: ContentPreference;
  goals: readonly Goal[] | null;
  familyContext: FamilyContext;
};

/** Semua bagian dalam satu susunan, dari atas ke bawah. */
export const getSections = (rows: DashboardRow[]): DashboardSection[] =>
  rows.flatMap((row) => {
    if ("pair" in row) return row.pair;
    if ("full" in row) return [row.full];
    return "split" in row ? [row.split.main, ...row.split.side] : row.cards;
  });

/** Susunan Beranda setelah disesuaikan dengan pilihan konten dan tujuan pengguna. */
export function getDashboard({ ageGroup, content, goals, familyContext }: DashboardOptions): DashboardRow[] {
  const rows = AGE_CONFIG[ageGroup].dashboard;
  const shown = getSections(rows);
  // Pengguna yang berjauhan atau orang tuanya sudah wafat mendapat pintasan ke ruang keluarganya.
  const wantsFamily = (familyContext === "apart" || familyContext === "passed") && !shown.includes("family");
  const wantsChallenge = goals?.includes("tantangan") && !shown.includes("challenge");
  const extra: DashboardSection[] = [
    ...(wantsFamily ? (["family"] as const) : []),
    ...(wantsChallenge ? (["challenge"] as const) : []),
  ];
  const place = content === "universal" ? toUniversal(rows) : rows;
  // Kartu tambahan masuk ke kelompok kartu kecil yang pertama.
  const target = place.findIndex((row) => "split" in row || "cards" in row);
  return place.map((row, index) => {
    if (index !== target || extra.length === 0) return row;
    if ("split" in row) return { split: { ...row.split, side: [...extra, ...row.split.side] } };
    return "cards" in row ? { cards: [...extra, ...row.cards] } : row;
  });
}

/**
 * Tanpa konten Islami, jadwal salat digantikan kartu Perjalanan, dan kisah teladan tidak tampil
 * karena bersumber dari Al-Qur'an dan hadis.
 */
function toUniversal(rows: DashboardRow[]): DashboardRow[] {
  const hasPrayer = getSections(rows).includes("prayer");
  return rows.flatMap((row, index): DashboardRow[] => {
    if ("cards" in row) return [{ cards: row.cards.filter((id) => id !== "story") }];
    if ("split" in row) return [{ split: { ...row.split, side: row.split.side.filter((id) => id !== "story") } }];
    if (!hasPrayer || "full" in row) return [row];
    if (index === 0) return [{ pair: row.pair.includes("tiles") ? ["journey", "tiles"] : ["journey", "week"] }];
    // Perjalanan dan kalender sudah tampil di baris pertama.
    const rest = row.pair.filter((id) => id !== "journey" && (id !== "week" || isTilesFirst(rows)));
    return rest.map((id) => ({ full: id }));
  });
}

const isTilesFirst = ([first]: DashboardRow[]) => "pair" in first && first.pair.includes("tiles");

/** Pintasan yang hanya ada di konten Islami. */
const ISLAMIC_TILES: readonly TileId[] = [
  "quran",
  "prayerTimes",
  "prayers",
  "parentPrayers",
  "dhikr",
  "tasbih",
  "worship",
  "stories",
];

export const MIN_TILES = 3;
export const MAX_TILES = 8;

/** Pintasan yang tidak ditawarkan kepada anak. Kelas dan Sedekah tetap bisa dilihat dari menu Keluarga. */
const NOT_FOR_CHILDREN: readonly TileId[] = ["companion", "classes", "charity"];

export const isTileFor = (id: TileId, content: ContentPreference, ageGroup: AgeGroup) =>
  (content === "islamic" || !ISLAMIC_TILES.includes(id)) && (ageGroup !== "under_13" || !NOT_FOR_CHILDREN.includes(id));

/** Pintasan pilihan pengguna, atau bawaan kelompok usianya. Yang tidak cocok lagi dengan akunnya dilewati. */
export function getTileIds(ageGroup: AgeGroup, content: ContentPreference, chosen: readonly TileId[] | null): TileId[] {
  const valid = (chosen ?? []).filter((id) => isTileFor(id, content, ageGroup));
  return valid.length >= MIN_TILES ? valid : AGE_CONFIG[ageGroup].tiles[content];
}

/** Pelajaran pertama yang disarankan untuk kondisi keluarga tertentu. */
const LESSON_BY_CONTEXT: Partial<Record<FamilyContext, string>> = {
  apart: "hadir-dari-jauh",
  passed: "mengenang-orang-tua",
};

/** Pelajaran yang disarankan, yang paling pas lebih dulu. */
export function getRecommendedLessons(ageGroup: AgeGroup, familyContext: FamilyContext): string[] {
  const first = LESSON_BY_CONTEXT[familyContext];
  // Untuk anak, materi adab tetap yang pertama kecuali orang tuanya sudah wafat.
  const isRelevant = first && (ageGroup !== "under_13" || familyContext === "passed");
  return isRelevant ? [first, ...AGE_CONFIG[ageGroup].lessons] : AGE_CONFIG[ageGroup].lessons;
}

/** Pilihan pengguna, atau bawaan kelompok usianya jika belum pernah memilih. */
export function getAccessibility(
  ageGroup: AgeGroup,
  preferences: { text_size: TextSize | null; motion: Motion | null } | null,
) {
  const defaults = AGE_CONFIG[ageGroup].accessibility;
  return {
    textSize: preferences?.text_size ?? defaults.textSize,
    motion: preferences?.motion ?? defaults.motion,
  };
}
