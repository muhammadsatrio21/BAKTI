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
  | "explore"
  | "habits"
  | "journal"
  | "story"
  | "companion";

export type TileId =
  | "quran"
  | "prayers"
  | "parentPrayers"
  | "dhikr"
  | "tasbih"
  | "worship"
  | "adab"
  | "stories"
  | "academy"
  | "care"
  | "challenge"
  | "reminders"
  | "family"
  | "contacts"
  | "initiative";

export type AgeConfig = {
  /** Kalimat di bawah salam. */
  greeting: string;
  /** Isi kolom utama dan kolom pendamping. Di HP keduanya bersambung dari atas ke bawah. */
  dashboard: { main: DashboardSection[]; side: DashboardSection[] };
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
    dashboard: { main: ["missions", "tiles", "companion"], side: ["journey", "habits", "initiative", "week"] },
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
    dashboard: {
      main: ["prayer", "missions", "tiles", "companion"],
      side: ["challenge", "journey", "habits", "journal", "story", "initiative", "week"],
    },
    tiles: {
      islamic: ["quran", "prayers", "dhikr", "tasbih"],
      universal: ["academy", "care", "reminders", "initiative"],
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
    dashboard: {
      main: ["prayer", "missions", "tiles", "family", "companion"],
      side: ["journey", "habits", "journal", "story", "initiative", "week", "explore"],
    },
    tiles: {
      islamic: ["quran", "prayers", "dhikr", "tasbih"],
      universal: ["academy", "care", "reminders", "initiative"],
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
    dashboard: { main: ["prayer", "tiles", "missions", "companion"], side: ["story", "initiative", "journey"] },
    tiles: {
      islamic: ["quran", "parentPrayers", "tasbih", "contacts"],
      universal: ["contacts", "reminders", "academy", "initiative"],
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

/** Susunan Beranda setelah disesuaikan dengan pilihan konten dan tujuan pengguna. */
export function getDashboard({ ageGroup, content, goals, familyContext }: DashboardOptions): AgeConfig["dashboard"] {
  const { main, side } = AGE_CONFIG[ageGroup].dashboard;
  const wantsChallenge = goals?.includes("tantangan") && !side.includes("challenge");
  // Tanpa konten Islami, kartu jadwal salat digantikan kartu Perjalanan, jadi tidak perlu tampil dua kali.
  const hasPrayer = main.includes("prayer");
  // Pengguna yang berjauhan atau orang tuanya sudah wafat mendapat pintasan ke ruang keluarganya.
  const wantsFamily = (familyContext === "apart" || familyContext === "passed") && !main.includes("family");
  const isUniversal = content === "universal";
  return {
    main: isUniversal ? main.map((section) => (section === "prayer" ? "journey" : section)) : main,
    side: [
      ...(wantsFamily ? (["family"] as const) : []),
      ...(wantsChallenge ? (["challenge"] as const) : []),
      // Kisah teladan bersumber dari Al-Qur'an dan hadis, jadi hanya untuk konten Islami.
      ...side.filter((section) => !(isUniversal && (section === "story" || (hasPrayer && section === "journey")))),
    ],
  };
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
