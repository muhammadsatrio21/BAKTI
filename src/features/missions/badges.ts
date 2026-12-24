/** Angka dari fungsi database get_progress(). */
export type Progress = {
  active_days: number;
  missions: number;
  initiatives: number;
  challenge_days: number;
  challenges_completed: number;
  lessons_completed: number;
};

/** Badge hanya bertambah. Tidak ada badge yang hilang saat pengguna berhenti sebentar. */
const BADGES: { name: string; description: string; metric: keyof Progress; target: number }[] = [
  { name: "Langkah pertama", description: "Menyelesaikan 1 misi", metric: "missions", target: 1 },
  { name: "Terbiasa berbuat baik", description: "Menyelesaikan 10 misi", metric: "missions", target: 10 },
  { name: "Lima puluh kebaikan", description: "Menyelesaikan 50 misi", metric: "missions", target: 50 },
  { name: "Tujuh hari kebaikan", description: "Aktif selama 7 hari, boleh tidak berurutan", metric: "active_days", target: 7 },
  { name: "Tanpa disuruh", description: "Mencatat 5 kebaikan sendiri", metric: "initiatives", target: 5 },
  { name: "Sepuluh hari berbakti", description: "Menjalani 10 hari tantangan", metric: "challenge_days", target: 10 },
  { name: "30 Hari Berbakti", description: "Menyelesaikan satu tantangan penuh", metric: "challenges_completed", target: 1 },
  { name: "Mau belajar", description: "Menyelesaikan 1 pelajaran di Academy", metric: "lessons_completed", target: 1 },
];

export const getBadges = (progress: Progress) =>
  BADGES.map(({ metric, target, ...badge }) => {
    const current = Math.min(progress[metric], target);
    return { ...badge, target, current, isEarned: current >= target };
  });

/** Badge yang belum diraih dan paling dekat selesai. */
export const getNextBadge = (progress: Progress) =>
  getBadges(progress)
    .filter(({ isEarned }) => !isEarned)
    .reduce<ReturnType<typeof getBadges>[number] | undefined>(
      (best, badge) => (!best || badge.current / badge.target > best.current / best.target ? badge : best),
      undefined,
    );
